import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = 4174
const BASE_URL = `http://127.0.0.1:${PORT}`

function startServer() {
  const viteBin = path.join(__dirname, 'node_modules', '.bin', 'vite')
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

async function getActiveTestId(page) {
  return page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? null)
}

async function run() {
  const server = await startServer()
  let browser

  try {
    browser = await chromium.launch()
    const page = await browser.newPage()

    const errors = []
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`)
      }
    })

    await page.goto(BASE_URL, { waitUntil: 'networkidle' })

    // 1. Initial mount: panel is closed and focus is NOT stolen by trigger
    assert.equal(await page.getByTestId('focus-panel').count(), 0, 'Panel should be closed initially')
    assert.notEqual(await getActiveTestId(page), 'open-panel', 'Initial mount must not steal focus to trigger')

    // 2. Open panel moves focus to labelled input
    await page.getByTestId('open-panel').click()
    assert.equal(await page.getByTestId('focus-panel').count(), 1, 'Panel should open on click')
    assert.equal(await getActiveTestId(page), 'note-input', 'Opening panel should move focus to input')

    // 3. Normal typing does NOT trigger rerenders
    const renderCountBeforeTyping = await page.getByTestId('render-count').textContent()
    await page.getByTestId('note-input').type('   ')
    const renderCountAfterWhitespace = await page.getByTestId('render-count').textContent()
    assert.equal(renderCountAfterWhitespace, renderCountBeforeTyping, 'Typing into ref-backed input must not trigger rerenders')

    // 4. Boundary: whitespace-only / empty submission is rejected, panel stays open, input keeps focus
    await page.getByTestId('save-btn').click()
    assert.equal(await page.getByTestId('error-msg').textContent(), 'Please enter a non-empty note.')
    assert.equal(await page.getByTestId('focus-panel').count(), 1, 'Panel must remain open on invalid/empty submit')
    assert.equal(await page.getByTestId('saved-value').textContent(), '(none)', 'Invalid submit must not save')
    assert.equal(await getActiveTestId(page), 'note-input', 'Invalid submit should keep/restore focus on input')

    // 5. Close restores focus to trigger button
    await page.getByTestId('close-btn').click()
    assert.equal(await page.getByTestId('focus-panel').count(), 0, 'Panel should close on Close click')
    assert.equal(await getActiveTestId(page), 'open-panel', 'Closing panel must restore focus to trigger')

    // 6. Reopen, type valid input (without rerendering), submit saves trimmed value and restores focus
    await page.getByTestId('open-panel').click()
    assert.equal(await getActiveTestId(page), 'note-input')
    const renderCountBeforeValidType = await page.getByTestId('render-count').textContent()
    await page.getByTestId('note-input').type('  Remember useRef  ')
    assert.equal(
      await page.getByTestId('render-count').textContent(),
      renderCountBeforeValidType,
      'Typing valid text must not trigger rerenders'
    )
    await page.getByTestId('save-btn').click()
    assert.equal(await page.getByTestId('focus-panel').count(), 0, 'Valid submit should close panel')
    assert.equal(await page.getByTestId('saved-value').textContent(), 'Remember useRef')
    assert.equal(await getActiveTestId(page), 'open-panel', 'Valid submit must restore focus to trigger')

    assert.deepEqual(errors, [], `Expected no console/page errors, got: ${errors.join('; ')}`)
    console.log('PASS: All 6 ref focus & boundary assertions passed with 0 console/page errors.')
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
