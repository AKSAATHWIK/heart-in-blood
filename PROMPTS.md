# What we asked for

The four requests Saanora Code got, word for word.

## Round 1

```text
Build a one-page website: a beating heart made of thousands of blood cells, written in the new language Blood. Read AGENTS.md first, it has the syntax and a working example. Files: heart.blood (the heart: all the movement and every pixel), index.html, styles.css, app.js (small: loads heart.wasm, copies the pixels to a full-screen canvas, clicks, words). fonts/ and logo.svg exist. No libraries.

heart.blood: about 9000 cells. Each has a home inside a big classic heart shape (two round lobes, a point at the bottom, well filled, clear outline) and is pulled to it by a soft spring. The whole heart beats like a real one: a strong squeeze and then a smaller one ("lub-dub"), then rest, driven by a phase the page passes in. On each beat cells are pushed outward in a wave from the centre and slide back, and all the time they drift and swirl a little, so it looks like liquid, not dots on a grid. About 2000 more cells stream through: they come in from the top right edge of the screen through a wide curved vessel into the heart, and leave through another at the top left, faster on each beat. Cells never leave empty holes in the heart.
Draw the cells in Blood into the pixel buffer: real red blood cells, round discs with a darker dip in the middle and a small light from the top left, slightly tilted, 9 to 17 px wide, in three depths (back ones smaller and darker). Colours: bright #FF2B3D, red #D9102A, deep #7E0616. Background warm cream #FFF1E3. Smooth edges. Sort by depth once at the start. 60 fps at 1440x900; draw at most 1.3 million pixels and let CSS scale the canvas up.

Page: cream background, ink #2A0A0E, everything on one screen without scrolling at 1440x900, 390x844 and 360x640. Bricolage Grotesque (fonts/Bricolage-0-800.ttf) for big text, Inter (fonts/inter-500.ttf, inter-600.ttf) for the rest. The heart is big, in the middle on phones, a bit right of the middle on desktop.
- top left: logo.svg 26px, tinted ink, and "Saanora Code", linking to https://saanora.com/product/code
- h1: "A heart, written in Blood."
- bottom left: the pulse, very big and live: "64" and "beats a minute", and under it one line that changes with the pulse: under 75 "Resting."; to 99 "Someone said quick call."; to 129 "Production is down."; to 159 "It's Friday and you just deployed."; above "You typed it in the wrong window."
- Click or tap anywhere on the heart: the cells near the pointer burst away and flow back, and the pulse rises by 9 up to 190. It falls back to 64 by itself, about 4 a second after 1.5 s of rest. Space and Enter do the same when the heart is focused. At first a small line near the heart says "Click it."; it goes after the first click.
- bottom right: "Every pixel drawn by 9 KB of Blood." with the real size of heart.wasm, and a link "Read the code" to heart.blood.txt (a copy of heart.blood: let build.cmd make it).
prefers-reduced-motion: a slow, small beat and no bursts. When the tab is hidden, stop. For tests: window.__heart = {bpm, fps, cells}.
Accessible: the canvas is inside a real button with the label "Raise the heart rate". No emoji, no cards or boxes, no gradients on text.
Build it, open the page at 1440x900 and 390x844 to look at it, fix what looks wrong, then finish. Don't start other tasks.
```

## Round 2

```text
Read AGENTS.md, heart.blood and app.js first. The page works, but the heart looks small, flat and torn. Make it the best-looking thing on the page. Keep the words, the pulse numbers, the click and the file names.

1. Size. The canvas covers the whole screen, behind the text, no cut-off edges. Desktop (wider than 900): the heart is 78% of the screen height, centre at 64% across and 56% down. Phone: 88% of the screen width, centred between the headline and the pulse number.
2. No holes, ever. The beat scales every cell's home around the heart's centre (squeeze to 0.92, out to 1.05), with the outer cells following a moment later. Remove the push that empties the middle. Behind the moving cells keep a back layer of a third of the cells that never bursts, so a click shows deep red inside, never the cream background.
3. Depth, so it looks like a round, heavy, wet heart. Give each cell a height from its place in the heart: 0 at the edge, 1 in the middle, like a puffed-up cushion. Light comes from the top left: cells at the top left are bright #FF4A55, the middle #E3122B, towards the bottom right and the edges deep #8A0A1C to #4E0410. Draw from low height to high. Each cell drops a small soft dark shadow on the ones below it (down right), has a darker dip in the middle and a small pale light #FFB3AE at its top left. You must be able to see single cells.
4. Cells 12 to 22 px wide on desktop, 8 to 14 on phones, slightly different tilts. Make the cell pictures once at the start into a sprite buffer (for example 8 tilts by 12 shades), then only copy them, so drawing stays fast.
5. Vessels. Replace the two thin lines. Two thick tubes of flowing cells, each about a fifth of the heart's width, rise from between the lobes: one bends over to the right and leaves the screen at the top right, one goes straight up and leaves at the top. They're lit like tubes: bright in the middle, dark at both sides. The cells in them rush on each beat.
6. Click: about 300 front cells near the pointer fly out up to 250 px, some over the cream background, then flow back in about a second. Fast clicks add up.
7. Small text fixes: "beats a minute" on one line next to the number; the line under "Read the code" sits right under the words; "Every pixel drawn by 19 KB of Blood." with a whole number and on one line on desktop.
Speed: seed once; one frame (moving plus drawing) under 9 ms at 1.3 million pixels. Put that in window.__heart as ms.
Open it at 1440x900 and 390x844, look at the pictures, fix what looks wrong, then finish. Don't start other tasks.
```

## Round 3

```text
Read AGENTS.md, heart.blood, app.js and styles.css. The heart is beautiful now: keep its shape, size on desktop, light, colours, the look of the cells and the burst exactly as they are. Only fix these:

1. Remove both vessels and all streaming cells. Only the heart stays.
2. Speed. One frame takes 77 ms at 1440x900, it must be under 14 ms. Measure after each step with window.__heart.ms. Ideas, in this order: bake the soft shadow into each cell picture so a cell is drawn once, not twice; for each row of a cell picture store where the solid part starts and ends and copy that part straight without blending, blend only the edge pixels; clear only the rectangle the heart needs; work out light and sorting once in the seed, not per frame; use at most 7000 cells; put `@overflow(wrap)` on the drawing functions; keep the canvas at most 900000 pixels and let CSS scale it.
3. Phones (900 wide or less): the heart is 88% of the screen width, its centre halfway between the bottom of the headline and the top of the pulse number, never touching either, also during the beat and a burst of clicks. At 390x844 and 360x640 nothing overlaps: the pulse number with "beats a minute" under it on the left, and on the right, in the bottom corner, "Every pixel drawn by 26 KB of Blood." on two lines with "Read the code" under it.
4. "Click it." in white Inter 600, 18px, no shadow, in the middle of the heart, and it goes away after the first click.
Check 1440x900, 390x844 and 360x640 with one picture each, then finish. Don't start other tasks.
```

## Round 4

```text
Four small fixes in this project, nothing else. Read heart.blood and app.js first.
1. At 1440x900 the top of the heart leaves a smear: cells move above the rectangle that draw() clears. Make the cleared rectangle big enough in every direction for the heart at its largest beat plus 40 pixels, limited to the canvas.
2. When the heart is squeezed, the dark heart shape behind the cells shows as a hard rim. Make that shape 8% smaller and scale it with the same beat as the cells, so it never shows outside them.
3. Remove the green debug readout ("dbg") from app.js. Keep window.__heart.
4. index.html: in the description write "26 KB" instead of "9 KB". Put aria-live only on the line "Resting.", not on the number. At the top right add a link "Try it free" to https://saanora.com/code (Inter 600, 15px, white on ink #2A0A0E, 44px high, 12px round corners, 18px padding at the sides). Change the small line at the bottom right to "Written by Saanora Code. Every pixel is 26 KB of Blood." keeping the live size; on phones it may take three lines.
Build, look once at 1440x900 and once at 390x844, then finish.
```
