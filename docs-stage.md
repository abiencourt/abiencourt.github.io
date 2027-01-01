# Staging deployment

The long-lived `staging` branch is the protected integration and review target. Start feature branches from staging, then submit pull requests to staging and pass CI. Merging a reviewed PR into staging builds and deploys a static ZIP; production remains on `main`. Once the complete staging revision is approved for release, open a pull request from `staging` to `main` and use a merge commit (not squash or rebase). The production source gate checks that the source is staging in this repository. Do not promote until all staged content is suitable for production.

The workflow initially deploys a harmless placeholder. To preview the portfolio, review a change to `.github/staging-preview.json` setting `mode` to `site`. For an integrated companion demo, set `demo_commit` to its reviewed full commit SHA. The build records both revisions, rewrites companion demo links and preview images to the staging origin, and preserves canonical URLs. A null demo revision leaves external demo links untouched.

PR validation has no AWS permissions. The deployment job uses GitHub OIDC for short-lived credentials and the single staging branch. Configure the staging identifiers in repository Actions settings; never put AWS keys, the review password, state files, or unpublished private content into this public repository. Hosted access control does not protect public GitHub branches or build artifacts.

After a deploy, verify HTTPS, unauthenticated HTTP 401, authenticated HTTP 200, noindex headers, mobile layout and demo fallback where applicable. Review production changes separately.
