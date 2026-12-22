# Changelog

All notable changes to the shared Barefoot design package are recorded here, written for the apps that install it. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html). Until 1.0, a minor version can need a change in an app, and its entry says so.

## [Unreleased]

## [0.2.2] - 2026-12-22

### Fixed

- On an iPhone, a dialog stays above the keyboard and below the clock while someone types in it. It scrolls inside when it is taller than the room that is left. An app that did this itself can drop its own code.

## [0.2.1] - 2026-12-22

### Fixed

- A long number in a `NumberRow` is never cut off. Its digits get smaller, and when that isn't enough, the fields of the row stand one below the other.
- A dialog or menu that fills a phone stays clear of the clock and the camera.
- A dialog longer than the screen opens at its start. Focus goes to its title when the button it would go to is out of view.

## [0.2.0] - 2026-12-22

### Added

- `AvatarButton`, a round button with a person's initials that opens their menu, with `Avatar` for the disc alone and `initialsOf` for the letters.
- `href` on a `Menu` item, which makes its row a real link. With `external` it opens in a new tab.
- `--bf-page-max`, which an app with a centered page sets to its width, so that the modal `Menu` opens at the page's edge. `--bf-menu-top` sets how far down it opens.
- `signed` on `NumberField`, for a value that can be below zero. It opens the full keyboard, because an iPhone's decimal keypad has no minus.
- `placeholder`, `onBlur`, `onFocus`, `onKeyDown` and `ref` on `NumberField`, whose `unit` can now be left out.
- `type`, `autoComplete`, `rows`, `readOnly` and `ref` on `TextField`.
- `labelHidden` and `action`, a button beside the list, on `SelectField`.
- A `Callout` without a title, for a single sentence.
- `placement="top"` on `NavBar`, the row for a wide screen. The app decides from which width it shows.
- `spokenLabel` on `NumberField`, `TextField`, `SelectField` and `Checkbox`, a fuller name for a screen reader.
- `mustAnswer` on `DialogFrame` and `ConfirmDialog`, for a notice that only its own buttons close.
- `error`, `errorTone` and `ref` on `SelectField`, a "date" `type` on `TextField`, and `partly` on `Checkbox`, with `PartlyIcon`.
- `labelShown` on a joined `SegmentedChoice`, and `headingLevel` on `Callout`.
- `NavBar` items without `href`, which are buttons, and `count` with `countLabel`.
- `ChevronDownIcon`, `ChevronUpIcon`, `TankIcon`, and `Icon`, the frame in which an app draws its own icons.

### Changed

- The boxes of a `NumberRow` have the same height, and a unit too long to stand beside its label goes under it.
- The close button of a `ConfirmDialog` is named "Close", or its `closeLabel`, and no longer the same as the cancel button. A test that finds it by the cancel label needs a change.
- A `TextField` without `onChange` looks different from one that can be typed in.

### Fixed

- A `Menu` without items leaves no gap and no second line. `items` can now be left out.
- A repeated Escape no longer closes a dialog in Chrome behind the app's back, after which it could not be opened again.
- Escape in a dialog opened from another dialog closes only the one on top.
- Closing a dialog returns focus to what opened it, also when the app removes it from the page instead of setting `open` to false, and when a menu opened it.

## [0.1.0] - 2026-12-22

### Added

- Colors for the Dark and Sunlight themes, with type, spacing and sizes, taken from Barefoot Choptima.
- An accent for each app: gold for Choptima, pale water blue for Blender, sand for Planner.
- A blue for planned stops, for fills and marks only.
- React components for buttons, fields, warnings, dialogs, navigation, the menu and the app switcher.
- A gallery that shows every component in every theme and accent.

[Unreleased]: https://github.com/jkowall/barefoot-design/compare/v0.2.2...HEAD
[0.2.2]: https://github.com/jkowall/barefoot-design/releases/tag/v0.2.2
[0.2.1]: https://github.com/jkowall/barefoot-design/releases/tag/v0.2.1
[0.2.0]: https://github.com/jkowall/barefoot-design/releases/tag/v0.2.0
[0.1.0]: https://github.com/jkowall/barefoot-design/releases/tag/v0.1.0
