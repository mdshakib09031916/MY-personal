# Engine API (src/engine.js)

`render(t)` is a pure function of time: it resets every animated element to defaults, applies keyframe tracks, then runs per-frame callbacks. Never use `Date.now()`, CSS transitions/animations, or `requestAnimationFrame` in a scene; the renderer jumps to arbitrary times.

## Tracks
```js
A(el, prop, [[t0,v0],[t1,v1,'expo'],[t2,v2,'in']], defaultEase='out')
```
- `el` is an id string or an element. Its first value holds before `t0`, and its last value holds after the final key.
- props: `x y` (px), `s sx sy` (scale), `r rx ry` (deg), `o` (opacity), `b` (blur px), `gs` (grayscale 0–1), `cl cr ct cb` (clip inset % on each side: `cr` 100→0 wipes in from the left; `cb` 100→0 reveals from the top).
- eases: `lin out expo io in back spring`.
- Elements with `o ≤ 0.001` are set to `visibility:hidden`, so off-screen scenes cost nothing.
- A second `A()` on the same element and prop **replaces** the first. Merge keyframes into one list instead.

```js
F(t => { ... })   // per-frame callback: counters, SVG paths, text content, procedural motion (orbits)
prog(t,a,b,'io')  // 0..1 progress with easing; clamp(x), lerp(a,b,p)
```

## Structure helpers
| helper | what it does |
|---|---|
| `scene(id,t0,t1)` | hard visibility window for a `.sc` scene. Do the real transitions with `A(id,'b'|'s'|'x',…)` near the edges |
| `fadeUp(id,t0,{d,dy,out,od,blur})` | simple element entrance and optional exit |
| `pop(id,t0,{d,from,out})` | scale-in with `back` easing |
| `iconIn(el,t0,{rot,d})` | spring scale plus rotation for icons |
| `ring(el,t0,amp,n,d)` | bell-ring wobble |
| `shake(id,t0,amp)` | short horizontal shake for error or "loss" beats |

## Kinetic type
```js
txt(id, t0, style, {st:.07, d:.7, out:null, od:.32})
```
Splits the element into words, each wrapped as `span.w > span.wi`, and animates each word. Styles:
- `focus`: blur and over-scale pull into focus
- `mask`: words rise out of an invisible line mask
- `flip`: words flip up around their baseline (3D rx)
- `slide`: words slide in from the left with a small blur
- `drop`: words fall in with a spring and a small rotation
- `punch`: words slam in from 2.2× scale with `back` easing
- `wipe`: the whole element is revealed left to right by a clip (good for sublines)

`out` sets when the text leaves (fade, lift and blur). Word stagger `st` is 0.05–0.12 s. Start the text 0.05–0.1 s after its VO phrase starts.

Wrap highlight words in `<span class="hl">` inside the text; `words()` keeps inline spans intact.

## UI helpers
- `counter(id,from,to,t0,t1,fmt)` rolls a number with ease-out. Formatters:
  - `fmtIN(n)` for South-Asian grouping (1,96,300)
  - `v=>v.toLocaleString('en-US')`
  - a custom formatter such as `v=>'৳'+fmtIN(v)`
- `typer(spanId,text,t0,t1,caretId,{phId})` types grapheme by grapheme, so Bangla and Hindi conjuncts never break. It hides the placeholder and blinks the caret.
- `cursor('cur',[[t,x,y],[t,x,y,'expo'],…])` moves the cursor (`<svg class="cur a" id="cur"><use href="#cur"/></svg>`). `click('cur','rip',t)` adds a press and ripple.
- `drawPath(pathId,t0,t1,{dot,area})` draws a line chart on, with a riding dot and an area-fill reveal.
- Number scramble: in `F`, before time T set `textContent` to a seeded random value each 1/16 s. After T, show `??,???` in red and `shake` it.

## Screenshots: the crop engine
```html
<div class="browser a" id="scr" style="left:260px;top:220px;width:1400px">
  <div class="bbar"><i></i><i></i><i></i><div class="url">app.brand.com/orders</div></div>
  <div class="crop" data-src="assets/ui/orders.png" data-f="2" data-x="0" data-y="0" data-w="1500" data-h="1100" data-dw="1400"></div>
  <div class="box br a" id="hl" data-x="388" data-y="146" data-w="136" data-h="48"></div>
</div>
```
- `data-f` is the image's pixel ratio: a 2× screenshot means design pixel = image px / 2.
- x/y/w/h select a region in design pixels; `dw` is the displayed width.
- Overlays inside the same `.browser` or `.frame` (`.box`, `.mk`, `.ov`) use the same design-pixel coordinates and are positioned automatically, so highlight boxes stay pixel-accurate.
- `.zoom.crop` is a free-floating magnified callout of a region.

## Product world: one continuous 3D camera
Instead of slides, lay screens out on a big canvas and fly a camera over them:
```html
<div class="sc" id="W">
  <div id="wcam" class="a" style="inset:0;transform-origin:960px 540px">
    <div id="world" class="a" style="left:0;top:0;width:10px;height:10px">
      <div class="slot" style="position:absolute;left:0;top:0;width:1920px;height:1080px"> …screen 1… </div>
      <div class="slot" style="position:absolute;left:2200px;top:0;width:1920px;height:1080px"> …screen 2… </div>
      <div class="slot" style="position:absolute;left:2200px;top:1300px;width:1920px;height:1080px"> …screen 3… </div>
    </div></div>
  <div class="cap" id="c1">…</div>   <!-- captions outside the camera, in the top title zone -->
</div>
```
```js
camera([[t, focusX, focusY, scale, rx, ry, rz, ease?], …])
```
`focusX` and `focusY` are the world point placed at the frame centre.
- **Framing a screen** of width W whose top is at slot y Ty, with its top at frame y 220: `focusY = Ty + (540-220)/scale`, and `focusX` = the slot's x + the screen centre.
- **Between screens**, add a key with scale ≈ 0.6 and a few degrees of rx/ry halfway, so the pan reads as a 3D fly-over.
- **Hold keys** use `lin` with a tiny scale drift (0.86→0.88) so the frame never freezes.
- **Push-ins** for details go to at most 1.05 scale. Check that floating cards stay in frame, using `screenX = 960 + (worldX - focusX)*scale`.
- Element positions inside a slot are relative to the slot, so overlays and callouts move with their screen. Give every direct child of the slot's inner wrapper `position:absolute`.

## Common bugs
- An element "doesn't move": a later `A()` on the same prop replaced it, or the id is missing (the console prints `missing <id>`).
- An absolutely positioned child of a card shows at the top-left: it's missing `position:absolute` (only direct children of `.sc` get it automatically).
- A background layer's edge becomes visible when it drifts: give drifting layers `inset:-200px` or more.
- Masked (`mask`) text shows a thin line before it starts: that's the next caption's words peeking through. The engine already hides words before their start and offsets them by 2 em; if you change line-height a lot, raise that offset.
