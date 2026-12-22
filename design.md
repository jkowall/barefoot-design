# Design rules

What the shared look is and how to use it. The rules bind the three apps as well as this package. The values are in `src/styles/tokens.css` and `src/styles/accents.css`.

## The accent

| App | Accent |
| --- | --- |
| Choptima | Gold, from its badge |
| Blender | Pale water blue, from the water in its badge |
| Planner | Sand, from the rope and cave stone in its badge |

Use the accent for the main action, the active step and a running timer, and for nothing else.

A new accent must be at least 10 OKLab units (x100) from green, violet, red and the other two accents in simulations of three kinds of color blindness, and as text in Sunlight from the three state colors. `tests/colors.test.ts` checks it. Gold is older than that rule and a little under it (9.5 from green in Dark, and lower as Sunlight text). It stays because every state also has a picture and a word.

## What the colors mean

| Color | Means | Always with |
| --- | --- | --- |
| Red, `bf-danger` | It failed, it is out of range, or it can't be done | The octagon |
| Violet, `bf-caution` | Usable, but look first | The triangle, a dashed edge |
| Green, `bf-safe` | A person confirmed it | The check |
| Accent | Do this next, or this is where you are | A solid fill or a bar |
| Neutral | Everything else, notes included | |

- Never use color alone. Each state has its own picture and a word.
- A result an app works out is never green, however good it is. Show the margin in neutral instead: "49.2 ft³ above". Only the diver's own check is green.
- No button is red. Planner's red delete buttons become a neutral outline with a bin.
- Amber and yellow are not warnings here: they sit too close to gold. Blender's yellow and Planner's amber become violet.
- Tell gases apart by name, shade and pattern. No gas has a color, because green already means confirmed.
- A planned stop is blue (`bf-planned`), never amber, a state color or the accent. Fills and marks only, never text, and always with a label. It stands on `bf-bg`, `bf-surface-1` and `bf-surface-2`: on surface 3 and the stage it is too dim. In one chart, don't pair it with `bf-series-4` in Dark or `bf-series-1` in Sunlight, which are the closest to it. A ceiling is not a planned stop: draw it in `bf-text` with a label.
- Never say "safe", "good" or "pass". Say what was measured or worked out, and the limit.

## Dark and Sunlight

Dark is the default: near-black `bf-bg`, cream `bf-text`, no large white or cream areas. Sunlight is a white, high-contrast theme for a bright deck (`data-theme="light-hc"`). Every screen has both. Text keeps 4.5:1 and control edges 3:1 on `bf-bg` and surfaces 1 to 3 in each.

## Type

Jost for headings, IBM Plex Sans for everything read or typed, numbers included. Numbers line up because their digits are all one width (`font-variant-numeric: tabular-nums`), so Planner's separate number typeface goes. Nothing is under 12 px. No labels in capitals. The fonts ship with each app and load from nowhere else.

## Space, size and shape

- Steps of 4 px, `bf-space-1` to `bf-space-16`.
- Buttons and fields are 48 px tall, the main action 60 px, and nothing pressable is under 44 px. With a mouse, from 900 px, 48 becomes 44.
- Corners: `bf-radius-lg` on controls, `bf-radius-pill` on badges.
- Flat. No shadows and no glows. The one gradient is the soft light behind a picture of equipment (`bf-stage-light`).
- Focus is a 3 px ring in `bf-text`, never in the accent.

## The top of a screen

The title stands on the stage (`bf-stage`), and the app's main picture can stand there with it. In Choptima that picture is an illustration and never shows a state. Blender's tank and Planner's depth profile are results, so they must carry their numbers in words too and be replaced, never left showing, when an input changes.

## Words

- Short, plain sentences. Say what happened, then what to do.
- Give the number and the limit: "Oxygen pressure is 1.72 at 60 m, above your limit of 1.6."
- Buttons start with a verb. Sentence case everywhere.
- What the diver typed is shown exactly as typed.

## Icons

One set: outlines on a 24 px grid with a 1.75 px line, in the color of the text beside them (every name ending in `Icon`). Always beside a word, except close, add and settings. No emoji. An icon that only one app needs, such as mixing or a cave, stays in that app, drawn in the shared `Icon` frame.

## Still open

- The red and violet rules for calculations are proposals.
- Planner's depth profile stays its own chart. Which shared chart colors it takes is not settled.
- Wide tables on a phone: the proposal is that the column holding a warning comes first, so it is never scrolled out of view.
- Asked for by Planner and not built: a "more actions" menu, a bar that stays in view with the plan's summary and one action, and result tiles two across on a phone.
- Left in Choptima, because only it uses them: step cards, timers, charts, the reason dialog and the rig pictures.
