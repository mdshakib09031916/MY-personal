# Design rules: what makes it look studio-made

These rules came from real client feedback on shipped promos. Each one is something a client noticed and rejected.

## Stage and theme
- **The stage follows the product.** A light UI (most SaaS) goes on a light, warm stage, for example `#F7F4F0` with soft brand-tinted glows. A dark stage around a white UI looks like a different product, and clients reject it ("this software doesn't go with dark").
- **Keep the background alive but quiet:**
  - a faint dot or grid field that drifts slowly (≤ 200 px per minute)
  - 2–3 large blurred brand-colour blobs that move to new positions between scenes, so cuts feel continuous
- **Use the brand colour** for highlight words, buttons, the reveal and the CTA. Use green, amber and red only for meaning: profit, warning, loss.

## Layout
- **Use a 140 px safe margin** on the left and right, and keep important content inside y 70–1010.
- **Pick a layout system per video** and keep it consistent within that video:
  - **Editorial split:** big left-aligned headline in the left column (x 140, width ≤ 820); UI card or screen in the right column (x ≥ 900). Strong, modern, and good for hooks, pain points and the payoff.
  - **Centred stack:** icon, wordmark, then subline, centred. Best kept for the reveal and the end card.
  - **Title zone + screen:** caption centred at the top (y ≈ 74, 60–66 px). The screen sits below with its top at about y 220 and bleeds off the bottom into a soft fade. Use it for product walkthroughs.
  - **Full-bleed chart:** headline top-left, chart across the full width.
- **Text never sits on top of UI**; this was the most common complaint. If a camera push brings UI under the caption zone, a background-coloured top gradient (≈ 260–300 px) keeps the caption readable.
- **Floating callout cards** (zoomed stats, profit cards, toasts) must stay inside the frame at every camera position. Check the extreme camera keys.
- **Check text fit** at the real font size. A one-line headline that runs under a card is a layout bug; give it a width so it wraps.

## Variety: never repeat yourself
Within one video, rotate the text styles (`focus`, `mask`, `flip`, `slide`, `drop`, `punch`, `wipe`). A sensible mapping:
- hook question: `mask` or `flip`
- punchline word: `punch`
- pain lines: `focus` or `slide`
- the "doesn't scale" line: `drop`
- subline: `wipe`
- captions: alternate between them

Across videos for the same client, change at least:
- the layout system
- the reveal concept
- the transition grammar (horizontal pan, vertical feed, 3D camera, zoom-through, masks)
- the pain-scene format
- the CTA layout

Reveal concepts to choose from (don't use the same one twice for one client):
1. **App-tile drop:** a white rounded tile springs down, the logo strokes draw inside it, and feature chips orbit on a tilted ellipse. Then the wordmark letters flip up and the native-language name sits in a brand pill.
2. **Glow flood:** a radial brand glow expands from the centre, the icon scales in with `back`, the wordmark slides in from the right, and echo strokes of the logo shape sweep past.
3. **Assemble:** pain-scene cards fly in, collapse into the logo, and the logo then expands into the dashboard.
4. **Screen-to-logo:** the camera pulls back from a UI detail until the whole screen becomes the logo tile.
5. **Type-first:** the brand name types into a search bar or command palette, Enter is pressed, and the product UI unfolds.

Pain-scene formats:
- vertical card feed (current card at full opacity, neighbours ghosted at about 0.1)
- horizontal track (space cards far enough apart that neighbours never peek in)
- real screenshot with red highlight boxes and a tag
- notification storm
- a single big number that scrambles and turns red

## Motion quality
- **Easing:** `expo` for entrances, `in` for exits, `io` for camera moves, `spring` and `back` for small UI pops. `lin` only for slow drifts.
- **Every scene needs an exit** (blur, scale or move over 0.3–0.4 s) that overlaps the next scene's entrance by 0.1–0.3 s. Hard cuts with nothing moving read as "not smooth".
- **Nothing sits still for more than ~1.5 s.** Use slow drifts: a camera push of 2–4 %, ry rotating a few degrees, a chart still drawing.
- **One track per element and property.** Two `A(el,'s',…)` calls on the same element silently override each other; merge the keyframes into one list, in time order.
- **No jitter.** Text transforms are rounded to whole pixels by the engine. Don't put slow scale changes on text (sub-pixel resampling shimmers); scale the container or the camera instead.
- **3D:** keep rx and ry modest (≤ 30° on entrance, ≤ 8° at rest) with perspective at 1600 px. A big flip reads as cheap.

## No AI tells
- Don't add small dot or bullet labels, breadcrumb tags ("• Orders", "• Step 2"), or explanatory annotations floating next to UI. The VO and the caption carry the meaning.
- Don't use emoji in on-screen typography (they're fine in a social caption).
- Don't use fake-looking data. Use plausible numbers in local formats (৳1,96,300 South-Asian grouping via `fmtIN`, $12,480 via `toLocaleString`) and keep them consistent across scenes: the profit shown in the money screen should equal the payoff number.
- Don't use serif fallback. Every font stack needs a font that covers each script used in the line (for example `"Hind","Jakarta"`).
- Use real brand logos (WordPress, WooCommerce, Shopify…) only as supporting badges, accurate to the official mark.

## Localisation
- Use real typography for each language: Bangla in Hind Siliguri, and so on. When a UI language toggle is part of the story, build that UI panel as HTML with both languages and crossfade line by line, rather than swapping a screenshot.
- Keep brand and product names in their official Latin form where the UI uses them. Spoken-only words can be in the local script.
