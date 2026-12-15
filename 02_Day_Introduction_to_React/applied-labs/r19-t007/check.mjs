import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = 4179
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

    // 1. Input records remain unchanged (3 items including unpaid 20)
    assert.equal(await page.getByTestId('input-count').textContent(), '3')
    const inputItems = await page.getByTestId('input-list').locator('li').allTextContents()
    assert.deepEqual(inputItems, [
      'Order 1: 10 (paid)',
      'Order 2: 20 (unpaid)',
      'Order 3: 5 (paid)',
    ])

    // 2. Intermediate filtered paid records contain only paid items (10 and 5)
    const paidItems = await page.getByTestId('intermediate-paid').locator('li').allTextContents()
    assert.deepEqual(paidItems, ['Order 1: 10', 'Order 3: 5'])

    // 3. Derived output total displays 15
    assert.equal(await page.getByTestId('paid-total').textContent(), '15')

    assert.deepEqual(errors, [], `Expected no console/page errors, got: ${errors.join('; ')}`)
    console.log('PASS: All 3 data-derivation & immutability assertions passed with 0 console/page errors.')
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
