# Sound design and mix

The bundled library (`sfx/`, described in `sfx/catalog.json` with each file's loudness, peak offset and intended use) covers a full UI promo. Clients notice missing sounds more than wrong ones: a text animation with no sound feels unfinished.

## Placement recipe
| visual event | sound | timing | target LUFS |
|---|---|---|---|
| scene cut / camera pan | `whoosh.mp3` | start 0.5 s **before** the cut (its peak is 0.5 s in) | -26…-29 |
| every headline or caption reveal | whoosh trimmed `trim 0.5, trim_start 0.25` (a "swish") | text start − 0.12 s | -30…-33 |
| card, chip, tag or toast pops in | `ui-pop.mp3` | on the frame it appears | -27…-30 (chips in a row: step −0.4 dB each) |
| heavy landing (app icon, end-card lockup, key tag) | `long-pop.wav` | landing frame | -24…-27 |
| click / toggle / send | `click.mp3` | the click frame | -25…-28 |
| notification / order / DM | `message-pop.mp3` | slide-in start | -24…-27 |
| **any rolling number or scramble** | `count-loop.mp3` with `trim` = count duration, `fade_out` = 25–40 % of it | counter t0 | -27…-29 |
| small data event (spark draws, box highlight) | `data-blip.wav` | event | -28…-30 |
| error / loss / number turns red | `ui-beep.wav` | the beat | -28…-31 |
| typing | `ui-typing.mp3` trimmed to the typing time | typing start | -31 |
| invoice / panel / sheet slides up | `ui-sound.mp3` | slide start | -27…-28 |
| menu / dropdown | `ui-menu-open.mp3` | open | -28 |
| build-up into the reveal | `riser.mp3` | reveal − 2.3 s | -26…-28 |
| product / logo reveal | `magic.mp3` | the reveal frame | -21…-23 |
| payoff (profit lands, chart tops out, "done") | `clear-combo.mp3` | the payoff frame | -24…-26 |

Use one sound per event; don't stack three pops on one card. On busy beats, drop the least important sound rather than lowering everything.

## Levels
- **VO** is normalised to -16 LUFS by the mixer, and the final mix lands around -16 LUFS integrated. Never push the VO up to beat the music; lower the bed instead.
- **Music bed:** about -20 dB under speech (`music_env_db`). Clients consistently ask for the music a bit lower, so start at -21 to -23 dB and lift to -15/-16 dB only:
  - during pre-reveal gaps
  - on the reveal (≈0.6 s)
  - over the last ~2 s
  
  Fade to -40 dB over the final second.
- Vary SFX loudness by importance: the reveal and CTA are loud, captions are quiet. Identical levels everywhere sound mechanical.

## mix.json event fields
```json
{"sfx":"count-loop.mp3","t":21.1,"target":-28,"trim":1.35,"fade_out":0.5}
{"sfx":"whoosh.mp3","t":20.08,"target":-32,"trim":0.5,"trim_start":0.25}
```
`t` is the start time in seconds, `target` the loudness in LUFS, `trim` the length to keep, `trim_start` the offset into the file, and `fade_out` the tail fade in seconds.

## Adding sounds
Drop a file into `sfx/`, measure it, and add a catalog entry:
```bash
ffmpeg -hide_banner -i sfx/new.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
```
Also note where its audible peak is (the `peak` field), so it can be placed before the visual hit. Sounds the user supplies (for example an Epidemic Sound counter loop) go in the same way. Respect their licence; the library is for the user's own projects.
