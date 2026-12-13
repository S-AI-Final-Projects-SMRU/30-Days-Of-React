import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = 4177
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

async function getActiveTestId(page) {
  return page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? null)
}

async function executeIsolatedRun(browser, runLabel) {
  const context = await browser.newContext()
  const page = await context.newPage()
  const errors = []

  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`)
    }
  })

  try {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })

    // 1. Open moves focus to labelled input
    await page.getByTestId('open-panel').click()
    assert.equal(await getActiveTestId(page), 'note-input', `${runLabel}: open must focus input`)

    // 2. Typing does not trigger rerenders
    const rendersBeforeType = await page.getByTestId('render-count').textContent()
    await page.getByTestId('note-input').type('  Deterministic Note  ')
    const rendersAfterType = await page.getByTestId('render-count').textContent()
    assert.equal(rendersAfterType, rendersBeforeType, `${runLabel}: typing must not trigger rerenders`)

    // 3. Escape closes and restores focus to trigger without saving
    await page.keyboard.press('Escape')
    assert.equal(await page.getByTestId('focus-panel').count(), 0, `${runLabel}: Escape must close panel`)
    assert.equal(await getActiveTestId(page), 'open-panel', `${runLabel}: Escape must restore focus`)
    assert.equal(await page.getByTestId('saved-note').textContent(), '(none)')

    // 4. Reopen, type, and Save -> deterministic timestamp from injected clock, focus restored
    await page.getByTestId('open-panel').click()
    await page.getByTestId('note-input').type('  Deterministic Note  ')
    await page.getByTestId('save-btn').click()

    const snapshot = {
      panelCount: await page.getByTestId('focus-panel').count(),
      activeElement: await getActiveTestId(page),
      savedNote: await page.getByTestId('saved-note').textContent(),
      savedAt: await page.getByTestId('saved-at').textContent(),
      renderCount: await page.getByTestId('render-count').textContent(),
    }

    assert.equal(snapshot.panelCount, 0)
    assert.equal(snapshot.activeElement, 'open-panel')
    assert.equal(snapshot.savedNote, 'Deterministic Note')
    assert.equal(snapshot.savedAt, '2026-12-01T10:00:00Z')
    assert.deepEqual(errors, [], `${runLabel} had console/page errors: ${errors.join('; ')}`)

    return snapshot
  } finally {
    await context.close()
  }
}

async function run() {
  const { chromium } = await loadPlaywright()
  const server = await startServer()
  let browser

  try {
    browser = await launchBrowser(chromium)

    const run1 = await executeIsolatedRun(browser, 'Run 1')
    const run2 = await executeIsolatedRun(browser, 'Run 2')

    assert.deepEqual(run1, run2, 'Two isolated runs must produce identical deterministic output')
    console.log('PASS: Two isolated runs agreed 100% with 0 console/page errors.')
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
