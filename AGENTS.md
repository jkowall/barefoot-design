# AGENTS.md: Barefoot design package guide

This document defines the repository-specific rules for AI/LLM assistants working on the shared Barefoot design package. Three apps for technical divers are meant to install it: Barefoot Choptima, Barefoot Blender and Barefoot Planner. Each app has its own repository, its own AGENTS.md and its own safety rules, which win on that app's screens.

## Mandatory first step

Before planning, reviewing, or editing, read this file and `design.md` from disk rather than relying only on pasted context. Then inspect the current files and worktree state relevant to the request.

## Project overview

The package holds what the apps share: colors for two themes, type, spacing, an accent for each app, and React components for buttons, fields, warnings, dialogs, navigation and menus. An app's badge, its places in the navigation and its main screen stay in that app.

Version 0.1.0 is a first version. It is on npm, and no app uses it yet. Never describe a planned item as existing in code, comments, tests, or documentation. What is not settled is listed under "Still open" in `design.md`.

## Technology

- React 19 as a peer dependency, and strict TypeScript 6
- ES modules and plain CSS files, built by `scripts/build.mjs`
- Jost and IBM Plex Sans, bundled from Fontsource
- Vite for the gallery, Vitest for the color tests, Playwright with axe for the browser tests
- Node 24 (`.node-version`) and npm

## Repository structure

```text
src/
├── styles/       # tokens.css, accents.css, and one file per group of components
├── components/   # React components and icons
└── index.ts      # Everything the package exports
gallery/          # Every component in every theme and accent (development only)
tests/            # colors.test.ts (Vitest) and gallery.spec.ts (Playwright)
scripts/          # build.mjs, and release-notes.mjs with its test
.github/          # CI, Browser, CodeQL and Release workflows, Dependabot, issue and PR templates
design.md         # The design rules
```

## Development commands

```bash
npm install        # Install the locked dependency tree
npm run dev        # Open the gallery
npm run lint       # ESLint
npm run test       # Color and release-script tests
npm run test:ui    # Browser tests on the gallery
npm run build      # Type check, then build dist/
npm run check      # lint, test, and build
```

`prepublishOnly` runs `npm run check` before a publish. No other scripts exist. Do not document or call a script that is not in `package.json`.

## Design and safety rules

The apps support life-support equipment, and their divers learn one meaning for each color. These rules bind every change.

- Red means failed, out of range, or impossible. Violet means look first. Green means a person confirmed it, and nothing else. The accent marks the next action, the active step and a running timer. `design.md` has the full table.
- Changing what a color means, or an app's accent, is the owner's decision.
- Color never carries meaning alone. Every state also has its own picture and a word.
- No component says or implies "safe", "good" or "pass".
- Components read tokens only. A raw color belongs in `tokens.css` or `accents.css`.
- Every color is checked in both themes for contrast, and in simulations of color blindness. Never lower a limit in `tests/colors.test.ts` to make a color pass.
- Every component works in Dark and Sunlight, with a keyboard, and at 390 px wide. Nothing pressable is under 44 px.
- What a diver typed is shown exactly as typed. A field never rounds or rewrites it.
- The package makes no network request, stores nothing, and adds no inline script or style element, so that each app keeps its own Content-Security-Policy.
- Use no logo, wordmark, or product photo of an equipment maker.

## Changes that reach the apps

- An app pins an exact version and takes a new one through its own pull request, after its own tests. Do not edit an app from here.
- Removing or renaming a token, a class, a component or a prop needs a change in the apps. Say so in the changelog, and give the replacement.
- A change to how something looks reaches every app. Give the owner screenshots in Dark and Sunlight before asking for a merge.

## Verification matrix

- **Documentation only:** check links, commands and claims against the files here, search for em dashes and en dashes, and run `git diff --check`.
- **Styles, tokens or components:** `npm run check` and `npm run test:ui`.
- **Build, exports or dependencies:** the same, then install the output of `npm pack` in a small Vite app and build it.
- **Release script or changelog:** `npm run test`.

Report any gate that failed or did not run.

## Protected areas

Do not change these unless the request explicitly requires it:

- The colors, the accents, and the limits in `tests/colors.test.ts`
- The names of exported tokens, components and CSS files
- The package name and `publishConfig` in `package.json`

## Git, commit, and release policy

- Preserve unrelated worktree changes, and stage explicit intended paths.
- All commits must be signed with `git commit -S`.
- Run the applicable gate before committing.
- Do not amend, rebase, force-push, push, open a pull request, tag, or publish to npm without explicit owner authorization.
- Merging stays with the owner.
- Update `CHANGELOG.md` for anything an app would notice. Change the version only in a release, as `CONTRIBUTING.md` describes.
- Never commit or print a secret, a token or a key.

## Documentation map

- `README.md`: what the package is, and how to install and use it
- `design.md`: the design rules
- `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`: how to contribute, release, and report a problem
- `CHANGELOG.md`: what changed, for the apps
