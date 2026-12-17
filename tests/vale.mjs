import { strict as assert } from 'node:assert'
import { bells, skyHat } from '../src/vale/terrain.ts'

export async function explore(p, { button, act, shot, at }) {
  const key = (code) => p.keyboard.press(code)
  const ready = await p.evaluate(async () => {
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    return Math.round(performance.now())
  })
  console.log('Vale offline navigation to title and two frames, ms', ready)
  await act(p, 'roam')
  await at(p, '.wandering')
  await shot(p, 'trailhead')
  assert.equal(await p.locator('#foes').count(), 0)
  const map = async () => {
    await key('m')
    await at(p, '.cartography')
    assert.equal(await p.locator('.map-pin').count(), bells.length)
  }
  await map()
  await shot(p, 'map')
  await key('Escape')
  await key('h')
  await shot(p, 'marigold')
  await key('h')
  await key('t')
  await p.waitForTimeout(1450)
  await shot(p, 'sunset')
  await act(p, 'dusk')
  await p.mouse.move(650, 335)
  await p.mouse.down({ button: 'right' })
  await p.mouse.move(540, 385, { steps: 12 })
  await p.mouse.up({ button: 'right' })
  await p.mouse.wheel(0, 230)
  await key('c')
  await key('g')
  await p.waitForTimeout(1200)
  assert.equal(await button(p, 'soar').getAttribute('aria-label'), 'Land')
  await p.keyboard.down('w')
  const stats = await p.evaluate(async () => {
    const stamps = []
    for (let i = 0; i <= 240; i++) stamps.push(await new Promise(requestAnimationFrame))
    const times = stamps
      .slice(1)
      .map((v, i) => v - stamps[i])
      .sort((a, b) => a - b)
    const gl = document.querySelector('canvas').getContext('webgl2')
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      gpu: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      resolution: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      fps: Math.round(240000 / (stamps.at(-1) - stamps[0])),
      medianMs: times[119].toFixed(1),
      p95Ms: times[227].toFixed(1),
      over33ms: times.filter((d) => d > 33).length,
    }
  })
  console.log('Open flight across the valley, 240 frames', stats)
  await p.keyboard.up('w')
  await shot(p, 'soaring')
  await act(p, 'soar')
  await p.waitForTimeout(1500)
  assert.equal(await button(p, 'soar').getAttribute('aria-label'), 'Fly')
  await act(p, 'map')
  for (const i of [2, 1, 3, 4, 5, 0, 6]) {
    await act(p, 'visit:' + i)
    await p.waitForFunction(
      (i) =>
        (JSON.parse(localStorage.getItem('chikkapa.v1') ?? '{}').book?.marigold?.bells ?? 0) & (1 << i),
      i,
      { timeout: 30000 },
    )
    await p.waitForTimeout(650)
    await shot(p, 'discovery-' + i)
    await map()
  }
  assert.equal(await p.locator('.map-pin.visited').count(), 7)
  await p.reload()
  await act(p, 'roam')
  await p.waitForFunction(() => document.querySelector('#chimes').textContent.includes('7 / 7'))
  await p.setViewportSize({ width: 390, height: 844 })
  await shot(p, 'small-vale')
  // Chrome emits real pointer capture and touch sequences through the page.
  const session = await p.context().newCDPSession(p)
  await session.send('Emulation.setTouchEmulationEnabled', { enabled: true })
  const direction = () => p.locator('.direction .sigil').evaluate((el) => el.style.transform)
  const before = await direction()
  const finger = (type, x) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y: 449 }],
    })
  await finger('touchStart', 249)
  await finger('touchMove', 184)
  await finger('touchMove', 119)
  await finger('touchEnd')
  await p.waitForTimeout(230)
  assert.notEqual(before, await direction())
  await finger('touchStart', 192)
  await finger('touchEnd')
  await p.waitForFunction(() => !document.querySelector('#footnote').textContent)
  await session.send('Emulation.setTouchEmulationEnabled', { enabled: false })
  await session.detach()
  await map()
  await shot(p, 'small-map')
  for (const i of bells.keys()) await button(p, 'visit:' + i).click({ trial: true })
  await key('Escape')
  await key('Escape')
  await act(p, 'home')
  await shot(p, 'small-title')
  await p.setViewportSize({ width: 1280, height: 720 })
  await act(p, 'closet')
  await act(p, 'wear:' + skyHat)
  await shot(p, 'peacock')
  await act(p, 'save')
  await p.reload()
  await act(p, 'closet')
  assert.equal(await button(p, 'wear:' + skyHat).getAttribute('aria-pressed'), 'true')
  await p.close()
  console.log('All seven landmarks visited, outfit unlocked and saved')
}
