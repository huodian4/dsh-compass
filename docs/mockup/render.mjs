/**
 * Regenerates docs/screenshot.png from docs/mockup/index.html.
 *
 *   node docs/mockup/render.mjs
 *
 * Two steps: pull the .ww-* stylesheet out of client.js (so the panel in the shot always matches
 * the shipping CSS), then let Edge/Chrome render the mock page headlessly.
 * Set EDGE_PATH to point at another Chromium binary.
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..', '..')

/** Extract the `const CSS = \`...\`` template literal from the client half. */
function extractCss() {
  const source = readFileSync(join(root, 'client.js'), 'utf8')
  const start = source.indexOf('const CSS')
  if (start < 0) throw new Error('const CSS not found in client.js')
  const open = source.indexOf('`', start)
  let index = open + 1
  while (index < source.length) {
    const char = source[index]
    if (char === '\\') { index += 2; continue }
    if (char === '`') break
    index += 1
  }
  const css = source.slice(open + 1, index)
  return css.replace(/^ {4}/gm, '').replace(/^\n/, '')
}

const css = extractCss()
writeFileSync(
  join(here, 'panel.css'),
  `/* Generated from client.js by render.mjs — do not edit. */\n${css}`,
  'utf8',
)
console.log(`panel.css written (${css.length} bytes)`)

const candidates = [
  process.env.EDGE_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(path => typeof path === 'string' && path !== '')

const browser = candidates.find(path => existsSync(path))
if (browser === undefined) {
  throw new Error(`no Chromium browser found; tried:\n  ${candidates.join('\n  ')}\nset EDGE_PATH`)
}

const out = resolve(root, 'docs', 'screenshot.png')
const profile = mkdtempSync(join(tmpdir(), 'compass-shot-'))
const args = [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-extensions',
  '--force-device-scale-factor=2',
  '--window-size=1280,980',
  '--virtual-time-budget=4000',
  `--user-data-dir=${profile}`,
  `--screenshot=${out}`,
  pathToFileURL(join(here, 'index.html')).href,
]

console.log(`rendering with ${browser}`)
const code = await new Promise((resolveCode, reject) => {
  const child = spawn(browser, args, { stdio: ['ignore', 'inherit', 'inherit'] })
  child.on('error', reject)
  child.on('exit', resolveCode)
})
rmSync(profile, { recursive: true, force: true })
if (code !== 0) throw new Error(`browser exited with ${code}`)
if (!existsSync(out)) throw new Error(`no screenshot at ${out}`)
console.log(`wrote ${out}`)
