import { dialog, ui } from '../screen.ts'

// W3C standard layout. Only poll while a connected controller is in use.
const analog = (value = 0) => (Math.sign(value) * Math.max(0, Math.abs(value) - 0.2)) / 0.8
const face = ['leap', 'rise', 'fire', 'magic', 'call', 'guide']
export class Controller {
  x = 0
  z = 0
  turn = 0
  firing = false
  private index = -1
  private held = new Set<number>()
  private cursor = ''
  constructor() {
    window.addEventListener('gamepadconnected', (e) => {
      if (e.gamepad.mapping === 'standard') this.index = e.gamepad.index
    })
    window.addEventListener('gamepaddisconnected', (e) => {
      if (e.gamepad.index === this.index) {
        this.index = -1
        this.held.clear()
        document.body.classList.remove('gamepad')
      }
    })
    window.addEventListener('pointerdown', () => document.body.classList.remove('gamepad'))
    window.addEventListener('keydown', () => document.body.classList.remove('gamepad'))
  }
  private menu(move: number, confirm: boolean) {
    const container = dialog.children.length ? dialog : ui
    // Put story choices before utility buttons when cycling through the page.
    const options = [...container.querySelectorAll<HTMLButtonElement>('button:enabled')]
    const utility = (b: HTMLButtonElement) => Number(!!b.closest('.back,.tools,.dismiss'))
    options.sort((a, b) => utility(a) - utility(b))
    if (!options.length) return
    const current = options.findIndex(
      (b) => b === document.activeElement || b.dataset.act === this.cursor,
    )
    const target = options[(Math.max(0, current) + move + options.length) % options.length]
    this.cursor = target.dataset.act!
    target.focus()
    if (confirm) {
      target.click()
      const updated = container.querySelector<HTMLButtonElement>('[data-act="' + this.cursor + '"]')
      if (updated && !container.inert) updated.focus()
      else this.cursor = ''
    }
  }
  read(playing: boolean, menu: boolean, run: (key: string) => void, back: () => void) {
    this.x = this.z = this.turn = 0
    this.firing = false
    if (this.index < 0 || document.hidden) return
    const pad = navigator.getGamepads?.()[this.index]
    if (!pad) return
    const down = new Set(pad.buttons.flatMap((b, i) => (b.pressed ? [i] : [])))
    const pressed = (i: number) => down.has(i) && !this.held.has(i)
    const x = analog(pad.axes[0]),
      z = analog(pad.axes[1])
    if ([...down].some(pressed) || x || z) document.body.classList.add('gamepad')
    if (playing) {
      this.x = x
      this.z = z
      this.turn = analog(pad.axes[2])
      this.firing = down.has(2)
      if (pressed(9)) run('pause')
      else {
        face.forEach((key, i) => {
          if (pressed(i)) run(key)
        })
        if (pressed(11)) run('center')
      }
    } else if (menu) {
      const move = Number(pressed(13) || pressed(15)) - Number(pressed(12) || pressed(14))
      if (pressed(1) || pressed(9)) back()
      else if (move || pressed(0)) this.menu(move, pressed(0))
    }
    this.held = down
  }
}
