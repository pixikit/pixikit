# AGENTS.md

This repository is generated. Every file in it is written by `scripts/build-free.mjs` in PixiKit's private source repository, and the next release replaces it whole. Do not edit files here: make the change in the source repository instead.

## Layout

- `registry/<kind>/<name>/`: one folder per item. The source file(s) as they install into a project, `meta.ts` (name, description, kind, category, access, dependencies, the files and where they install, and the props with type, default, description and customize control) and `demo.tsx` (the sample content of its preview, for components, effects and blocks).
- `registry/blocks/<category>/<id>/` and `registry/app-ui/<category>/<name>/`: blocks sit one level deeper, under their category. A marketing block's category folder has a `category.ts`.
- `registry/types.ts`: the shape of every `meta.ts`.
- Each kind folder's `README.md` says what goes in it and where it installs.

## Installing

Items are installed with the shadcn CLI from `https://pixikit.com/r/<name>.json`, not from this repository. Imports in the source use the paths a shadcn project has (`@/components/...`, `@/lib/...`).

## Rules for the items

- No UI component library: no Radix, no shadcn/ui components as dependencies. PixiKit writes its own primitives.
- Styling is Tailwind; icons are PixiKit's own set.
- No new npm dependency without the maintainers agreeing first.
