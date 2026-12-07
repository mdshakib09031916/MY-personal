---
name: saas-promo-motion
description: Produce polished SaaS / software / app promo videos as code-driven motion graphics (HTML+CSS scenes on a deterministic timeline, rendered frame-by-frame with Playwright, mixed with voiceover, music and a bundled SFX library, encoded with ffmpeg). Use whenever someone wants a product promo, explainer, launch video, feature teaser, Facebook/Instagram/YouTube ad, or "Apple-style" UI animation for a software product, plugin, app, dashboard or SaaS, in any language (Bangla, English, etc.), even if they only say "make an animation for my software", "promo video for our app", "animate these UI screenshots", or hand over a voiceover and screenshots. Also use for revising such a video from timestamped feedback.
---

# SaaS promo motion graphics

You are the motion designer, sound designer and editor. The result is an MP4 (1920×1080, 60 fps, H.264 + AAC) that feels hand-made by a professional studio, synced to the voiceover beat by beat, with no AI tells.

The pipeline is code, so every frame is reproducible: `src/` (HTML scenes + `timeline.js`) → `build.py` → `anim.html` → `render.js` (Playwright frames) → `mix_audio.py` (VO + music + SFX) → `encode.sh`.

## 0. Requirements
Node + `playwright` with Chromium, Python 3, ffmpeg. Fonts and SFX are bundled; nothing is downloaded at render time.

## 1. Collect inputs (ask only for what's missing)
- **Brand**: name, logo (SVG/PNG), primary colour(s), font if they have one, tagline, company/agency name for the end card.
- **Product UI**: screenshots, a UI PDF, or a live URL to screenshot. The UI shown must be the *real* UI, so copy it exactly, never invent features. If the UI is given as a PDF, rasterise pages (`pdftoppm -r 200`) into `assets/ui/` and crop them with `.crop`.
- **Voiceover** (MP3/WAV) and **music**. If there is no VO yet, write the script first (see `references/script-writing.md`) and let the user record or generate it; timing is built from the real VO, never guessed.
- **Platform and CTA**: e.g. a Facebook ad with "comment X to get the link", a website URL, or a store link. 16:9 is the default; for 9:16 or 1:1 change the stage size in `theme.css` and the viewport in `render.js` and `snap.js`.
- **Privacy**: blur or replace real customer names, phone numbers and store data in screenshots; use generic names in mock social UI.

## 2. Set up the project
```bash
python <skill>/scripts/new_project.py <project_dir> --title "Brand — Promo"
```
This copies the engine, theme, icons, a 12 s demo timeline, fonts, the SFX library and `mix.json`. Put screenshots in `assets/ui/`, VO and music in `audio/`. Set the brand tokens at the top of `src/theme.css` (`--brand`, `--brand-2`, `--brand-soft`, `--bg`, `--display`).

## 3. Lock timing to the voiceover
```bash
python <skill>/scripts/vo_segments.py audio/voiceover.mp3
```
Map every spoken segment to its script phrase in a table such as `0.00–2.54 "Every month…"`, and keep the table in your notes. Each visual beat keys off it:
- headline words start 0.05–0.1 s after the phrase starts
- scene cuts land in the gaps between phrases
- the end card appears on the brand-name line
- the video ends about 2.5 s after speech ends

Sync errors at the very start are the most noticeable, so check the first two scenes against the segment table with extra care.

## 4. Design the video, then build it
Read `references/design-rules.md` before designing; it holds the rules that separate "studio" from "AI slideshow". The ones that cost the most rework when skipped:
- **Match the product's world.** Light product UI goes on a light, warm stage. Never put a light SaaS UI on a dark stage just to look cinematic.
- **Every video needs its own design concept.** If this brand or client already has a video, change the layout system, the reveal concept, the transition style and the text-animation mix, not just the colours.
- **Nothing overlaps the UI.** Captions sit in a title zone with UI below it, or in a split layout with text in one column and UI in the other. Nothing is cut off at the frame edge unless the bleed is deliberate.
- **No AI tells.**
  - Don't add tiny dot labels like "• Orders", step tags or debug-looking annotations.
  - Don't let text shimmer or shake (the engine rounds word transforms to whole pixels; don't slow-scale text).
  - Don't reuse one text animation everywhere.

Scene structure that sells (adapt it; details are in `references/script-writing.md`): **Hook → Pain (2–3 concrete moments) → Turn ("this doesn't scale") → Reveal → Product world (one feature per VO line) → Payoff → End card → CTA.**

Write scenes in `src/index.html` (one `<div class="sc" id="...">` per scene) and their motion in `src/timeline.js`. The engine API, kinetic-type styles, the 3D camera "product world" and the crop engine are documented in `references/engine-api.md`. Read it before writing timeline code.

## 5. Check with snapshots before rendering
```bash
python <skill>/scripts/build.py <project_dir>
node <skill>/scripts/snap.js <project_dir> <out_dir> 1.2 3.0 5.5 ...
```
Snapshot every scene at its settled moment and at each transition midpoint, then look at the images. Fix overlap, cut-off cards, blank frames, missing text, serif fallback (a Latin word in a font that lacks Latin glyphs) and reused layouts. `snap.js` also prints JS errors. This loop takes seconds and saves full renders.

## 6. Sound design and mix
Read `references/sound-design.md`. In short:
- Every visible event gets a sound: cuts, every text reveal (a short swish), pops, clicks, notifications, every counting number (`count-loop.mp3`, trimmed to the count, faded out), reveal (riser → magic), and payoff (clear-combo).
- Volumes vary by importance.
- The music sits about 20 dB under the VO, lifts on the reveal and outro, and fades at the end.

Fill `mix.json` (`voiceover`, `music`, `music_env_db`, `events`), then:
```bash
python <skill>/scripts/mix_audio.py <project_dir>    # -> out/mix.wav, prints integrated LUFS (aim ≈ -16)
```

## 7. Render, encode, QA
```bash
node <skill>/scripts/render.js <project_dir> <frames_dir> 60 <END> 4      # run in background; ~1-3 min per 10 s
bash <skill>/scripts/encode.sh <frames_dir> <project_dir>/out/mix.wav <project_dir>/out/<Name>.mp4 60
bash <skill>/scripts/sheet.sh <project_dir>/out/<Name>.mp4 <sheet.png> 1.5
```
Look at the contact sheet. Anything blank, overlapping or off-brand gets fixed and re-rendered. Deliver the MP4 with a short summary of what's in it. Invite timestamped feedback ("at 0:12 …") because that is how revisions get precise.

## 8. Revisions
Users give terse, emotional feedback ("not smooth", "same as before", "too dark"). Translate it into concrete causes:
- **"Not synced"**: re-check the segment table.
- **"Not smooth"**: look for jitter, overlapping tracks on one prop, hard cuts with no exit motion, or a long hold with nothing moving.
- **"Same as before"**: change the layout and concepts, not just the colours.

Fix the cause everywhere it occurs, not only at the timestamp they named. Keep each revision's snapshot sheet so before and after can be compared.

## 9. Extras people usually want next
- Social caption + hashtags: offer a casual and a professional version in the video's language, ending with the brand sign-off.
- Language variants: duplicate `src/`, swap the copy and fonts, and re-time to the new VO with `vo_segments.py`.
- Cut-downs: a 15 s version of the hook and reveal, and a 9:16 version.
