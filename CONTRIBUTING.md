# Contributing to the portfolio

Start a short-lived branch from the latest main. Use lowercase names like `feat/article-index`, `fix/mobile-nav` or `ci/check-pr-title`. Every remote branch is public. Keep unpublished work local.

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) for commits and pull request titles. Write a short imperative summary with an optional scope, for example `fix(nav): align the mobile menu`. Use feat, fix, docs, ci, test, build, refactor, perf, style or chore. Describe a breaking change in the body and mark it with an exclamation point before the colon.

Run the checks in the README. Include the visible impact and the checks you ran in your pull request. Inspect both desktop and mobile previews. Review all public text, third-party notices and links. After approval, squash merge using the PR title and verify the deployment. Revert the squash commit through a pull request if the release fails.

## Before merging

Run `npm ci`, then check a proposed title with `echo "fix(nav): align the mobile menu" | npm run lint:title`. The pull request check runs again when you edit the title. Review the final squash subject before merging.

Every pull request runs browser and formatting checks. The production workflow skips deployment for changes limited to the documentation, test and tooling paths listed in `scripts/pages-change.mjs`. Manual dispatch from production main always requests a deployment. The staging repository cannot publish through this workflow.
