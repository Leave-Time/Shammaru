# Contributing

## Commit messages

This repository follows [Conventional Commits 1.0.0](https://www.conventionalcommits.org/zh-hans/v1.0.0/).

The first line of every commit must use:

```text
type(scope): short description
```

`scope` is optional. The allowed types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, and `revert`. Use `!` before the colon for a breaking change and include a `BREAKING CHANGE:` footer.

Install the repository hook once after cloning:

```bash
git config core.hooksPath .githooks
```

The tracked `commit-msg` hook rejects messages that do not follow the format. The hook validates the commit title only; the body and footers remain available for rationale, testing notes, issue references, and breaking-change details.
