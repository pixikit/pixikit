# PixiKit

The source of PixiKit's free items for [shadcn/ui](https://ui.shadcn.com) projects: components, animation effects and blocks, light and dark, each styled with Tailwind CSS or with plain CSS. See them at [pixikit.com](https://pixikit.com).

## Install

Items install with the shadcn CLI from pixikit.com, not from this repository:

```bash
npx shadcn@latest add https://pixikit.com/r/<item>.json
```

For the plain CSS version, add `-css` to the name (`https://pixikit.com/r/<item>-css.json`): the component installs at the same path, with its stylesheet beside it. In a JavaScript project the CLI writes JavaScript.

Each item brings the npm packages and other PixiKit items it needs.

## How this repository is laid out

One folder per item under `registry/<kind>/`:

- the source, as it installs into your project, styled with Tailwind
- `css/`: the same source styled with plain CSS, and its stylesheet
- `meta.ts`: what the item is, where its files install, and its props with their types, defaults and controls (the shape is `registry/types.ts`)
- `demo.tsx`: the sample content its preview renders (components, effects and blocks)

Each kind folder's README says what goes in it and where it installs.

## What is here

### Effects

| Item | What | Name |
| :-- | :-- | :-- |
| [Ripple Text](https://pixikit.com/r/ripple-text.json) | A word drawn in dots on a water surface: the pointer drops into it and the waves light the dots as they pass. | `ripple-text` |
| [Spotlight Text](https://pixikit.com/r/spotlight-text.json) | Outlined text that fills with ink under a spotlight that follows the pointer. | `spotlight-text` |
| [Sparkle Burst](https://pixikit.com/r/sparkle-burst.json) | Wraps anything clickable: a click bursts stars out of the point clicked. A hook fires the same burst from code. | `sparkle-burst` |
| [Magnetic Grid](https://pixikit.com/r/magnetic-grid.json) | A grid whose items lift, grow and light up the nearer they are to the pointer. | `magnetic-grid` |
| [Border Beam](https://pixikit.com/r/border-beam.json) | A wrapper whose border has a light running around it, for a button, a badge or a card. | `border-beam` |
| [Split Flap](https://pixikit.com/r/split-flap.json) | Airport-board letters that flip through the alphabet to spell each word of a list in turn. | `split-flap` |
| [Aurora](https://pixikit.com/r/aurora.json) | Soft, blurred colour that drifts behind any content: a hero, a pricing card or a side rail. | `aurora` |
| [Gradient Text](https://pixikit.com/r/gradient-text.json) | Text filled with a gradient that pans through it, or with a single streak of light that sweeps across. | `gradient-text` |
| [Dot Wave](https://pixikit.com/r/dot-wave.json) | A field of dots with a wave travelling through it, sized by width and height, by rows and columns, or filling its container. | `dot-wave` |
| [Dot Matrix](https://pixikit.com/r/dot-matrix.json) | Text on a board of dots in a 5x7 font, the lit ones glowing and twinkling, whose numbers count up into view. | `dot-matrix` |
| [Marching Border](https://pixikit.com/r/marching-border.json) | A wrapper with a moving dashed border and corner marks, for a drop zone or a placeholder. | `marching-border` |
| [Scanline](https://pixikit.com/r/scanline.json) | A wrapper that sweeps a glowing band of light across its children, for a terminal, a screenshot or a card. | `scanline` |

### Components

| Item | What | Name |
| :-- | :-- | :-- |
| [Rolling Number](https://pixikit.com/r/rolling-number.json) | A number that rolls like an odometer: only the digits that change move, up or down, in any language. | `rolling-number` |
| [Word Rotator](https://pixikit.com/r/word-rotator.json) | A word in a headline that swaps with a soft blur; the slot grows to fit each word and a word can carry an icon. | `word-rotator` |
| [Flip Tiles](https://pixikit.com/r/flip-tiles.json) | Tiles on a grid that turn over like a coin, every few seconds and on a click, to show an item not yet on screen. | `flip-tiles` |
| [Marquee](https://pixikit.com/r/marquee.json) | An endless strip that drifts left, right, up or down, pauses on hover, fades at the edges and can be dragged. | `marquee` |
| [Countdown](https://pixikit.com/r/countdown.json) | Days, hours, minutes and seconds to a date in tiles, each digit rolling like an odometer as it changes. | `countdown` |
| [Copy Command](https://pixikit.com/r/copy-command.json) | A command line with a copy button that springs into a check, with optional tabs for each package manager. | `copy-command` |
| [Terminal](https://pixikit.com/r/terminal.json) | A window that types a command, then prints its output line by line, once or on a loop. | `terminal` |
| [Tour Tabs](https://pixikit.com/r/tour-tabs.json) | Tabs that move on by themselves while the open tab's line fills. A click or a key press hands control to the visitor. | `tour-tabs` |
| [Band Slider](https://pixikit.com/r/band-slider.json) | A range slider whose track is split into bands, each an equal share; the active band is filled. Works with keys and right to left. | `band-slider` |
| [Time Scrubber](https://pixikit.com/r/time-scrubber.json) | A timeline you scrub with the pointer or the keys, reading the exact moment under the cursor. Good for backups, history and video. | `time-scrubber` |
| [Morphing Header](https://pixikit.com/r/morphing-header.json) | A sticky header: a full-width transparent bar at the top that becomes a floating, blurred pill once the page scrolls. | `morphing-header` |
| [Avatar Stack](https://pixikit.com/r/avatar-stack.json) | Overlapping round items that lift on hover with an instant tooltip, an optional copy action and a "+N" for the rest. | `avatar-stack` |
| [Demo Cursor](https://pixikit.com/r/demo-cursor.json) | A pretend pointer that glides between targets in a scene and presses them, with the useStory timeline hook that plays a product demo once it is on screen. | `demo-cursor` |
| [Prop Controls](https://pixikit.com/r/prop-controls.json) | A panel of hand-written controls driven by a schema: a ruler slider, colour, colour list, select, switch and text, for any demo or playground page. | `prop-controls` |

### Marketing blocks

| Item | What | Name |
| :-- | :-- | :-- |
| [Flow Diagram](https://pixikit.com/r/diagrams-flow.json) | Nodes, curved wires and packets that travel along them, built from a list of nodes and links, with a tall layout for phones. | `diagrams-flow` |
| [Incident Chart](https://pixikit.com/r/diagrams-incident-chart.json) | A line chart that draws itself, flags a spike with a marker and a label, and sends the alert to a phone-style panel in step with it. | `diagrams-incident-chart` |
| [Product Tour](https://pixikit.com/r/demos-product-tour.json) | Steps on the left play one after another, each with its own animated screen in a dark window. A click or key press ends the tour and hands it to the visitor. | `demos-product-tour` |
| [Steps Rail](https://pixikit.com/r/demos-steps-rail.json) | Numbered steps on a rail: each node pops and lights, the rail grows to the next and its card fades up, in order, once in view. Each step can hold a small drawn screen. Runs down the left on a phone. | `demos-steps-rail` |
| [Usage Calculator](https://pixikit.com/r/pricing-usage-calculator.json) | Sliders split into price bands on one side and a rolling total on the other, for any product priced by usage. | `pricing-usage-calculator` |
| [Comparison Lights](https://pixikit.com/r/comparison-lights.json) | A head-to-head header with your product highlighted, and rows of yes, partly, no and unknown lights for each side. | `comparison-lights` |
| [Card Rail](https://pixikit.com/r/features-card-rail.json) | A horizontal rail of feature cards that snaps as it scrolls, with arrow buttons and a mini screen on each card that a scanline sweeps on hover. | `features-card-rail` |

## License

MIT with the Commons Clause (see `LICENSE`). Use and change PixiKit in any number of websites and applications, your own and your clients', commercial or not. Do not sell it, or redistribute its components as a library, registry, theme, template or UI kit of your own, for a fee or free.

## Issues

Found a bug or want an item? Open an issue. This repository is generated from PixiKit's source, so accepted changes are made there and appear here with the next release.

© 2026 Porter Bridge, LLC. [pixikit.com](https://pixikit.com)
