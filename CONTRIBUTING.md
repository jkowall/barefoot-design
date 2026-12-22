# Contributing

This package decides how warnings look in three apps for technical divers, so its colors follow rules that most design systems do not have. Read [AGENTS.md](AGENTS.md) and [design.md](design.md) before you change anything: the rules bind people and AI assistants alike.

## Ways to help

- **Report a bug or request a feature** with the [issue forms](https://github.com/jkowall/barefoot-design/issues/new/choose). Issues are public, so leave out personal information.
- **Report a security problem** privately, as [SECURITY.md](SECURITY.md) explains.
- **Send a pull request** for code, tests, or documentation.

A problem on one app's own screen belongs in that app's repository.

## Before you start

- Open an issue first for anything larger than a small fix, so the approach is agreed before you build it.
- What a color means, each app's accent, and how anything looks are the owner's decision. A pull request can propose such a change; only the owner can release it.

## Set up

You need Node 24 (the version is in `.node-version`) and npm.

```bash
npm install
npm run dev
```

## Make the change

- Keep it focused, without unrelated rewrites.
- Add tests in proportion to the change, in `tests/`. A new color needs a color test, and a new component needs a place in the gallery, which the browser tests read.
- Update `design.md` or `README.md` when a rule or the way to use the package changes.
- Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md) for anything an app would notice.
- Write plain text without em dashes or en dashes.

## Check it

```bash
npm run check
npm run test:ui
```

## Commits and pull requests

- Sign every commit (`git commit -S`); GitHub explains [how to set up signing](https://docs.github.com/en/authentication/managing-commit-signature-verification/signing-commits).
- The pull request template asks which checks you ran and walks through the design rules.
- The owner reviews and merges.

## Releases

1. On a branch, set the version with `npm version x.y.z --no-git-tag-version`. The first release skips this, because `package.json` already says 0.1.0. In `CHANGELOG.md`, move the `Unreleased` entries under `## [x.y.z] - YYYY-MM-DD` and leave an empty `Unreleased` section above it. The owner merges the pull request.
2. The owner tags the merge commit with a signed tag, `git tag -s vx.y.z -m "Barefoot Design x.y.z"`, and pushes it.
3. The [release workflow](.github/workflows/release.yml) checks the signature, the version and the changelog, runs `npm run check`, and makes the GitHub release.

4. With the owner's OK, publish from the tagged commit with `npm publish`. The build runs first, and the owner approves it on npm with their second factor.

The workflow does not publish to npm, and the repository holds no npm token. A version on npm can't be replaced, so a mistake is fixed in a new version.

## License

The project is licensed under the [Apache License 2.0](LICENSE). Under section 5 of that license, a contribution you submit is licensed under the same terms, unless you state otherwise.

## Conduct

Everyone in the project follows the [code of conduct](CODE_OF_CONDUCT.md).
