import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

let chromium

try {
  ;({ chromium } = await import('playwright'))
} catch (error) {
  if (error?.code === 'ERR_MODULE_NOT_FOUND' || error?.code === 'MODULE_NOT_FOUND') {
    console.error(
      'Playwright is not installed. From 27_Ref/applied-labs/r19-t002, run "npm install", then run "npx playwright install chromium".'
    )
    process.exit(1)
  }
  throw error
}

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

    // 1. Initial mount: panel is closed and focus is NOT stolen by trigger.
    assert.equal(await page.getByTestId('focus-panel').count(), 0, 'Panel should be closed initially')
    assert.notEqual(await getActiveTestId(page), 'open-panel', 'Initial mount must not steal focus to trigger')

    // 2. Opening the panel moves focus to its labelled input.
    await page.getByTestId('open-panel').click()
    assert.equal(await page.getByTestId('focus-panel').count(), 1, 'Panel should open on click')
    assert.equal(await getActiveTestId(page), 'note-input', 'Opening panel should move focus to input')

    // 3. Empty input is rejected without closing the panel or saving a note.
    await page.getByTestId('save-btn').click()
    assert.equal(await page.getByTestId('error-msg').textContent(), 'Please enter a non-empty note.')
    assert.equal(await page.getByTestId('focus-panel').count(), 1, 'Panel must remain open on empty submit')
    assert.equal(await page.getByTestId('saved-value').textContent(), '(none)', 'Empty submit must not save')
    assert.equal(await getActiveTestId(page), 'note-input', 'Empty submit should keep/restore focus on input')

    // 4. Typing into the uncontrolled, ref-backed input does NOT trigger rerenders.
    const renderCountBeforeTyping = await page.getByTestId('render-count').textContent()
    await page.getByTestId('note-input').fill('   ')
    const renderCountAfterWhitespace = await page.getByTestId('render-count').textContent()
    assert.equal(renderCountAfterWhitespace, renderCountBeforeTyping, 'Typing into ref-backed input must not trigger rerenders')

    // 5. Whitespace-only input is also rejected.
    await page.getByTestId('save-btn').click()
    assert.equal(await page.getByTestId('error-msg').textContent(), 'Please enter a non-empty note.')
    assert.equal(await page.getByTestId('focus-panel').count(), 1, 'Panel must remain open on whitespace-only submit')
    assert.equal(await page.getByTestId('saved-value').textContent(), '(none)', 'Whitespace-only submit must not save')
    assert.equal(await getActiveTestId(page), 'note-input', 'Invalid submit should keep/restore focus on input')

    // 6. Clicking Close restores focus to the trigger button.
    await page.getByTestId('close-btn').click()
    assert.equal(await page.getByTestId('focus-panel').count(), 0, 'Panel should close on Close click')
    assert.equal(await getActiveTestId(page), 'open-panel', 'Closing panel must restore focus to trigger')

    // 7. Pressing Escape also closes the panel and restores focus to the trigger.
    await page.getByTestId('open-panel').click()
    assert.equal(await getActiveTestId(page), 'note-input', 'Reopening panel should focus the input')
    await page.keyboard.press('Escape')
    assert.equal(await page.getByTestId('focus-panel').count(), 0, 'Escape should close the panel')
    assert.equal(await getActiveTestId(page), 'open-panel', 'Escape close must restore focus to trigger')

    // 8. Valid input is trimmed, saved, and returns focus to the trigger.
    await page.getByTestId('open-panel').click()
    const renderCountBeforeValidType = await page.getByTestId('render-count').textContent()
    await page.getByTestId('note-input').fill('  Remember useRef  ')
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
    console.log('PASS: Ref focus, keyboard, input-boundary and render assertions passed with 0 console/page errors.')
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
