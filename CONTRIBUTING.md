# Contributing to al-folio

Thank you for considering contributing to al-folio!

## Pull Requests

We welcome your pull requests (PRs).
For minor fixes (e.g., documentation improvements), feel free to submit a PR directly.
If you would like to implement a new feature or a bug, please make sure you (or someone else) has opened an appropriate issue first; in your PR, please mention the issue it addresses.

## Formatting

Run `npm ci` with Node.js 24 and then `npm run format:check` to run the same Prettier check as GitHub Actions.
To format one file, run `npx prettier --write path/to/file`. Use `npm run format` to format the whole site.

To check staged files before each commit, run `ln -s ../../bin/check-staged-format.mjs .git/hooks/pre-commit` from the repository root in a standard clone with no existing pre-commit hook.
The check reads staged content and leaves your edits untouched. If Prettier is missing or damaged, reinstall it with `npm ci`.

## Issues

We use GitHub issues to track bugs and feature requests.
Before submitting an issue, please make sure:

1. You have read [the FAQ section](FAQ.md) of the README and your question is NOT addressed there.
2. You have done your best to ensure that your issue is NOT a duplicate of one of [the previous issues](https://github.com/alshedivat/al-folio/issues).
3. Your issue is either a bug (unexpected/undesirable behavior) or a feature request.
   If it is just a question, please ask it in the [Discussions](https://github.com/alshedivat/al-folio/discussions) forum.

When submitting an issue, please make sure to use the appropriate template.

## License

By contributing to al-folio, you agree that your contributions will be licensed
under the LICENSE file in the root directory of the source tree.
