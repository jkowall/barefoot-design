# Barefoot design

The shared colors, type and React components of the three Barefoot apps for technical divers: Choptima (rebreather checklist), Blender (gas blending) and Planner (dive planning).

- **Shared, and kept here:** colors, type, spacing, buttons, fields, menus and warnings. Red means the same thing in all three.
- **Each app's own, and kept there:** its badge, its places in the navigation, and its main screen. Its accent color is defined here, so that it is tested against the warnings.

Version 0.1.0 is the first version, on npm as [barefoot-design](https://www.npmjs.com/package/barefoot-design). No app uses it yet.

## Using it

```bash
npm install --save-exact barefoot-design
```

The package needs React 19 and a bundler that reads CSS imports from npm packages, such as Vite.

```tsx
import "barefoot-design/styles.css";
import { Button, NumberField } from "barefoot-design";
```

Set the app and the theme on the root element:

```html
<html data-app="planner" data-theme="dark">
```

| Attribute | Values | Without it |
| --- | --- | --- |
| `data-app` | `choptima`, `blender`, `planner` | Choptima's gold |
| `data-theme` | `dark`, `light-hc` (Sunlight) | Dark |

`styles.css` includes a reset that touches every element. An app that moves over screen by screen can import the parts instead, in this order: `fonts.css`, `tokens.css`, `components.css`, and `base.css` once every screen has moved.

Each app pins an exact version. A new version reaches an app only through a pull request there, after that app's own tests.

## Working on it

Node 24.

| Command | Does |
| --- | --- |
| `npm run dev` | Opens the gallery, with every component in every theme and accent |
| `npm run check` | Lint, color tests, types and build |
| `npm run test:ui` | Accessibility, accents, menu and dialog in a browser |

- `src/styles/tokens.css`: colors for both themes, type, spacing, sizes.
- `src/styles/accents.css`: each app's own color.
- `src/components`: the components. They read tokens only, never a raw color.

The first version was taken from Choptima at `e44d368`. `NumberRow`, `SelectField`, `Checkbox`, `Slider`, and the open forms of `NavBar`, `Menu` and `AppSwitcher` are new here.

## Documents

- [design.md](design.md): what each color means, the accents, type, spacing, words and icons, and what is still open.
- [AGENTS.md](AGENTS.md): the rules for changing this repository, for people and AI assistants.
- [CONTRIBUTING.md](CONTRIBUTING.md): how to send a change, and how a release is made.
- [CHANGELOG.md](CHANGELOG.md): what changed in each version.
- [SECURITY.md](SECURITY.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

Apache-2.0. The fonts, Jost and IBM Plex Sans, are under the SIL Open Font License.
