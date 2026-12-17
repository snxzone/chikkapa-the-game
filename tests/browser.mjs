import { explore } from './vale.mjs'
import { adventure } from './journey.mjs'
import { strict as assert } from 'node:assert'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { stars, song } from '../src/carnival.ts'
process.env.WRANGLER_SEND_METRICS = 'false'
process.env.WRANGLER_LOG_PATH = '.wrangler/logs'
const { createTestHarness } = await import('wrangler')
const server = createTestHarness({ workers: [{ configPath: './wrangler.jsonc' }] })
const browser = await chromium.launch({
  ...(existsSync('/Applications/Google Chrome.app') ? { channel: 'chrome' } : {}),
  args: [
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
  ],
})
mkdirSync('test-results', { recursive: true })
const errors = []
const dimensions = { width: 1280, height: 720 }
const pageFor = async (url) => {
  const page = await browser.newPage({ viewport: dimensions })
  page.setDefaultTimeout(10000)
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error' && /WebGL|Shader Error/i.test(m.text())) errors.push(m.text().slice(0, 900))
  })
  page.on('request', (r) => {
    if (!r.url().startsWith(url) && !r.url().startsWith('data:'))
      errors.push('Unexpected network request ' + r.url().slice(0, 120))
  })
  await page.goto(url)
  await page.locator('[data-act="choose"]').waitFor()
  await page.evaluate(() => document.fonts.ready)
  return page
}
const button = (p, k) => p.locator('[data-act="' + k + '"]')
const act = async (p, k) => button(p, k).click()
const shot = async (p, name) => p.screenshot({ path: 'test-results/' + name + '.png' })
const at = async (p, selector, ms = 10000) => p.locator(selector).first().waitFor({ timeout: ms })
const progress = async (p, n) =>
  p.waitForFunction((i) => document.querySelector('#counter')?.textContent.startsWith(i + ' /'), n, {
    timeout: 6000,
  })
const sample = (p) =>
  p.evaluate(async () => {
    const times = []
    for (let i = 0; i < 65; i++) times.push(await new Promise(requestAnimationFrame))
    const intervals = times
      .slice(1)
      .map((v, i) => v - times[i])
      .sort((a, b) => a - b)
    return {
      initialPaint: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),
      averageFPS: Math.round(64000 / (times.at(-1) - times[0])),
      medianFrameMs: intervals[32],
      p95FrameMs: intervals[60],
    }
  })
async function solo() {
  const p = await pageFor(pathToFileURL('dist/index.html').href)
  console.log('Title, local Chrome at 1280x720', await sample(p))
  await shot(p, 'title')
  await act(p, 'help')
  await p.getByText('Got it').click()
  await act(p, 'sound')
  await act(p, 'closet')
  await shot(p, 'wardrobe')
  assert.equal(await button(p, 'hero:0').getAttribute('aria-pressed'), 'true')
  await p.getByRole('button', { name: 'Tej', exact: true }).click()
  await act(p, 'tab:outfit')
  assert.equal(await button(p, 'wear:7').getAttribute('aria-pressed'), 'true')
  await shot(p, 'tej')
  await act(p, 'hero:0')
  assert.equal(await button(p, 'wear:6').getAttribute('aria-pressed'), 'true')

  for (const key of ['hair', 'skin', 'gloves', 'shoes', 'outfit', 'hat']) {
    await act(p, 'tab:' + key)
    await act(p, 'wear:' + (key === 'hat' ? 4 : 2))
  }
  await act(p, 'turn')
  await act(p, 'save')
  await p.reload()
  await act(p, 'closet')
  assert.equal(await button(p, 'wear:4').getAttribute('aria-pressed'), 'true')
  await act(p, 'hero:1')
  assert.equal(await button(p, 'wear:1').getAttribute('aria-pressed'), 'true')
  await act(p, 'hero:0')
  assert.equal(await button(p, 'wear:4').getAttribute('aria-pressed'), 'true')
  await act(p, 'original')
  await act(p, 'save')
  await act(p, 'closet')
  assert.equal(await button(p, 'wear:1').getAttribute('aria-pressed'), 'true')
  await act(p, 'shuffle')
  await act(p, 'cancel')
  await act(p, 'choose')
  await shot(p, 'choose')
  await act(p, 'online')
  await p.getByText(/This copy is for solo/).waitFor()
  await act(p, 'solo')
  await shot(p, 'story')
  await act(p, 'begin')
  await act(p, 'pause')
  await act(p, 'retry')
  await shot(p, 'stars')
  console.log('Star scramble, local Chrome at 1280x720', await sample(p))
  await p.keyboard.press('Space')
  // Project star positions using the public orthographic course dimensions.
  for (let i = 0; i < stars.length; i++) {
    const [x, z, high] = stars[i]
    const y = high ? 2.45 : 0.96
    const projected = ((y - 0.75) * 17 - z * 19.25) / Math.hypot(17, 19.25)
    await p.mouse.click(640 + x * 36, 360 - projected * 36)
    if (i < stars.length - 1) await progress(p, i + 1)
  }
  await at(p, '.results')
  console.log('Solo stars complete')
  await act(p, 'next')
  await act(p, 'helper:mama')
  await act(p, 'begin')
  await act(p, 'listen')
  await shot(p, 'flowers')
  await p.keyboard.press('2')
  await p.waitForFunction(() => document.querySelector('#message')?.textContent.includes('glowing'))
  for (let i = 0; i < song.length; i++) {
    if (i % 2) await p.keyboard.press(String(song[i] + 1))
    else await act(p, 'flower:' + song[i])
    if (i < song.length - 1) await progress(p, i + 1)
  }
  await at(p, '.results')
  console.log('Solo flower song complete')
  await act(p, 'next')
  await act(p, 'helper:nani')
  await act(p, 'begin')
  await shot(p, 'flight')
  await p.keyboard.press('f')
  await p.waitForTimeout(900)
  await shot(p, 'summoned')
  // Steer by pointer through the remaining hoops, based on the counter.
  const targets = [0, 2, -1.6, 0.4, -2.4, 1.65, -0.4]
  for (let i = 0; i < targets.length; i++) {
    await p.mouse.move(490 + i, 360 - (targets[i] * 720) / 11)
    if (i < targets.length - 1) await progress(p, i + 1)
  }
  await at(p, '.results')
  await shot(p, 'win')
  assert.match(await p.locator('.bonus').textContent(), /^[3456]\d\d points/)
  await act(p, 'home')
  await act(p, 'closet')
  await act(p, 'wear:8')
  await shot(p, 'reward')
  await act(p, 'save')
  await p.setViewportSize({ width: 390, height: 844 })
  await shot(p, 'narrow')
  await act(p, 'closet')
  await shot(p, 'narrow-closet')
  await act(p, 'save')
  await act(p, 'choose')
  await act(p, 'solo')
  await shot(p, 'narrow-story')
  await act(p, 'begin')
  await shot(p, 'narrow-play')
  // The two closest stars on this viewport must be independently selectable.
  await p.mouse.click(195 - (3 * 390) / 22, 422 + (3.6 * 390) / 22)
  await progress(p, 1)
  await p.close()
  console.log('Offline file played to the finale. Narrow layout checked.')
}

async function multiplayer() {
  const { url } = await server.listen()
  const [a, b] = await Promise.all([pageFor(url.href), pageFor(url.href)])
  const both = (fn) => Promise.all([fn(a), fn(b)])
  await both(async (p) => {
    await act(p, 'choose')
    if (p === b) await act(p, 'hero:1')
    assert.equal(await button(p, p === a ? 'hero:0' : 'hero:1').getAttribute('aria-pressed'), 'true')
    await act(p, 'online')
  })
  await act(a, 'create')
  const code = await button(a, 'copy').textContent()
  await b.locator('#invite').fill(code)
  await act(b, 'join')
  await a.getByText(/2 \/ 4 players/).waitFor()
  await a.waitForFunction(() => {
    const images = document.querySelectorAll('.lobby img')
    return images.length === 2 && images[0].src !== images[1].src
  })
  await shot(a, 'lobby')
  await act(a, 'start')
  for (let i = 0; i < 3; i++) {
    await both(async (p) => {
      await act(p, 'helper:nani')
      await act(p, 'begin')
      await at(p, '#counter')
    })
    const deadline = Date.now() + 82000
    let done = false,
      captured = false
    while (Date.now() < deadline) {
      await both(async (p) => {
        if (await p.locator('#summon:enabled').count()) await p.keyboard.press('f')
      })
      await a.waitForTimeout(450)
      if (await a.locator('.results').count()) {
        done = true
        break
      }
      if (i === 0 && !captured) {
        await shot(b, 'race')
        captured = true
      }
    }
    assert(done, 'Multiplayer did not finish round ' + i)
    await at(b, '.results')
    assert.match(await b.locator('.results').textContent(), /Mango/)
    console.log('Two browsers finished chapter', i + 1)
    await act(a, 'next')
  }
  await both((p) => at(p, '.lobby'))
  await a.close()
  await b.getByText(/Lotus hosts/).waitFor()
  await b.close()
}
try {
  if (!process.env.ROOMS_ONLY && !process.env.JOURNEY_ONLY) {
    await explore(await pageFor(pathToFileURL('dist/index.html').href), { button, act, shot, at })
  }
  if (!process.env.ROOMS_ONLY && !process.env.VALE_ONLY) {
    if (!process.env.JOURNEY_ONLY) await solo()
    await adventure(await pageFor(pathToFileURL('dist/index.html').href), {
      button,
      act,
      shot,
      at,
      sample,
    })
  }
  if (!process.env.VALE_ONLY && !process.env.SOLO_ONLY && !process.env.JOURNEY_ONLY) await multiplayer()
  assert.deepEqual(errors, [])
} catch (e) {
  await Promise.all(
    browser
      .contexts()
      .flatMap((ctx) => ctx.pages())
      .map((p, i) => shot(p, 'failure-' + i).catch(() => {})),
  )
  throw e
} finally {
  await browser.close()
  await server.close()
}
