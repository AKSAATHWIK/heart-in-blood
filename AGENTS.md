# Blood, a new language: what you need to know
Blood is new (December 2026), so don't guess its syntax from Rust or Zig. Copy the style of the working example below. `build.cmd` checks heart.blood and writes heart.wasm. Run it after each change to heart.blood and read the errors.
- No semicolons. `let` for everything (values can change, there is no `let mut`). No `as`: use `.to_f32()`, `.to_i32()`, `.to_u32()`, `.to_u64()`, `.to_u8()`. Indexes are u64. `for i in 0..n`, `while x < n { }`, `if a { b } else { c }` as a value. `//` comments only, one statement per line.
- Integer `+ - *` trap on overflow and indexes trap out of range: check bounds before writing a pixel. Put `@overflow(wrap)` on the line above a fn to let integers wrap.
- No globals. Constants: `pub const NAME: f32 = 1.0`. All state lives in the slices the page passes in.
- Pass a changing value with `mut`: `fn f(mut s: State)`, called `f(mut s)`.
- Maths: std.f32.sin, cos, sqrt, floor, abs, min, max, clamp, exp, hypot, atan2, smoothstep, lerp, PI, TAU.
- Exports: `@export("name") pub fn name(...)` with numbers and slices only. A slice `[T]` or `mut [T]` becomes two arguments in JavaScript: pointer, length.
Working example (compiles):
```blood
namespace heart

@derive(Copy)
@repr(C)
pub struct Cell {
    pub x: f32
    pub y: f32
    pub vx: f32
    pub vy: f32
}

// A tiny random number maker: same seed, same numbers.
fn rand(mut seed: u32) -> f32 {
    seed = seed ^ (seed << 13)
    seed = seed ^ (seed >> 17)
    seed = seed ^ (seed << 5)
    (seed >> 8).to_f32() / 16777216.0
}

@export("seed_cells")
pub fn seed_cells(mut cells: [Cell], width: f32, height: f32) {
    let seed: u32 = 7
    for i in 0..cells.len() {
        cells[i].x = rand(mut seed) * width
        cells[i].y = rand(mut seed) * height
    }
}

@export("draw")
pub fn draw(cells: [Cell], mut pixels: [u32], width: u32, height: u32) {
    for i in 0..pixels.len() { pixels[i] = 0xFF0A0505 }
    for c in cells {
        let x0 = std.f32.floor(c.x).to_i32()
        let y0 = std.f32.floor(c.y).to_i32()
        if x0 < 0 || y0 < 0 || x0 >= width.to_i32() || y0 >= height.to_i32() { continue }
        let at = y0.to_u64() * width.to_u64() + x0.to_u64()
        pixels[at] = 0xFF2D11E8
    }
}
```
JavaScript side:
```js
const { instance } = await WebAssembly.instantiate(await (await fetch("heart.wasm")).arrayBuffer(), {});
const e = instance.exports; e.__wasm_call_ctors?.();
const cells = e.blood_alloc(N * 16, 16) >>> 0;           // 16 bytes per Cell
const px = e.blood_alloc(w * h * 4, 16) >>> 0;
e.seed_cells(cells, N, w, h);
e.draw(cells, N, px, w * h, w, h);
ctx.putImageData(new ImageData(new Uint8ClampedArray(e.memory.buffer, px, w * h * 4), w, h), 0, 0); // pixels are 0xAABBGGRR. Make new views after every blood_alloc.
```
Run it in the terminal as: .\build.cmd (or ./build.sh)
