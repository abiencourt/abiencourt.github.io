# Contributing to the portfolio

Start a short-lived branch from the latest `staging`. Use lowercase names like `feat/article-index`, `fix/mobile-nav` or `ci/check-pr-title`. Every remote branch is public. Keep genuinely private unpublished work local. Both `staging` and `main` require pull requests and passing CI; do not push directly, force push or delete either.

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) for commits and pull request titles. Write a short imperative summary with an optional scope, for example `fix(nav): align the mobile menu`. Use feat, fix, docs, ci, test, build, refactor, perf, style or chore. Describe a breaking change in the body and mark it with an exclamation point before the colon.

Run the checks in the README. Include the visible impact and the checks you ran in your pull request. Inspect both desktop and mobile previews. Review all public text, third-party notices and links. After approval, squash merge feature PRs into `staging` using the PR title and verify the preview deployment. Promote only approved staging revisions to `main` via a PR from this repository's `staging` branch, using a merge commit. Verify production independently. To roll back, submit a revert through staging and promote it; never rewrite protected branch history.

## Before merging

Run `npm ci`, then check a proposed title with `echo "fix(nav): align the mobile menu" | npm run lint:title`. The pull request check runs again when you edit the title. Review the final squash subject before merging.

Production PRs run browser, formatting, conventional-title and production-source checks. Staging PRs run staging build validation without AWS credentials. The production workflow skips deployment for changes limited to the documentation, test and tooling paths listed in `scripts/pages-change.mjs`. Manual dispatch from production main always requests a deployment. The staging branch cannot publish through this workflow.
