# PixiKit

The source of PixiKit's free items for [shadcn/ui](https://ui.shadcn.com) projects: components, animation effects and blocks, styled with Tailwind CSS, light and dark. See them at [pixikit.com](https://pixikit.com).

## Install

Items install with the shadcn CLI from pixikit.com, not from this repository:

```bash
npx shadcn@latest add https://pixikit.com/r/<item>.json
```

Each item brings the npm packages and other PixiKit items it needs.

## How this repository is laid out

One folder per item under `registry/<kind>/`:

- the source, as it installs into your project
- `meta.ts`: what the item is, where its files install, and its props with their types, defaults and controls (the shape is `registry/types.ts`)
- `demo.tsx`: the sample content its preview renders (components, effects and blocks)

Each kind folder's README says what goes in it and where it installs.

## What is here

No items are published here yet.

## License

MIT with the Commons Clause (see `LICENSE`). Use and change PixiKit in any number of websites and applications, your own and your clients', commercial or not. Do not sell it, or redistribute its components as a library, registry, theme, template or UI kit of your own, for a fee or free.

## Issues

Found a bug or want an item? Open an issue. This repository is generated from PixiKit's source, so accepted changes are made there and appear here with the next release.

© 2026 Porter Bridge, LLC. [pixikit.com](https://pixikit.com)
