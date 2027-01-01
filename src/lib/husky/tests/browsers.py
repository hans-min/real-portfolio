"""Everything around him: starting and stopping, odd settings, touch, resizing, embedding, in Chromium, Firefox and WebKit (Safari's engine).
    playwright install chromium firefox webkit        then: python tests/browsers.py [chromium firefox webkit]"""
import sys, threading, http.server, pathlib
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent.parent
PAGE = b"<!doctype html><title>t</title><body style='margin:0;min-height:2400px;background:#d6e6ef'><a id=a href='#x' style='position:absolute;left:100px;top:100px;width:120px;height:60px;background:#fff'>link</a><input id=t style='position:absolute;left:300px;top:100px'><input id=r type=range min=0 max=100 value=30 style='position:absolute;left:300px;top:300px;width:300px'><div id=d draggable=true style='position:absolute;left:100px;top:300px;width:80px;height:80px;background:#fb8'>drag</div><button id=b style='position:absolute;left:100px;top:450px;width:100px;height:40px'>ok</button>"
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        js = self.path.startswith("/dog.js"); body = (HERE / "husky-cursor.js").read_bytes() if js else PAGE
        self.send_response(200); self.send_header("Content-Type", "text/javascript" if js else "text/html"); self.end_headers(); self.wfile.write(body)
START = "async o => { const m = await import('/dog.js'); window.states = []; window.dog = m.huskyCursor({ onState: s => states.push(s), ...o }); return document.querySelectorAll('html > canvas').length }"
WHERE = "() => { const c = document.querySelector('html > canvas'); if (!c) return null; const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, getComputedStyle(c).visibility, r.width] }"
# resting he only draws every other frame, and in between his canvas reads as empty although the screen keeps the picture. so: the best of six frames
SEEN = """async () => { const c = document.querySelector('html > canvas'), k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const g = k.getContext('2d', { willReadFrequently: true }); let best = 0; for (let f = 0; f < 6; f++) await new Promise(done => requestAnimationFrame(() => { g.clearRect(0, 0, k.width, k.height); g.drawImage(c, 0, 0); const d = g.getImageData(0, 0, k.width, k.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 200; best = Math.max(best, n / (k.width * k.height)); done() })); return best }"""

def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), S); threading.Thread(target=srv.serve_forever, daemon=True).start(); url = f"http://127.0.0.1:{srv.server_port}/"; bad = []
    with sync_playwright() as pw:
        for name in sys.argv[1:] or ["chromium", "firefox", "webkit"]:
            args = dict(args=["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"]) if name == "chromium" else dict(firefox_user_prefs={"webgl.force-enabled": True, "webgl.enable-software-backend": True, "gfx.x11-egl.force-enabled": True, "ui.primaryPointerCapabilities": 6, "ui.allPointerCapabilities": 6}) if name == "firefox" else {}
            b = getattr(pw, name).launch(**args); print("\n" + name, b.version)
            def check(what, ok, info=""):
                print(flush=True, *[("ok    " if ok else "FAIL  ") + what + (f"   ({info})" if info != "" else "")])
                if not ok: bad.append(f"{name}: {what}")
            def new(o=None, start=True, **ctx):
                c = b.new_context(**{"viewport": {"width": 1000, "height": 700}, **ctx}); p = c.new_page(); p.errors = []
                p.on("pageerror", lambda e: p.errors.append(str(e))); p.on("console", lambda m: p.errors.append(m.text) if m.type in ("error", "warning") and "GPU stall" not in m.text and "husky cursor:" not in m.text and "context was lost" not in m.text and "GL Driver" not in m.text else None)
                p.goto(url); p.n = p.evaluate(START, o or {}) if start else None; return p

            p = new(); fine = p.evaluate("matchMedia('(any-hover: hover) and (any-pointer: fine)').matches")
            check("starts", p.n == 1, "" if p.n else f"mouse detected: {fine}, webgl: {p.evaluate('''!!document.createElement('canvas').getContext('webgl')''')}")
            if not p.n: b.close(); continue
            check("invisible until the mouse moves", p.evaluate(WHERE)[2] == "hidden")
            p.mouse.move(500, 400); p.wait_for_timeout(900); w = p.evaluate(WHERE)
            check("comes to the mouse", abs(w[0] - 500) < 90 and abs(w[1] - 400) < 110, [round(v) for v in w[:2]])
            share = p.evaluate(SEEN); check("he is really drawn", .05 < share < .6, f"{share:.0%} of his canvas")
            p.mouse.click(150, 470); check("clicks reach the page", p.evaluate("document.activeElement?.id") == "b" or name == "webkit")
            p.mouse.click(350, 110); p.keyboard.type("hey"); check("typing in a field works", p.evaluate("t.value") == "hey")
            cur = p.evaluate("['a','t','b','r'].map(i => getComputedStyle(document.getElementById(i)).cursor.slice(0, 8))"); check("the dot is the cursor, text fields keep the text cursor", cur[0][:4] in ("url(", "imag") and cur[1] == "text" and cur[2][:4] in ("url(", "imag"), cur)
            p.mouse.move(390, 308); p.wait_for_timeout(300); v0 = p.evaluate("r.value"); p.mouse.down(); p.mouse.move(560, 308, steps=12); p.wait_for_timeout(200); v1 = p.evaluate("r.value"); p.mouse.up(); check("a slider can still be dragged", v0 != v1, f"{v0} > {v1}")
            p.evaluate("window.dr = []; for (const k of ['dragstart', 'dragend']) d.addEventListener(k, () => dr.push(k)); d.addEventListener('dragstart', e => e.dataTransfer.setData('text', 'x'))")
            p.mouse.move(140, 340); p.mouse.down(); p.mouse.move(300, 400, steps=10); p.wait_for_timeout(150); p.mouse.up(); p.wait_for_timeout(300); check("drag and drop works", p.evaluate("dr").count("dragstart") == 1, p.evaluate("dr"))
            p.mouse.move(700, 300, steps=8); p.wait_for_timeout(900); w = p.evaluate(WHERE); check("   and he follows again afterwards", abs(w[0] - 700) < 90, round(w[0]))
            p.mouse.wheel(0, 500); p.wait_for_timeout(300); w2 = p.evaluate(WHERE); check("scrolling: he stays with the mouse", p.evaluate("scrollY") > 0 and abs(w2[1] - w[1]) < 40)
            p.set_viewport_size({"width": 500, "height": 400}); p.wait_for_timeout(200); p.mouse.move(250, 200, steps=5); p.wait_for_timeout(900); w = p.evaluate(WHERE); check("smaller window: he comes back in", 0 < w[0] < 500 and 0 < w[1] < 400 and p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1 || scrollX === 0"))
            check("never the target of a click", p.evaluate("document.elementsFromPoint(250, 200).every(e => e.tagName !== 'CANVAS')"))
            p.evaluate("dog()"); left = p.evaluate("[document.querySelectorAll('html > canvas, html > svg').length, getComputedStyle(document.getElementById('a')).cursor.slice(0, 4)]"); check("stop() leaves nothing behind", left[0] == 0 and left[1] not in ("url(", "imag"), left)
            p.evaluate("dog()"); p.evaluate(START, {}); p.evaluate("for (let i = 0; i < 20; i++) { dog(); }"); check("stop() twice, start again", not p.errors, p.errors[:2]); p.context.close()

            p = new(); 
            for _ in range(25): p.evaluate("dog()"); p.evaluate(START, {})
            p.mouse.move(400, 300); p.wait_for_timeout(500); check("started and stopped 25 times (page changes, hot reload)", p.evaluate(WHERE)[2] == "visible" and p.evaluate(SEEN) > .05 and not p.errors, p.errors[:2]); p.context.close()
            p = new(reduced_motion="reduce"); check("reduced motion: he stays away, and the normal cursor too", p.n == 0 and p.evaluate("getComputedStyle(document.body).cursor") == "auto"); p.context.close()
            for o, txt in (({"size": 32}, "size 32"), ({"size": 200}, "size 200"), ({"size": 0}, "size 0"), ({"size": "72"}, "size as text"), ({"size": None}, "size null"), ({"topSpeed": 0, "grounded": True}, "top speed 0"), ({"grab": ""}, "grab empty"), ({"grab": "((("}, "grab not a selector"), ({"outline": 3, "pointer": "system", "grounded": True, "puzzled": False, "sleepAfter": 0}, "many options")):
                p = new(start=False)
                try: p.evaluate(START, o); err = ""
                except Exception as e: err = str(e)[:90]
                if not err:
                    p.mouse.move(300, 300); p.wait_for_timeout(150); p.mouse.move(500, 320, steps=6); p.mouse.down(); p.mouse.up(); p.wait_for_timeout(1500); w = p.evaluate(WHERE); err = "; ".join(p.errors)[:120] or ("" if w and w[0] == w[0] and abs(w[0] - 500) < 260 and p.evaluate(SEEN) > .01 else f"not there: {w}")
                check("option " + txt, not err, err); p.context.close()
            p = new(start=False); p.evaluate("document.body.style.transform = 'translateX(0)'"); p.evaluate("scrollTo(0, 600)"); p.evaluate(START, {}); p.mouse.move(500, 400); p.wait_for_timeout(900); w = p.evaluate(WHERE); check("page with a transform on body, scrolled down", abs(w[0] - 500) < 90 and abs(w[1] - 400) < 110, [round(v) for v in w[:2]]); p.context.close()
            p = new(start=False); p.evaluate("HTMLCanvasElement.prototype.getContext = () => null"); n = p.evaluate(START, {}); check("no WebGL: nothing happens, no error", n == 0 and not p.errors); p.context.close()
            p = new(); p.mouse.move(400, 300); p.wait_for_timeout(300); p.evaluate("(() => { const c = document.querySelector('html > canvas'); c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext() })()"); p.wait_for_timeout(400); check("graphics card gives up: he leaves, normal cursor back", p.evaluate("document.querySelectorAll('html > canvas').length") == 0 and p.evaluate("getComputedStyle(document.body).cursor") == "auto"); p.context.close()
            if name != "firefox":
                c = b.new_context(viewport={"width": 390, "height": 800}, has_touch=True, is_mobile=True); p = c.new_page(); p.goto(url); p.evaluate(START, {}); p.touchscreen.tap(150, 470); vis = p.evaluate(WHERE); check("phone: he does not show up", vis is None or vis[2] == "hidden", vis); c.close()
            b.close()
    print("\n" + ("all good" if not bad else f"{len(bad)} failed:\n  " + "\n  ".join(bad))); raise SystemExit(bool(bad))
if __name__ == "__main__": main()
