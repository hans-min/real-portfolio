"""Does thousands of random things with the mouse and checks that he always recovers.
    python tests/stress.py [first seed] [how many]     each seed is about a minute of his life, in both modes. a seed always plays the same way"""
import sys, threading, http.server
from playwright.sync_api import sync_playwright
from check import CLOCK, Quiet

PLAY = r"""
async ([seed, opt]) => {
  let r = seed * 7919 % 2147483647 || 1
  const R = (a = 0, b = 1) => { r = r * 16807 % 2147483647; return a + (b - a) * r / 2147483647 }, I = (a, b) => Math.floor(R(a, b + 1)), one = l => l[I(0, l.length - 1)], inX = v => Math.min(innerWidth - 1, Math.max(0, v)), inY = v => Math.min(innerHeight - 1, Math.max(0, v))
  WebGLRenderingContext.prototype.drawArrays = () => {}                    // no need to draw for this
  const m = await import('/dog.js'); const dog = m.huskyCursor(opt)
  const W = innerWidth, H = innerHeight, bar = document.getElementById('r'), trouble = [], unit = (opt.size || 72) / 2.05, LEGMAX = 1.15
  let x = 600, y = 400, held = 0, on = window, ms = 1000 / 60, doing = [], last = null
  const bad = (what, info = '') => { if (trouble.length < 8) trouble.push(what + ' ' + info + ' after: ' + doing.slice(-4).join(' > ')) }
  const look = () => {
    const a = window.L; window.L = []
    for (const v of a) {
      const n = [v.x, v.y, v.yaw, v.run, v.chest, ...v.feet.flat(), ...v.taps]
      if (n.some(k => !Number.isFinite(k))) return bad('NOT A NUMBER')
      if (last) {
        const turn = Math.abs(Math.atan2(Math.sin(v.yaw - last.yaw), Math.cos(v.yaw - last.yaw))) / (ms / 1000), jump = Math.hypot(v.x - last.x, v.y - last.y) / unit / (ms / 1000)
        if (turn > 60) bad('spins too fast', turn.toFixed(0) + ' rad/s')
        if (jump > 260) bad('jumps', jump.toFixed(0) + ' units/s')
        if (Math.abs(v.tap - last.tap) < .3 && Math.abs(v.chest - last.chest) > .16 * Math.max(1, ms / 16.7)) bad('body jerks', (v.chest - last.chest).toFixed(2) + ' nap ' + last.nap + '>' + v.nap)
      }
      const beyond = (a, b) => Math.max(0, -a, a - W, -b, b - H), out = beyond(v.x, v.y) - beyond(v.mx, v.my); if (out > 320) bad('far outside the window', out.toFixed(0) + ' px')
      if (v.chest < .2 || v.chest > 1.25) bad('body height', v.chest.toFixed(2))
      if (v.feet[0][1] < v.feet[1][1] || v.feet[2][1] < v.feet[3][1]) bad('paws cross')
      const long = Math.max(...v.feet.map((f, i) => i < 2 && v.taps[i] > .5 ? 0 : Math.hypot(f[0] - (i < 2 ? .38 : -.52), Math.abs(f[1]) - .19)))
      if (long > LEGMAX) bad('leg too long', long.toFixed(2) + ' speed ' + (last ? (Math.hypot(v.x - last.x, v.y - last.y) / (ms / 1000)).toFixed(0) : '?') + ' px/s, dragging ' + (v.taps[0] > .5 && v.taps[1] > .5) + ' run ' + v.run.toFixed(1))
      last = v
    }
  }
  const step = async (n = 1) => { for (let i = 0; i < n; i++) { tick(1, ms); look() } }
  const to = async (tx, ty, v) => { const x0 = x, y0 = y, n = Math.max(1, Math.round(Math.hypot(tx - x, ty - y) / v / (ms / 1000))); for (let i = 1; i <= n; i++) { x = inX(x0 + (tx - x0) * i / n + R(-.5, .5)); y = inY(y0 + (ty - y0) * i / n + R(-.5, .5)); ev('pointermove', x, y, -1, held, on); await step() } }
  const down = b => { const bit = [1, 4, 2][b]; ev(held ? 'pointermove' : 'pointerdown', x, y, b, held |= bit, on) }, up = b => { held &= ~[1, 4, 2][b]; ev(held ? 'pointermove' : 'pointerup', x, y, b, held, on) }
  const acts = {
    move: () => to(R(0, W), R(0, H), one([60, 130, 250, 420, 700, 1500, 4000])),
    nudge: () => to(x + R(-60, 60), y + R(-60, 60), one([40, 100, 300])),
    flicks: async () => { const c = x; for (let i = I(2, 6); i--;) await to(c + (i % 2 ? 1 : -1) * R(60, 220), y, R(600, 1600)) },
    circle: async () => { const cx = x, cy = y, q = R(20, 130), w = R(2, 14) * one([-1, 1]); for (let a = 0; Math.abs(a) < 9; a += w * ms / 1000) { x = inX(cx + q * Math.sin(a)); y = inY(cy + q * (Math.cos(a) - 1)); ev('pointermove', x, y, -1, held, on); await step() } },
    pause: () => step(Math.round(R(.05, 5) * 1000 / ms)), nap: () => step(Math.round(R(11, 28) * 1000 / ms)),
    click: async () => { const b = I(0, 2); down(b); await step(I(1, 25)); up(b); await step(I(0, 20)) },
    chord: async () => { down(0); await step(I(1, 9)); down(2); await step(I(1, 20)); up(one([0, 2])); await step(5); if (held) up(held & 1 ? 0 : 2) },
    drag: async () => { on = bar; down(0); for (let i = I(1, 5); i--;) { await to(R(0, W), R(0, H), one([80, 300, 900, 2500])); if (R() < .3) await step(I(10, 700)) } up(0); on = window },
    lost: async () => { on = one([bar, window]); down(0); await to(x + 80, y, 400); one([() => dispatchEvent(new Event('blur')), () => ev('pointercancel', x, y), () => ev('contextmenu', x, y)])(); held = 0; on = window; await step(I(1, 90)) },
    corner: () => to(one([0, W - 1]), one([0, H - 1]), R(200, 2500)),
    away: async () => { x = R(0, W); y = R(0, H); ev('pointermove', x, y); await step(I(1, 60)) },                   // left the window, came back somewhere else
    asleep: async () => { last = null; tick(1, R(2000, 9e5)); look(); last = null },                                             // the tab was in the background
    screen: async () => { ms = one([1000 / 240, 1000 / 144, 1000 / 60, 1000 / 60, 1000 / 30, 1000 / 20]) },
    play: async () => { dog.play(one(['sit', 'sleep', 'wake'])); last = null; await step(I(1, 400)) },
  }
  ev('pointermove', x, y); await step(5); last = null
  for (let i = 0; i < 45; i++) { const n = one(Object.keys(acts)); if (n === 'nap' && R() < .5) continue; doing.push(n); await acts[n]() }
  // whatever happened, left alone he must come to the dot, sit down with all paws on the ground and his face to you
  if (held) { held = 0; ev('pointerup', x, y, 0, 0) }
  await to(x + (x > W / 2 ? -150 : 150), Math.min(H - 80, Math.max(200, y)), 300); await step(Math.round(8500 / ms))
  const e = last
  if (Math.hypot(e.x - x, e.y - y) > 1.7 * unit) bad('does not come', Math.hypot(e.x - x, e.y - y).toFixed(0) + ' px away')
  if (e.sit < .9) bad('does not sit down'); if (Math.cos(e.yaw) < .2) bad('his back is to you', e.yaw.toFixed(2)); if (Math.max(...e.taps) > .01) bad('a paw stays up')
  await step(Math.round(9000 / ms)); if (!(last.nap === 2)) bad('does not fall asleep')
  dog(); if (document.querySelector('canvas')) bad('leaves his canvas behind')
  return trouble
}
"""

def main():
    first, many = (list(map(int, sys.argv[1:3])) + [1, 20])[:2] if len(sys.argv) > 2 else (1, 20)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start()
    wrong = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
        for seed in range(first, first + many):
            for opt in ({"grounded": False}, {"grounded": True}):
                p = b.new_page(viewport={"width": 1200, "height": 760}); p.on("pageerror", lambda e: print("PAGE ERROR", e)); p.add_init_script(CLOCK); p.goto(f"http://127.0.0.1:{srv.server_port}/")
                t = p.evaluate(PLAY, [seed, opt]); wrong += bool(t)
                for line in t: print(f"seed {seed} {'grounded' if opt['grounded'] else 'paws free'}: {line}")
                p.close()
        b.close()
    print(f"{many * 2 - wrong} of {many * 2} lives without trouble"); raise SystemExit(bool(wrong))

if __name__ == "__main__": main()
