# A heart, written in Blood

A beating heart made of 7,000 blood cells. Click it and its pulse goes up.

**[Try it: saanora.com/heart](https://saanora.com/heart)**

[![The heart at 172 beats a minute](heart.jpg)](https://saanora.com/heart)

All the movement and every pixel of the heart come from [`heart.blood`](heart.blood), which compiles to 28 KB of WebAssembly. JavaScript only loads it, copies the pixels to a canvas and handles clicks and words.

## Who wrote it

[Saanora Code](https://saanora.com/product/code), our coding agent, wrote the heart and the page in four rounds. On GitHub its work is credited to [@SaanoraLabs](https://github.com/SaanoraLabs). It did not write the requests, the language notes in [`AGENTS.md`](AGENTS.md), the build scripts here, this README, or one line of spacing in the CSS. The requests are in [`PROMPTS.md`](PROMPTS.md), word for word.

What went wrong on the way:

- The first heart was small and flat, with a hole in the middle.
- The second one looked good but took 77 ms to draw a frame. Two blood vessels ran straight across the front, so they went.
- The third was much faster, but it left a smear along the top, because cells moved outside the area being cleared.

It still isn't perfect. On a big screen it runs at about 45 to 60 frames a second, depending on the computer. If you see something that isn't good Blood, please open an issue.

## How it works

1. `make_sprites` draws every cell picture once: 4 sizes, 12 shades, 8 tilts.
2. `seed_cells` fills the heart shape and works out the light and the drawing order once.
3. `tick` moves the cells: two squeezes a beat, a little drift, and a burst where you click.
4. `draw` copies the pictures into the pixel buffer, row by row.

## Run it

`heart.wasm` is included, so any local web server will do:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Build it

You need Blood 0.0.30, and a clang with `wasm-ld`. This was built on Windows with the ones in Android's NDK.

```sh
./build.sh      # macOS and Linux, not tested yet
.\build.cmd     # Windows
```

If clang and `wasm-ld` aren't on your PATH, set `BLOOD_CC` and `BLOOD_WASM_LD` first.

Blood is early pre-alpha, so a newer release may need small changes.

## Licence

The code is [MIT](LICENSE). The fonts, Inter and Bricolage Grotesque, are under the SIL Open Font License (in `fonts/`). The Saanora name and logo aren't part of the licence.

Blood is made by [Anomaly](https://blood-lang.org), which has nothing to do with this project.
