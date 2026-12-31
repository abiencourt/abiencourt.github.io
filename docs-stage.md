# Staging deployment

The long-lived staging branch is a review target only. Open a pull request against staging to validate a proposed preview. Merging a reviewed PR into staging builds and deploys a static ZIP; production remains on main. Never merge staging wholesale into main.

The workflow initially deploys a harmless placeholder. To preview the portfolio, review a change to `.github/staging-preview.json` setting `mode` to `site`. For an integrated companion demo, set `demo_commit` to its reviewed full commit SHA. The build records both revisions, rewrites companion demo links to the staging origin, and preserves canonical URLs. A null demo revision leaves external demo links untouched.

PR validation has no AWS permissions. The deployment job uses GitHub OIDC for short-lived credentials and the single staging branch. Configure the staging identifiers in repository Actions settings; never put AWS keys, the review password, state files, or unpublished private content into this public repository. Hosted access control does not protect public GitHub branches or build artifacts.

After a deploy, verify HTTPS, unauthenticated HTTP 401, authenticated HTTP 200, noindex headers, mobile layout and demo fallback where applicable. Review production changes separately.
