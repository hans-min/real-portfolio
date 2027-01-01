/* The snow in the landing section.
 *
 * Two canvases: `back` (behind the name) holds the paw prints, `front` holds the falling snow and
 * the snow lying on the letters. The husky is not part of this: we only read where his canvas is.
 */

export interface SnowOptions {
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
  /** inline elements, one word each: snow settles on their letters */
  words: HTMLElement[];
}

interface Flake { x: number; y: number; r: number; v: number; sway: number; phase: number }
interface Powder { x: number; y: number; vx: number; vy: number; r: number; life: number }
interface Print { x: number; y: number; angle: number; born: number }
/** One word: per column (COL px wide) where the letter starts and how much snow lies on it */
interface Ledge { x: number; top: Float32Array; snow: Float32Array; size: number }

const COL = 2;             // px per column of lying snow
const PRINT_LIFE = 14;     // seconds until new snow has filled a paw print
const STEP = 24;           // px between two paw prints
const NONE = -1;           // column without a letter

export function snowfield({ back, front, words }: SnowOptions): () => void {
  const under = back.getContext("2d");
  const over = front.getContext("2d");
  if (!under || !over) return () => {};

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0, height = 0, limit = 0;
  let flakes: Flake[] = [], powder: Powder[] = [], prints: Print[] = [], ledges: Ledge[] = [];
  let last: { x: number; y: number } | null = null;
  let side = 1, time = 0, before = 0, raf = 0, seen = true, stopped = false;

  const newFlake = (y: number): Flake => {
    const depth = Math.random();
    return {
      x: Math.random() * width, y, r: 1 + depth * 2.4, v: 22 + depth * 46,
      sway: 6 + Math.random() * 14, phase: Math.random() * 6.28,
    };
  };

  /** Draw a word off screen and note, per column, where its ink begins. */
  function measure(word: HTMLElement, box: DOMRect, old?: Ledge): Ledge | null {
    const r = word.getBoundingClientRect(), css = getComputedStyle(word);
    const size = parseFloat(css.fontSize), w = Math.ceil(r.width), h = Math.ceil(r.height);
    if (!w || !h) return null;
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return null;
    g.font = `${css.fontWeight} ${size}px ${css.fontFamily}`;
    g.fillText(word.textContent ?? "", 0, g.measureText("H").fontBoundingBoxAscent);
    const ink = g.getImageData(0, 0, w, h).data, n = Math.floor(w / COL);
    const top = new Float32Array(n).fill(NONE), snow = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      for (let y = 0; y < h; y++) {
        if (ink[(y * w + i * COL) * 4 + 3] > 128) { top[i] = r.top - box.top + y; break; }
      }
      // some snow has already fallen when you arrive
      if (top[i] !== NONE) snow[i] = size * (0.035 + 0.02 * Math.sin(i * 0.05) + 0.012 * Math.sin(i * 0.17));
    }
    if (old && old.snow.length === n) snow.set(old.snow);
    return { x: r.left - box.left, top, snow, size };
  }

  function layout() {
    const box = front.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    width = box.width; height = box.height;
    for (const [c, g] of [[back, under], [front, over]] as const) {
      c.width = Math.round(width * dpr); c.height = Math.round(height * dpr);
      g!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ledges = words.map((w, i) => measure(w, box, ledges[i])).filter((l): l is Ledge => l !== null);
    limit = ledges.length ? ledges[0].size * 0.085 : 0;
    const amount = Math.round(Math.min(260, (width * height) / 5200));
    flakes = Array.from({ length: amount }, () => newFlake(Math.random() * height));
    if (calm) draw();
  }

  /** Where the husky's paws are, or null when he is not here. */
  function husky(box: DOMRect) {
    const c = document.querySelector<HTMLCanvasElement>("html > canvas");
    if (!c || c.style.visibility === "hidden") return null;
    const at = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(c.style.transform);
    if (!at) return null;
    const size = parseFloat(c.style.width);
    return { x: +at[1] + size / 2 - box.left, y: +at[2] + size * 0.69 - box.top, size: size / 2 };
  }

  function puff(x: number, y: number, push: number) {
    if (powder.length > 220) return;
    powder.push({
      x, y, vx: push * (0.2 + Math.random() * 0.35) + (Math.random() - 0.5) * 90,
      vy: -40 - Math.random() * 120, r: 1 + Math.random() * 2.6, life: 1,
    });
  }

  function step(dt: number) {
    time += dt;

    for (const f of flakes) {
      const y = f.y;
      f.y += f.v * dt;
      f.x += Math.sin(time * 0.8 + f.phase) * f.sway * dt;
      for (const l of ledges) {
        const i = Math.floor((f.x - l.x) / COL);
        if (i < 0 || i >= l.top.length || l.top[i] === NONE) continue;
        const surface = l.top[i] - l.snow[i];
        if (y <= surface && f.y > surface) {
          // half of the flakes stay, the others keep falling past the letters
          if (f.phase > 3.14) {
            for (let k = -3; k <= 3; k++) {
              const j = i + k;
              if (l.top[j] >= 0 && Math.abs(l.top[j] - l.top[i]) < 4 && l.snow[j] < limit)
                l.snow[j] += f.r * 0.5 * (1 - Math.abs(k) / 4);
            }
            f.y = height + 20;
          }
          break;
        }
      }
      if (f.y > height + 10) Object.assign(f, newFlake(-10));
    }

    const h = husky(front.getBoundingClientRect());
    if (h) {
      if (!last) last = { x: h.x, y: h.y };
      const dx = h.x - last.x, dy = h.y - last.y, far = Math.hypot(dx, dy);
      if (far > 300) last = { x: h.x, y: h.y };          // he came back from somewhere else
      else if (far > STEP) {
        const angle = Math.atan2(dy, dx);
        side = -side;
        prints.push({ x: h.x - Math.sin(angle) * 7 * side, y: h.y + Math.cos(angle) * 5 * side, angle, born: time });
        if (prints.length > 160) prints.shift();
        last = { x: h.x, y: h.y };
        brush(h.x, h.y, h.size, dx / Math.max(dt, 0.016) / 4);
      }
    } else last = null;
    prints = prints.filter((p) => time - p.born < PRINT_LIFE);

    for (const p of powder) {
      p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.3;
    }
    powder = powder.filter((p) => p.life > 0);
  }

  /** He runs through lying snow: it flies off. */
  function brush(x: number, y: number, size: number, push: number) {
    const reach = size * 0.42;
    for (const l of ledges) {
      const from = Math.max(0, Math.floor((x - reach - l.x) / COL));
      const to = Math.min(l.top.length, Math.ceil((x + reach - l.x) / COL));
      for (let i = from; i < to; i++) {
        if (l.top[i] === NONE || l.snow[i] < 0.5) continue;
        if (l.top[i] < y - size || l.top[i] > y + 14) continue;   // his body does not touch it
        if (Math.random() < 0.3) puff(l.x + i * COL, l.top[i] - l.snow[i], push);
        l.snow[i] *= 0.12;
      }
    }
  }

  function paw(g: CanvasRenderingContext2D) {
    g.beginPath();
    g.ellipse(-1.5, 0, 3.6, 4.2, 0, 0, 6.3);
    for (const [x, y] of [[2.6, -4.2], [5, -1.5], [5, 1.5], [2.6, 4.2]]) {
      g.moveTo(x + 1.9, y);
      g.ellipse(x, y, 1.9, 1.4, 0, 0, 6.3);
    }
    g.fill();
  }

  function draw() {
    under!.clearRect(0, 0, width, height);
    for (const p of prints) {
      const left = 1 - (time - p.born) / PRINT_LIFE;
      under!.save();
      under!.translate(p.x, p.y); under!.scale(1, 0.75); under!.rotate(p.angle);
      under!.fillStyle = `rgba(255,255,255,${0.9 * left})`;       // lit far edge
      under!.translate(0.8, 1.4); paw(under!); under!.translate(-0.8, -1.4);
      under!.fillStyle = `rgba(104,138,166,${0.6 * left})`;       // shaded hollow
      paw(under!);
      under!.restore();
    }

    const g = over!;
    g.clearRect(0, 0, width, height);
    g.fillStyle = "#fff";
    for (const f of flakes) { g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.3); g.fill(); }

    for (const l of ledges) lying(g, l);

    for (const p of powder) {
      g.globalAlpha = Math.min(1, p.life * 1.6);
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill();
    }
    g.globalAlpha = 1;
  }

  /** Snow on one word, a rounded cap for every separate edge of a letter. */
  function lying(g: CanvasRenderingContext2D, l: Ledge) {
    const n = l.top.length;
    let i = 0;
    while (i < n) {
      if (l.top[i] === NONE) { i++; continue; }
      let end = i + 1;
      while (end < n && l.top[end] !== NONE && Math.abs(l.top[end] - l.top[end - 1]) < 6) end++;
      if (end - i > 3) {
        g.beginPath();
        g.moveTo(l.x + i * COL - 1, l.top[i] + 2);
        for (let k = i; k < end; k++) {
          let sum = 0, count = 0;
          for (let j = Math.max(i, k - 3); j <= Math.min(end - 1, k + 3); j++) { sum += l.snow[j]; count++; }
          const edge = Math.min(1, (Math.min(k - i, end - 1 - k) * COL) / (l.size * 0.04) + 0.25);
          g.lineTo(l.x + k * COL + 1, l.top[k] - (sum / count) * Math.sqrt(edge));
        }
        for (let k = end - 1; k >= i; k--) g.lineTo(l.x + k * COL + 1, l.top[k] + 2);
        g.closePath();
        g.fillStyle = "#fff"; g.fill();
      }
      i = end;
    }
  }

  function tick(now: number) {
    raf = 0;
    if (stopped || !seen) return;
    step(Math.min(0.05, (now - before) / 1000 || 0));
    before = now;
    draw();
    raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!calm && !raf && !stopped) { before = performance.now(); raf = requestAnimationFrame(tick); } };

  const size = new ResizeObserver(layout);
  size.observe(front);
  // the letters can still change after the canvas did, for example when a phone is turned
  for (const w of words) if (w.parentElement) size.observe(w.parentElement);
  // no work while the landing section is scrolled away
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
  view.observe(front);
  // the letters can only be measured once their font is there
  document.fonts.ready.then(() => { if (!stopped) { ledges = []; layout(); } });

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    size.disconnect(); view.disconnect();
  };
}
