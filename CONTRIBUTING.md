# Contributing to Good_APIs

We welcome all contributions! Please take a moment to review this guide to make the contribution process clear and standardized.

## Code of Conduct

All participants must adhere to our Code of Conduct. Be respectful, constructive, and welcoming. Any inappropriate behavior will not be tolerated.

## How to Contribute

1. **Fork the repository** and clone your fork.
2. **Create a new branch** with a descriptive name.
3. **Implement your changes** in that branch.
4. **Add or update tests** to cover your changes. All features must be tested.
5. **Update documentation** (README, relevant example folder, or shared docs).
6. **Commit** using clear, conventional messages (see below).
7. **Push** to your fork and open a **Pull Request** (PR) against the main repository.
8. Wait for PR review and feedback. Respond to review comments as needed.

## Contribution Types

- New API example (new language/paradigm/architecture)
- Improvements to existing example (refactoring, best practices, performance, etc.)
- Documentation update or improvement
- Bugfix or security enhancement

## Branch Naming Convention

Use the following pattern:

```
<type>/<brief-description>
```

Examples:

- `feat/nodejs-rest-clean-arch`
- `fix/python-graphql-bug`
- `docs/perf-guidelines`

## Commit Style Guide (Conventional Commits)

- `feat:` for features
- `fix:` for bug fixes
- `docs:` for documentation only changes
- `refactor:` for code refactoring
- `style:` for code style (formatting, linting)
- `test:` for test-related changes
- `chore:` for build tools/non-source changes

_Examples:_

- `feat: add JWT authentication to Node.js REST`
- `docs: update GraphQL example README`

## Coding Standards

- Follow each language's primary style guide (e.g. Prettier for JS/TS, Black for Python, gofmt for Go)
- Write idiomatic, readable code; comment non-trivial logic
- Strictly adhere to the architecture pattern of the example
- Prefer dependency injection and clear separation of concerns
- Target >80% test coverage (unit + integration)

## Documentation

Each new example must include:

- `README.md` explaining setup, structure, and key decisions
- Metadata file (`example.yaml` or similar) describing features and stack
- Practical usage notes and gotchas

## Pull Request Process

1. Ensure your branch is **rebased** on `main`.
2. Complete checklist in PR template.
3. Ensure all checks pass (CI/CD, lint, tests).
4. Provide context in your PR description (what, why, how tested).
5. Tag reviewers if needed.

## Reporting Issues

- Provide environment info, error logs, and steps to reproduce
- Suggest solutions or explain why it is a blocker

## Helping with Reviews

Please review open PRs for your stack/language!

## Community

Join the discussion board or open issues for collaboration ideas, questions, and improvements.

---

**Thank you for making APIs better with Good_APIs!**
