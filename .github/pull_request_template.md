## What and why

<!-- What changes, and the reason. Link the issue it implements. -->

## Checks run

- [ ] `npm run check`
- [ ] `npm run test:ui`
- [ ] `design.md` and `README.md` updated, or not affected
- [ ] `CHANGELOG.md` updated under `Unreleased`, or nothing an app would notice

## Design rules (AGENTS.md)

- [ ] No color changed its meaning; or the owner has agreed to it
- [ ] A new or changed color passes the contrast and color blindness tests, with no limit lowered
- [ ] Every state still has its own picture and word, never color alone
- [ ] Components read tokens only, never a raw color
- [ ] Screenshots in Dark and Sunlight for the owner, if anything looks different
- [ ] A change that an app must act on is named as such in the changelog
