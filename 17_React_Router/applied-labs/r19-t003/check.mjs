import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = 4175
const BASE_URL = `http://127.0.0.1:${PORT}`

// Independent reference implementation for expected route resolution
const KNOWN_TOPICS = new Map([
  ['hooks', 'React Hooks'],
  ['router', 'React Router'],
  ['context', 'React Context'],
])

function referenceResolve(pathname) {
  if (pathname === '/') {
    return { viewTestId: 'home-view', title: 'Home' }
  }
  const match = pathname.match(/^\/topics\/([^/]+)$/)
  if (match && KNOWN_TOPICS.has(match[1])) {
    return { viewTestId: 'detail-view', title: KNOWN_TOPICS.get(match[1]) }
  }
  return { viewTestId: 'not-found-view', title: 'Not found' }
}

async function loadPlaywright() {
  try {
    return await import('playwright')
  } catch (err) {
    console.error(
      [
        'FAIL: Missing dependency "playwright".',
        'Install lab dependencies and Chromium before running this check:',
        `  cd ${__dirname}`,
        '  npm install',
        '  npx playwright install chromium',
        `Original error: ${err.message}`,
      ].join('\n')
    )
    process.exit(1)
  }
}

function startServer() {
  const viteBin = path.join(__dirname, 'node_modules', '.bin', 'vite')
  if (!fs.existsSync(viteBin)) {
    console.error(
      [
        'FAIL: Missing local Vite binary (dependencies not installed).',
        `Run "npm install" inside ${__dirname} before running this check.`,
      ].join('\n')
    )
    process.exit(1)
  }

  const server = spawn(viteBin, ['--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: __dirname,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  return new Promise((resolve, reject) => {
    let settled = false
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true
        server.kill('SIGTERM')
        reject(new Error('Timed out waiting for Vite dev server to start'))
      }
    }, 15000)

    const onData = (chunk) => {
      const text = chunk.toString()
      if (!settled && text.includes(String(PORT))) {
        settled = true
        clearTimeout(timeout)
        resolve(server)
      }
    }

    server.stdout.on('data', onData)
    server.stderr.on('data', onData)
    server.on('error', (err) => {
      if (!settled) {
        settled = true
        clearTimeout(timeout)
        reject(err)
      }
    })
    server.on('exit', (code) => {
      if (!settled) {
        settled = true
        clearTimeout(timeout)
        reject(new Error(`Vite exited early with code ${code}`))
      }
    })
  })
}

async function launchBrowser(chromium) {
  try {
    return await chromium.launch()
  } catch (err) {
    const msg = err?.message ?? String(err)
    if (msg.includes("Executable doesn't exist") || msg.includes('browserType.launch')) {
      console.error(
        [
          'FAIL: Playwright Chromium browser is missing or could not be launched.',
          `Run "npx playwright install chromium" inside ${__dirname}, then re-run this check.`,
          `Original error: ${msg}`,
        ].join('\n')
      )
      process.exit(1)
    }
    throw err
  }
}

async function assertMatchesReference(page, expectedPath) {
  const actualPath = new URL(page.url()).pathname
  assert.equal(actualPath, expectedPath, `Expected URL pathname ${expectedPath}, got ${actualPath}`)

  const expected = referenceResolve(expectedPath)
  assert.equal(
    await page.getByTestId(expected.viewTestId).count(),
    1,
    `Expected view ${expected.viewTestId} for path ${expectedPath}`
  )
  assert.equal(
    await page.getByTestId('view-title').textContent(),
    expected.title,
    `Expected title "${expected.title}" for path ${expectedPath}`
  )
}

async function run() {
  const { chromium } = await loadPlaywright()
  const server = await startServer()
  let browser

  try {
    browser = await launchBrowser(chromium)
    const page = await browser.newPage()

    const errors = []
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`)
      }
    })

    // 1. Home route matches reference
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    await assertMatchesReference(page, '/')

    // 2. Navigate via accessible link to known ID (/topics/hooks)
    await page.getByTestId('link-hooks').click()
    await assertMatchesReference(page, '/topics/hooks')

    // 3. Navigate via accessible nav link to unknown ID (/topics/unknown-id)
    await page.getByTestId('nav-unknown').click()
    await assertMatchesReference(page, '/topics/unknown-id')

    // 4. Browser Back restores /topics/hooks
    await page.goBack()
    await assertMatchesReference(page, '/topics/hooks')

    // 5. Browser Back again restores /
    await page.goBack()
    await assertMatchesReference(page, '/')

    // 6. Direct navigation to another known ID and an unmatched wildcard route
    await page.goto(`${BASE_URL}/topics/context`, { waitUntil: 'networkidle' })
    await assertMatchesReference(page, '/topics/context')

    await page.goto(`${BASE_URL}/no-such-route`, { waitUntil: 'networkidle' })
    await assertMatchesReference(page, '/no-such-route')

    assert.deepEqual(errors, [], `Expected no console/page errors, got: ${errors.join('; ')}`)
    console.log('PASS: All 6 route & reference-comparison assertions passed with 0 console/page errors.')
  } finally {
    if (browser) {
      await browser.close()
    }
    server.kill('SIGTERM')
  }
}

run().catch((err) => {
  console.error('FAIL:', err)
  process.exit(1)
})
