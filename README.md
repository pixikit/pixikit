# PixiKit

Free components and 12 animation effects for [shadcn/ui](https://ui.shadcn.com), on one theme you make your own. Tailwind CSS 4, Radix, light and dark.

See every effect live at **[pixikit.com/effects](https://pixikit.com/effects)**.

## Install

In a project with shadcn/ui on Radix (`npx shadcn@latest init -b radix`), add the theme first, then any item:

```bash
npx shadcn@latest add https://pixikit.com/r/theme-makev1.json
npx shadcn@latest add https://pixikit.com/r/count-up.json
```

Each item brings the shadcn components, npm packages and other PixiKit items it needs. Or copy the files from this repository: they sit where the CLI puts them.

## What is here

### Effects

Animation that does a job, installed to `components/effects`.

| Item | What | Name |
| :-- | :-- | :-- |
| [Motion settings](https://pixikit.com/r/motion.json) | Sets how much the effects move (full, subtle or off) for a whole site or one section; the visitor’s reduced-motion setting always wins. | `motion` |
| [Count up](https://pixikit.com/r/count-up.json) | A number that counts up the first time it scrolls into view, for stats; the page holds the real value. | `count-up` |
| [Marquee](https://pixikit.com/r/marquee.json) | Any row of items drifting past in an endless strip that pauses under the pointer: logos, testimonials, integrations. | `marquee` |
| [Text reveal](https://pixikit.com/r/text-reveal.json) | A headline whose words rise into place one after another, in CSS only. | `text-reveal` |
| [Rotating words](https://pixikit.com/r/rotating-words.json) | One word in a line that changes in place, for a hero that speaks to several audiences, without shifting the layout. | `rotating-words` |
| [Animated tabs](https://pixikit.com/r/animated-tabs.json) | Tabs whose highlight slides to the chosen tab while the panel fades in; every panel stays in the page for search engines. | `animated-tabs` |
| [Border beam](https://pixikit.com/r/border-beam.json) | A light that travels around a card’s edge, for the plan to pick or the one thing to look at. | `border-beam` |
| [Shine](https://pixikit.com/r/shine.json) | A sweep of light across the main call to action, on hover or every few seconds. | `shine` |
| [Spotlight](https://pixikit.com/r/spotlight.json) | A soft light that follows the pointer across a card, so a grid of features answers the mouse. | `spotlight` |
| [Tilt](https://pixikit.com/r/tilt.json) | A card that leans toward the pointer, for a product shot or a device frame. | `tilt` |
| [Split flap](https://pixikit.com/r/split-flap.json) | Text on flip tiles that run through the alphabet and land on their letters, like a departures board: opening hours, the next free slot. | `split-flap` |
| [Odometer](https://pixikit.com/r/odometer.json) | A number whose digits roll into place on wheels the first time it comes into view. | `odometer` |
| [Aurora](https://pixikit.com/r/aurora.json) | A slow, quiet field of the brand’s colours behind a hero or a call to action. | `aurora` |

### Components

Built on shadcn/ui, installed to `components/pixikit`.

| Item | What | Name |
| :-- | :-- | :-- |
| [Confirm dialog](https://pixikit.com/r/confirm-dialog.json) | An alert dialog that asks before a destructive action, with or without its own trigger. | `confirm-dialog` |
| [Copy button](https://pixikit.com/r/copy-button.json) | A button that copies a value and shows a check once it has. | `copy-button` |
| [Sticky banner](https://pixikit.com/r/sticky-banner.json) | A strip pinned to the top of the page. Banners stack, and publish their height as --sticky-top for the layout below. | `sticky-banner` |
| [Theme provider](https://pixikit.com/r/theme-provider.json) | Applies the theme, light or dark mode and a custom brand color and radius, saved per person, with a script that runs before paint. | `theme-provider` |
| [Theme switcher](https://pixikit.com/r/theme-switcher.json) | A menu and a toggle for light, dark or system mode and for the theme. | `theme-switcher` |
| [Theme customizer](https://pixikit.com/r/theme-customizer.json) | Pick a brand color and a corner radius on top of a theme, with a contrast warning. | `theme-customizer` |
| [Theme preview](https://pixikit.com/r/theme-preview.json) | A small mock of an app in a given theme and mode, for pickers. | `theme-preview` |
| [Design showcase](https://pixikit.com/r/design-showcase.json) | The components on one page, in whatever theme surrounds them. | `design-showcase` |
| [Demo bar](https://pixikit.com/r/demo-bar.json) | A sticky banner for a public demo: switch theme and mode from the top of the page. | `demo-bar` |

### Helpers

Small modules the components share, installed to `lib/pixikit`.

| Item | What | Name |
| :-- | :-- | :-- |
| [Format](https://pixikit.com/r/format.json) | Dates, relative times, file sizes and money, formatted one way. | `format` |
| [Status colors](https://pixikit.com/r/status.json) | Brand, success and warning class names for Badge and Alert. | `status` |
| [Link](https://pixikit.com/r/link.json) | The link type blocks accept, the active entry of a navigation, and initials for an avatar. | `link` |
| [Themes](https://pixikit.com/r/themes.json) | The theme list and types, and the CSS variables a brand color and radius set. | `themes` |

### Theme and base styles

Install these first; they write the tokens into your CSS.

| Item | What | Name |
| :-- | :-- | :-- |
| [Base styles](https://pixikit.com/r/pixi-base.json) | What Tailwind needs to read a theme: utilities for the brand, success, warning and sidebar indicator colors, the display font, radius and shadows from the theme, raised dialogs, and a dark variant that light previews can turn off. | `pixi-base` |
| [MakeV1 theme](https://pixikit.com/r/theme-makev1.json) | Cool grey page, white cards, black buttons and a blue accent. Rounded and friendly. | `theme-makev1` |

## Effects that earn their place

- Every effect explains the product, builds trust or leads to the click. Nothing moves just to move.
- The words are in the page from the start, so search engines and screen readers read them.
- When a visitor asks their device for less motion, nothing moves and nothing is missing.
- `<MotionProvider level="subtle">` calms a site or a section; `animate={false}` holds one effect.

## Blocks and templates

Application blocks, marketing blocks and full page templates are in [PixiKit Pro](https://pixikit.com/pricing). [MakeV1](https://makev1.com) includes them with a full backend.

## License

MIT with the Commons Clause (see `LICENSE`). Use and change PixiKit in any number of websites and applications, your own and your clients', commercial or not. Do not sell it, or redistribute its components as a library, registry, theme, template or UI kit of your own, for a fee or free.

## Issues

Found a bug or want an effect? Open an issue. This repository is generated from PixiKit's source, so accepted changes are made there and appear here with the next release.

© 2026 Porter Bridge, LLC. Made by the PixiKit team. [pixikit.com](https://pixikit.com)
