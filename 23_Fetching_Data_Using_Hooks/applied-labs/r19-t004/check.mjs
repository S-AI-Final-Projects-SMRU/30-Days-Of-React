import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = 4176
const BASE_URL = `http://127.0.0.1:${PORT}`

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

async function assertState(page, expected) {
  assert.equal(await page.getByTestId('active-key').textContent(), expected.key)
  assert.equal(await page.getByTestId('loading-state').textContent(), String(expected.loading))
  assert.equal(await page.getByTestId('data-state').textContent(), expected.data)
  assert.equal(await page.getByTestId('error-state').textContent(), expected.error)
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

    await page.goto(BASE_URL, { waitUntil: 'networkidle' })

    // 1. Initial state for Key A: loading=true, data=none, error=none
    await assertState(page, { key: 'A', loading: true, data: 'none', error: 'none' })

    // 2. Switch to Key B before Key A resolves -> Key A request is aborted, Key B is loading
    await page.getByTestId('select-B').click()
    await assertState(page, { key: 'B', loading: true, data: 'none', error: 'none' })

    // 3. Resolve active Key B request -> Key B data appears, loading=false
    const activeBResolve = page.locator('[data-req-key="B"][data-req-aborted="false"][data-req-status="pending"] button:has-text("Resolve")').first()
    await activeBResolve.click()
    await assertState(page, { key: 'B', loading: false, data: 'Bravo Result (B)', error: 'none' })

    // 4. Late response for cancelled Key A resolves -> MUST be ignored; Key B remains displayed
    const staleAResolve = page.locator('[data-req-key="A"][data-req-aborted="true"][data-req-status="pending"] button:has-text("Resolve")').last()
    await staleAResolve.click()
    await assertState(page, { key: 'B', loading: false, data: 'Bravo Result (B)', error: 'none' })

    // 5. Switch to Key C -> loading resets to true, previous data clears to none
    await page.getByTestId('select-C').click()
    await assertState(page, { key: 'C', loading: true, data: 'none', error: 'none' })

    // 6. Reject Key C request -> error appears, loading=false
    const activeCReject = page.locator('[data-req-key="C"][data-req-aborted="false"][data-req-status="pending"] button:has-text("Reject")').first()
    await activeCReject.click()
    await assertState(page, { key: 'C', loading: false, data: 'none', error: 'Failed to load C' })

    // 7. Switch back to Key A -> error immediately resets to none, loading resets to true; resolving sets Alpha Result (A)
    await page.getByTestId('select-A').click()
    await assertState(page, { key: 'A', loading: true, data: 'none', error: 'none' })

    const activeAResolve = page.locator('[data-req-key="A"][data-req-aborted="false"][data-req-status="pending"] button:has-text("Resolve")').first()
    await activeAResolve.click()
    await assertState(page, { key: 'A', loading: false, data: 'Alpha Result (A)', error: 'none' })

    assert.deepEqual(errors, [], `Expected no console/page errors, got: ${errors.join('; ')}`)
    console.log('PASS: All 7 fetch-cancellation & state-invariant assertions passed with 0 console/page errors.')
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
