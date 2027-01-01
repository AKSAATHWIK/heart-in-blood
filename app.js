const CELL_COUNT = 7000;
const CELL_BYTES = 64; // 16 f32
const SPRITE_COUNT = 4 * 12 * 8 * 1600; // 4 sizes x 12 shades x 8 tilts, 40x40
const SPAN_COUNT = 4 * 12 * 8 * 160; // per sprite, per row: solid start/end, non-transparent start/end
const MAX_PIXELS = 900000;

const canvas = document.getElementById("heartCanvas");
const ctx = canvas.getContext("2d");
const bpmEl = document.getElementById("bpm");
const pulseLineEl = document.getElementById("pulseLine");
const hintEl = document.getElementById("hint");
const heartButton = document.getElementById("heartButton");
const wasmSizeEl = document.getElementById("wasmSize");
const headlineEl = document.querySelector(".headline");
const pulseEl = document.querySelector(".pulse");

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let W = 0, H = 0, K = 1; // K: canvas pixels per CSS pixel
let layout = { cx: 0, cy: 0, scale: 1, rLo: 6, rHi: 11 };
let bpm = 64;
let phase = 0;
let lastRest = performance.now();
let burstX = -9999, burstY = -9999, burstPower = 0;
let clearAllFrames = 0;
let fps = 60;
let lastFrame = performance.now();
let running = true;
let frameMs = 0;

function pulseLine(b) {
  if (b < 75) return "Resting.";
  if (b < 100) return "Someone said quick call.";
  if (b < 130) return "Production is down.";
  if (b < 160) return "It's Friday and you just deployed.";
  return "You typed it in the wrong window.";
}

function renderPulse() {
  bpmEl.textContent = String(Math.round(bpm));
  pulseLineEl.textContent = pulseLine(bpm);
}

function raisePulse() {
  bpm = Math.min(190, bpm + 9);
  lastRest = performance.now();
  hintEl.classList.add("gone");
  renderPulse();
}

function canvasPoint(evt) {
  const rect = canvas.getBoundingClientRect();
  return { x: (evt.clientX - rect.left) * (W / rect.width), y: (evt.clientY - rect.top) * (H / rect.height) };
}

heartButton.addEventListener("pointerdown", (evt) => {
  const p = canvasPoint(evt);
  if (!reduced) { burstX = p.x; burstY = p.y; burstPower = Math.min(2.4, burstPower + 1); clearAllFrames = 90; }
  raisePulse();
});
heartButton.addEventListener("keydown", (evt) => {
  if (evt.key === " " || evt.key === "Enter") {
    evt.preventDefault();
    if (!reduced) { burstX = layout.cx; burstY = layout.cy; burstPower = Math.min(2.4, burstPower + 1); clearAllFrames = 90; }
    raisePulse();
  }
});

document.addEventListener("visibilitychange", () => {
  running = !document.hidden;
  if (running) { lastFrame = performance.now(); requestAnimationFrame(frame); }
});

function computeLayout() {
  const cssW = window.innerWidth, cssH = window.innerHeight;
  if (cssW > 900) {
    const scale = Math.min((0.78 * H) / 2.234, (0.66 * W) / 2.276);
    layout = { cx: 0.64 * W, cy: 0.56 * H + 0.119 * scale, scale, rLo: 6, rHi: 11 };
  } else {
    // Heart is 88% of the screen width, centred between the headline and the pulse number.
    const scale = (0.88 * W) / 2.276;
    const headlineBottom = headlineEl.getBoundingClientRect().bottom * K;
    const pulseTop = pulseEl.getBoundingClientRect().top * K;
    const mid = (headlineBottom + pulseTop) / 2;
    layout = { cx: 0.5 * W, cy: mid + 0.119 * scale, scale, rLo: 4, rHi: 7 };
  }
}

fetch("heart.wasm").then(r => r.arrayBuffer()).then(bytes => {
  wasmSizeEl.textContent = Math.round(bytes.byteLength / 1024) + " KB";
  return WebAssembly.instantiate(bytes, {});
}).then(({ instance }) => {
  const e = instance.exports;
  e.__wasm_call_ctors?.();
  const sprites = e.blood_alloc(SPRITE_COUNT * 4, 16) >>> 0;
  const spans = e.blood_alloc(SPAN_COUNT * 4, 16) >>> 0;
  e.make_sprites(sprites, SPRITE_COUNT, spans, SPAN_COUNT);

  let cells = 0, px = 0;

  function seed() {
    const cssW = window.innerWidth, cssH = window.innerHeight;
    K = Math.min(1, Math.sqrt(MAX_PIXELS / (cssW * cssH)));
    W = Math.max(1, Math.floor(cssW * K));
    H = Math.max(1, Math.floor(cssH * K));
    canvas.width = W;
    canvas.height = H;
    computeLayout();
    cells = e.blood_alloc(CELL_COUNT * CELL_BYTES, 16) >>> 0;
    px = e.blood_alloc(W * H * 4, 16) >>> 0;
    e.seed_cells(cells, CELL_COUNT, W, H, layout.cx, layout.cy, layout.scale, layout.rLo, layout.rHi);
    // Place the hint in the middle of the heart, in CSS pixels.
    hintEl.style.left = (layout.cx / K) + "px";
    hintEl.style.top = ((layout.cy - 0.119 * layout.scale) / K) + "px";
  }
  seed();

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(seed, 150);
  });

  window.__heart = {
    get bpm() { return Math.round(bpm); },
    get fps() { return Math.round(fps); },
    get ms() { return Math.round(frameMs * 100) / 100; },
    cells: CELL_COUNT,
  };

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    fps = fps * 0.95 + (1 / Math.max(dt, 1e-4)) * 0.05;

    if (now - lastRest > 1500 && bpm > 64) {
      bpm = Math.max(64, bpm - 4 * dt);
      renderPulse();
    }

    const rate = reduced ? 0.35 : bpm / 60;
    phase = (phase + dt * rate) % 1;
    burstPower *= 0.92;
    if (clearAllFrames > 0) clearAllFrames--;

    const t0 = performance.now();
    e.tick(cells, CELL_COUNT, W, H, layout.cx, layout.cy, layout.scale, phase, now / 1000, burstX, burstY, burstPower, reduced ? 1 : 0);
    e.draw(cells, CELL_COUNT, sprites, SPRITE_COUNT, spans, SPAN_COUNT, px, W * H, W, H, layout.cx, layout.cy, layout.scale, (burstPower > 0.01 || clearAllFrames > 0) ? 1 : 0, phase, reduced ? 1 : 0);
    frameMs = frameMs * 0.9 + (performance.now() - t0) * 0.1;

    const img = new ImageData(new Uint8ClampedArray(e.memory.buffer, px, W * H * 4), W, H);
    ctx.putImageData(img, 0, 0);
    requestAnimationFrame(frame);
  }
  renderPulse();
  requestAnimationFrame(frame);
}).catch(err => {
  console.error("Failed to start the heart:", err);
});
