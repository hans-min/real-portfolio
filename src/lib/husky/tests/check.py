"""Checks the husky's behaviour in a real browser, without waiting in real time.

    pip install playwright && playwright install chromium
    python tests/check.py                 # all checks
    python tests/check.py --shots out     # also saves pictures of the poses

How it works: requestAnimationFrame is replaced by a clock we step by hand, the mouse is simulated, and one line is
added to a copy of husky-cursor.js in memory that logs his state every frame. Nothing on disk is changed.
"""
import argparse, functools, http.server, math, pathlib, threading
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent.parent
ANCHOR = "    const now = puzzled > 0 ?"
LOG = """    ;(window.L = window.L || []).push({ x, y, mx: mouse[0], my: mouse[1], yaw, run: s.run, sit: s.sit, nap, asleep, charge: s.charge,
      march: s.trot, headOn: s.headOn, feet: s.feet.map(f => [...f]), taps: s.paws.map(p => p.on), puzzled: puzzled > 0, chest: pose(s).chest[1], tap: s.tap })
"""
CLOCK = """
let T = 0, q = []
window.requestAnimationFrame = f => (q.push(f), q.length)
window.cancelAnimationFrame = () => { q = [] }
window.tick = (n, ms = 1000 / 60) => { for (let i = 0; i < n; i++) { T += ms; const a = q; q = []; a.forEach(f => f(T)) } }
window.ev = (type, x, y, button = -1, buttons = 0, target = window) =>
  target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, button, buttons, pointerType: 'mouse', bubbles: true }))
"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path == "/dog.js":
            src = (HERE / "husky-cursor.js").read_text()
            assert src.count(ANCHOR) == 1, "the logging anchor moved, update ANCHOR in check.py"
            body, kind = src.replace(ANCHOR, LOG + ANCHOR).encode(), "text/javascript"
        else:
            body, kind = b"<!doctype html><body style='margin:0;height:100vh;background:#d6e6ef'><input id=r type=range style='position:absolute;left:300px;top:300px;width:260px'>", "text/html"
        self.send_response(200); self.send_header("Content-Type", kind); self.end_headers(); self.wfile.write(body)


class Dog:
    def __init__(self, browser, port, options="{}", start=(700, 360)):
        self.p = browser.new_page(viewport={"width": 1440, "height": 800})
        self.p.on("pageerror", lambda e: print("PAGE ERROR", e))
        self.p.add_init_script(CLOCK)
        self.p.goto(f"http://127.0.0.1:{port}/")
        self.p.evaluate(f"import('/dog.js').then(m => {{ window.husky = m.huskyCursor({options}) }})")
        self.at = start
        self.move(start, 1); self.rest(1.6)

    def log(self): return self.p.evaluate("(() => { const a = window.L || []; window.L = []; return a })()")
    def rest(self, seconds): self.p.evaluate("n => tick(n)", round(seconds * 60))
    def move(self, to, seconds, buttons=0):
        """moves the mouse in a straight line"""
        n = max(1, round(seconds * 60)); (x0, y0), (x1, y1) = self.at, to
        self.p.evaluate("([a, b]) => a.forEach(([x, y]) => { ev('pointermove', x, y, -1, b); tick(1) })",
                        [[[x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n] for i in range(1, n + 1)], buttons])
        self.at = to
    def shot(self, path): self.p.screenshot(path=path, clip=dict(x=max(0, self.at[0] - 110), y=max(0, self.at[1] - 110), width=220, height=170))
    def close(self): self.p.close()


def share(rows, test): return sum(bool(test(r)) for r in rows) / max(1, len(rows))
def runs(r): return r["run"] > .5


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--shots"); ap.add_argument("--mode", choices=["off", "on"], help="only grounded off, or only on"); a = ap.parse_args()
    if a.shots: pathlib.Path(a.shots).mkdir(parents=True, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad = []
    def check(name, ok, info=""):
        print(("ok    " if ok else "FAIL  ") + name + (f"   ({info})" if info else ""))
        if not ok: bad.append(name)

    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
        for mode, opt in (("grounded off", "{}"), ("grounded on ", "{ grounded: true }")):
            if a.mode and a.mode != mode.split()[1]: continue
            new = lambda start=(700, 360): Dog(b, srv.server_port, opt, start)
            pic = lambda d, n: a.shots and d.shot(f"{a.shots}/{mode.strip().replace(' ', '-')}-{n}.png")
            print("\n" + mode)

            for px, want in ((250, 0), (550, 1)):
                d = new((150, 400)); d.log(); d.move((150 + px * 2, 400), 2); L = d.log()[40:]
                check(f"sideways at {px} px/s he {'runs' if want else 'walks'}", abs(share(L, runs) - want) < .1, f"runs {share(L, runs):.0%}"); pic(d, f"side-{px}"); d.close()
            for px, want in ((110, 0), (260, 1)):
                d = new((700, 100)); d.log(); d.move((700, 100 + px * 2.2), 2.2); L = d.log()[45:]
                check(f"down at {px} px/s he {'runs' if want else 'steps left, right'}", abs(share(L, runs) - want) < .1 and (want or share(L, lambda r: r["march"] > .8) > .9), f"runs {share(L, runs):.0%}")
                check("   state and legs agree", share(L, lambda r: runs(r) != (r["charge"] > .5)) < .08); pic(d, f"down-{px}"); d.close()

            d = new(); d.log()
            for i in range(240): t = i / 60 * 2 * math.pi; d.move((640 + 70 * math.cos(t), 360 + 55 * math.sin(t)), 1 / 60)
            L = d.log(); check("circling: left and right paws never cross", min(min(r["feet"][0][1] - r["feet"][1][1], r["feet"][2][1] - r["feet"][3][1]) for r in L) > .1); d.close()

            d = new((700, 600)); d.move((700, 350), .8); d.log(); d.rest(.45); early = share(d.log(), lambda r: math.cos(r["yaw"]) > .3); d.rest(3); L = d.log()
            check("stopping above him: he waits, then comes round to face you", early == 0 and math.cos(L[-1]["yaw"]) > .4); pic(d, "round"); d.close()

            d = new((700, 600)); d.move((700, 350), .8); d.log()
            for _ in range(3): d.move((700, d.at[1] - 40), .2); d.rest(.4)
            check("short pauses on the way up: he does not come round", share(d.log(), lambda r: math.cos(r["yaw"]) > .3) == 0); d.close()

            d = new(); d.rest(2.6); L = d.log(); check("rests 3 s: he sits", L[-1]["sit"] > .9); pic(d, "sit")
            d.rest(12); L = d.log(); check("rests 10 s: he lies down and sleeps", L[-1]["asleep"] > 0); pic(d, "sleep")
            d.move((708, 364), .1); d.rest(.5); check("   a tiny nudge does not wake him", d.log()[-1]["nap"] == 2)
            d.move((900, 360), .3); d.rest(.3); check("   short nap: up at once, no stretch", not any(r["nap"] == 3 for r in d.log())); d.close()

            d = new(); d.rest(26); d.log(); d.move((780, 360), .2); d.rest(1.2); pic(d, "stretch"); d.rest(3.3); L = d.log()
            check("long sleep: he stretches, then follows", any(r["nap"] == 3 for r in L) and math.dist((L[-1]["x"], L[-1]["y"]), (780, 360)) < 60); d.close()

            for button, name, want in ((0, "left click: left paw", (0, 1)), (2, "right click: right paw", (1, 0)), (1, "middle click: both paws", (1, 1))):
                d = new(); d.p.evaluate("b => { ev('pointerdown', 700, 360, b, [1, 4, 2][b]); tick(9) }", button); t = d.log()[-1]["taps"]
                check(name, tuple(round(v) for v in t) == want); pic(d, f"tap-{button}"); d.close()

            d = new((430, 310)); d.p.evaluate("() => { ev('pointerdown', 430, 310, 0, 1, document.getElementById('r')); tick(14) }"); d.log()
            for _ in range(3): d.move((530, 310), .35, 1); d.move((340, 310), .5, 1)
            L = d.log(); drags = [(v["mx"] - u["mx"], v) for u, v in zip(L, L[1:]) if abs(v["mx"] - u["mx"]) > 1]
            settled = [d_ for k, d_ in enumerate(drags) if k >= 12 and all(e[0] * d_[0] > 0 for e in drags[k - 12:k])]      # .2 s after each change of direction
            ahead = share(settled, lambda r: r[0] * math.sin(r[1]["yaw"]) > .5 * abs(r[0]))
            check("dragging a slider: both paws stay on, he turns to face the way you drag", share(L, lambda r: min(r["taps"]) > .9) == 1 and ahead > .95, f"facing that way {ahead:.0%} of the time"); pic(d, "hold"); d.close()

            d = new((300, 310)); d.p.evaluate("() => { ev('pointerdown', 300, 310, 0, 1, document.getElementById('r')); tick(14) }")
            for x in (900, 300): d.move((x, 310), 1, 1)
            d.log(); d.move((1100, 310), 1.3, 1); L = d.log()[25:]; up = (max(r["chest"] for r in L) - min(r["chest"] for r in L)) * 35
            check("dragging fast: he hurries along without hopping", share(L, runs) > .8 and up < 4, f"chest goes up and down {up:.1f} px"); pic(d, "haul"); d.close()

            d = new(); d.rest(26); d.move((780, 360), .2); d.rest(1.4); d.log(); d.rest(.1); d.p.evaluate("() => { ev('pointerdown', 780, 360, 0, 1); tick(30) }"); L = d.log()
            check("clicked in the middle of his stretch: he gets up quickly, not in one jump", L[-1]["nap"] == 0 and L[-1]["chest"] > .6 and max(abs(v["chest"] - u["chest"]) for u, v in zip(L, L[1:]) if abs(v["tap"] - u["tap"]) < .3) < .16); d.close()

            d = new((300, 310)); d.p.evaluate("() => { ev('pointerdown', 300, 310, 0, 1, document.getElementById('r')); tick(14) }"); d.log()
            for x in (1300, 200, 1300): d.move((x, 310), .4, 1)
            d.p.evaluate("ev('pointerup', 1300, 310, 0, 0)"); d.rest(1.5); L = d.log(); legs = max(math.hypot(f[0] - (.38 if i < 2 else -.52), abs(f[1]) - .19) for r in L for i, f in enumerate(r["feet"]) if i > 1)
            check("a wild drag, let go at full speed: legs keep their length, he stays in the window", legs < 1.15 and max(r["x"] for r in L) < 1600, f"longest leg {legs:.2f}, furthest right {max(r['x'] for r in L):.0f} of 1440"); d.close()

            d = new()
            for k in range(5): d.move((700 + (150 if k % 2 == 0 else -150), 360), .16)
            d.move((700, 360), .12); d.log(); d.rest(2.4); check('quick flicks, then stop: "wait, what?"', any(r["puzzled"] for r in d.log())); d.close()
        b.close()
    print("\n" + ("all good" if not bad else f"{len(bad)} failed: " + "; ".join(bad)))
    raise SystemExit(bool(bad))


if __name__ == "__main__": main()
