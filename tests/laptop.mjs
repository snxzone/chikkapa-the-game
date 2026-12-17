// Optional high-density sample. Run after building and starting npm run preview.
import { existsSync, mkdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

mkdirSync('test-results', { recursive: true })
const errors = []
const b = await chromium.launch(
  existsSync('/Applications/Google Chrome.app') ? { channel: 'chrome' } : {},
)
const p = await b.newPage({ viewport: { width: 1512, height: 982 }, deviceScaleFactor: 2 })
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (msg) => {
  if (msg.type() === 'error' && /WebGL|Shader Error/i.test(msg.text()))
    errors.push(msg.text().slice(0, 350))
})
p.setDefaultTimeout(10000)
try {
  await p.goto('http://127.0.0.1:4187/')
  await p.locator('[data-act=roam]').waitFor()
  await p.evaluate(() => document.fonts.ready)
  await p.evaluate(
    () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res()))),
  )
  console.log(
    'local title with fonts and two frames',
    await p.evaluate(() => Math.round(performance.now())),
  )
  await p.locator('[data-act=roam]').click()
  await p.waitForTimeout(1350)
  await p.keyboard.press('g')
  await p.waitForTimeout(1700)
  await p.keyboard.down('w')
  const measure = () =>
    p.evaluate(async () => {
      const canvas = document.getElementById('scene')
      const dims = canvas.width + 'x' + canvas.height
      const ts = []
      for (let i = 0; i <= 300; i++) ts.push(await new Promise(requestAnimationFrame))
      const d = ts
        .slice(1)
        .map((v, i) => v - ts[i])
        .sort((a, b) => a - b)
      return {
        buffer: dims,
        after: [canvas.width, canvas.height],
        fps: Math.round(300000 / (ts.at(-1) - ts[0])),
        median: d[149],
        p95: d[284],
        over33: d.filter((n) => n > 33).length,
      }
    })
  console.log('flying to bridge', await measure())
  await p.keyboard.press('t')
  await p.keyboard.press('Space')
  console.log('to palace at sunset', await measure())
  await p.keyboard.up('w')
  await p.keyboard.down('d')
  console.log('to orchard', await measure())
  await p.keyboard.up('d')
  await p.screenshot({ path: 'test-results/retina.png', scale: 'css' })
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
