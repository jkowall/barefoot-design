# Changelog

All notable changes to the shared Barefoot design package are recorded here, written for the apps that install it. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html). Until 1.0, a minor version can need a change in an app, and its entry says so.

## [Unreleased]

### Added

- `AvatarButton`, a round button with a person's initials that opens their menu, with `Avatar` for the disc alone and `initialsOf` for the letters.
- `href` on a `Menu` item, which makes its row a real link. With `external` it opens in a new tab.
- `--bf-page-max`, which an app with a centered page sets to its width, so that the modal `Menu` opens at the page's edge. `--bf-menu-top` sets how far down it opens.

### Fixed

- A `Menu` without items leaves no gap and no second line. `items` can now be left out.

## [0.1.0] - 2026-12-22

### Added

- Colors for the Dark and Sunlight themes, with type, spacing and sizes, taken from Barefoot Choptima.
- An accent for each app: gold for Choptima, pale water blue for Blender, sand for Planner.
- A blue for planned stops, for fills and marks only.
- React components for buttons, fields, warnings, dialogs, navigation, the menu and the app switcher.
- A gallery that shows every component in every theme and accent.

[Unreleased]: https://github.com/jkowall/barefoot-design/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/jkowall/barefoot-design/releases/tag/v0.1.0
