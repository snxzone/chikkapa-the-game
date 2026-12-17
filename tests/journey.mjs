import { strict as assert } from 'node:assert'
import { realms } from '../src/journey/realms.ts'

// Exercise the actual offline artifact at normal speed with public controls only.
export async function adventure(p, { button, act, shot, at, sample }) {
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chikkapa.v1')))
  const meter = (key) =>
    p
      .locator('.meter.' + key)
      .getAttribute('aria-valuenow')
      .then(Number)
  const task = () => p.locator('.direction b').textContent()
  await act(p, 'atlas')
  await shot(p, 'atlas')
  await act(p, 'gifts')
  await shot(p, 'blessings')
  await act(p, 'kin:papa')
  await act(p, 'depart')
  await at(p, '.meter')
  await shot(p, 'vale')
  assert.equal(await meter('health'), 100)
  assert.equal(await meter('mana'), 90)
  // Target the first shadow in the centre of the path.
  const foe = await p.locator('#foes > div:visible').first().boundingBox()
  assert(foe)
  await p.mouse.click(foe.x + foe.width / 2, foe.y + 52)
  await p.keyboard.press('e')
  await p.waitForFunction(() => document.querySelector('.direction b').textContent.includes('diya'))
  assert.ok((await meter('mana')) < 90)
  await act(p, 'guide')
  await p.waitForFunction(() => document.querySelector('.direction small').textContent.includes('2/4'))
  await p.keyboard.press('Escape')
  await at(p, '[role=dialog]')
  assert.equal((await state()).book.marigold.stage, 1)
  await p.reload()
  await act(p, 'atlas')
  assert.match(await button(p, 'gifts').textContent(), /Continue/)
  await act(p, 'gifts')
  await act(p, 'kin:nani')
  await act(p, 'depart')
  await at(p, '.meter')
  await p.keyboard.down('w')
  await p.waitForTimeout(500)
  await p.keyboard.up('w')
  await p.keyboard.press('Space')
  await p.keyboard.press('r')
  await p.waitForTimeout(520)
  await shot(p, 'flight-blessing')
  await p.keyboard.press('f')
  console.log('Adventure, Chrome at 1280x720', await sample(p))
  for (const [i, r] of realms.entries()) {
    if (i > 0) {
      await act(p, 'realm:' + i)
      await act(p, 'hero:1')
      await act(p, 'gifts')
      await act(p, 'god:1')
      await act(p, 'depart')
      await at(p, '.meter')
      await shot(p, 'world-' + r.id)
      await p.keyboard.press('r')
      await p.waitForTimeout(450)
      await shot(p, 'blessing-' + r.id)
    }
    const deadline = Date.now() + 125000
    let boss = false
    let bells = false
    while (await p.locator('#adventure').count()) {
      if (Date.now() > deadline) throw Error('Timed out in ' + r.title + ' at ' + (await task()))
      await p.keyboard.press('f')
      if (!bells && (await p.locator('#melody .current').count())) {
        const overlap = await p
          .locator('#melody .number')
          .evaluateAll((buttons) =>
            buttons.some(
              (b, j) =>
                j > 0 && b.getBoundingClientRect().left < buttons[j - 1].getBoundingClientRect().right,
            ),
          )
        assert.equal(overlap, false, 'Each bell can be tapped independently')
        await shot(p, 'bells-' + r.id)
        bells = true
      }
      if (!boss && (await p.locator('#foes .boss:visible').count())) {
        await p.waitForTimeout(1000)
        await shot(p, 'boss-' + r.id)
        boss = true
      }
      await p.waitForTimeout(650)
    }
    await at(p, '.finale')
    assert.ok((await state()).book[r.id].won)
    assert.ok(boss, r.title + ' boss not seen')
    await shot(p, 'ending-' + r.id)
    console.log('Complete', r.title)
  }
  await act(p, 'closet')
  for (const r of realms) await at(p, '[data-act="wear:' + r.hat + '"]')
  assert.equal(await button(p, 'wear:11').getAttribute('aria-pressed'), 'true')
  await shot(p, 'moon-wings')
  await act(p, 'save')
  await p.reload()
  assert.equal((await state()).looks[1].hat, 11)
  await p.setViewportSize({ width: 390, height: 844 })
  await act(p, 'atlas')
  await shot(p, 'narrow-atlas')
  await act(p, 'gifts')
  await shot(p, 'narrow-gifts')
  await act(p, 'depart')
  await at(p, '.meter')
  await shot(p, 'narrow-quest')
  await act(p, 'magic')
  await act(p, 'pause')
  await act(p, 'home')
  await p.setViewportSize({ width: 1280, height: 720 })
  await act(p, 'closet')
  await act(p, 'wear:10')
  await shot(p, 'lotus-crest')
  await act(p, 'hero:0')
  await act(p, 'wear:9')
  await shot(p, 'sun-plume')
  await act(p, 'tab:hair')
  await act(p, 'wear:3')
  await shot(p, 'braids')
  await act(p, 'cancel')
  await verifyController(p, act, at, shot)
  await p.close()
}

// A synthetic standard pad exercises the browser bindings without changing real inputs.
async function verifyController(p, act, at, shot) {
  await p.setViewportSize({ width: 1280, height: 720 })
  await p.evaluate(() => {
    const pad = {
      mapping: 'standard',
      index: 0,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] })
    window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: pad }))
  })
  const press = (i) =>
    p.evaluate(async (n) => {
      const b = navigator.getGamepads()[0].buttons[n]
      b.pressed = true
      await new Promise(requestAnimationFrame)
      b.pressed = false
      await new Promise(requestAnimationFrame)
    }, i)
  await press(15)
  await press(0)
  await at(p, '.book')
  await press(15)
  await press(0)
  assert.equal(await p.locator('.places [aria-pressed=true]').getAttribute('data-act'), 'realm:1')
  await act(p, 'gifts')
  await act(p, 'depart')
  await at(p, '.mana')
  await press(3)
  await at(p, '.gamepad .ability .pad-key')
  assert.ok(Number(await p.locator('.mana').getAttribute('aria-valuenow')) < 90)
  await press(9)
  await at(p, '[role=dialog]')
  await press(1)
  assert.equal(await p.locator('[role=dialog]').count(), 0)
  await at(p, '#footnote.warn')
  await shot(p, 'warning')
  await p.waitForFunction(() => {
    const health = document.querySelector('.health')
    return Number(health.ariaValueNow) < Number(health.ariaValueMax)
  })
  console.log('Synthetic gamepad selection, spell and pause passed')
}
