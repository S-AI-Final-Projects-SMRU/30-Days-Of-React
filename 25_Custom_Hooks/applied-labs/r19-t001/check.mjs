import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = 4173
const BASE_URL = `http://127.0.0.1:${PORT}`

async function loadPlaywright() {
  try {
    return await import('playwright')
  } catch (err) {
    console.error(
      [
        'FAIL: Missing dependency "playwright".',
        `Install lab dependencies and Chromium before running this check:`,
        `  cd ${__dirname}`,
        `  npm install`,
        `  npx playwright install chromium`,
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
    if (msg.includes('Executable doesn\'t exist') || msg.includes('browserType.launch')) {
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

    const statusA = page.getByTestId('status-a')
    const statusB = page.getByTestId('status-b')

    // 1. Initial states
    assert.equal(await statusA.textContent(), 'OFF', 'Panel A should start OFF')
    assert.equal(await statusB.textContent(), 'ON', 'Panel B should start ON')

    // 2. Toggle Panel A -> ON; Panel B stays ON
    await page.getByTestId('toggle-a').click()
    assert.equal(await statusA.textContent(), 'ON', 'Panel A should be ON after toggle')
    assert.equal(await statusB.textContent(), 'ON', 'Panel B should remain ON when Panel A is toggled')

    // 3. Toggle Panel A again -> OFF; Panel B stays ON
    await page.getByTestId('toggle-a').click()
    assert.equal(await statusA.textContent(), 'OFF', 'Panel A should return to OFF after second toggle')
    assert.equal(await statusB.textContent(), 'ON', 'Panel B should still remain ON')

    // 4. Explicit setTrue on Panel A (and idempotency)
    await page.getByTestId('set-true-a').click()
    assert.equal(await statusA.textContent(), 'ON', 'Panel A should be ON after Set True')
    await page.getByTestId('set-true-a').click()
    assert.equal(await statusA.textContent(), 'ON', 'Panel A should stay ON on repeated Set True')

    // 5. Explicit setFalse on Panel B; Panel A remains ON
    await page.getByTestId('set-false-b').click()
    assert.equal(await statusB.textContent(), 'OFF', 'Panel B should be OFF after Set False')
    assert.equal(await statusA.textContent(), 'ON', 'Panel A should stay ON when Panel B changes')

    // 6. Explicit reset restores each panel's initial value
    await page.getByTestId('reset-a').click()
    await page.getByTestId('reset-b').click()
    assert.equal(await statusA.textContent(), 'OFF', 'Panel A should reset to initial OFF')
    assert.equal(await statusB.textContent(), 'ON', 'Panel B should reset to initial ON')

    assert.deepEqual(errors, [], `Expected no console/page errors, got: ${errors.join('; ')}`)
    console.log('PASS: All 6 useToggle assertions passed with 0 console/page errors.')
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
