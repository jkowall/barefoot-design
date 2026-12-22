# Security policy

## Report a problem privately

Use GitHub's private reporting: open the repository's **Security** tab and choose **Report a vulnerability**, or go straight to [the report form](https://github.com/jkowall/barefoot-design/security/advisories/new). Do not open a public issue for a security problem.

Include what you found, how to reproduce it, the package version, and the app and browser you saw it in. The maintainer replies in the private advisory.

## What to report this way

- A component that lets text or a link run script in an app's page.
- A vulnerable dependency that the package brings into an app.
- A warning that can be hidden, or that reads as confirmed, in a theme or an accent. The apps support life-support equipment, so a fix ships before details are public.

A problem in one app belongs in that app's repository: [Choptima](https://github.com/jkowall/Barefoot-Choptima/security), [Blender](https://github.com/jkowall/Barefoot-Blender/security) or [Planner](https://github.com/jkowall/Barefoot-Planner/security).

## Supported versions

Fixes go into the latest version. Each app takes it with a pull request of its own.

## What the package does

It holds styles, fonts and React components. It makes no network request, stores nothing, and holds no key or account.
