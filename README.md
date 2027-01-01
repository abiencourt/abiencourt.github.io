# Adrien Biencourt — personal portfolio

A lightweight static portfolio covering engineering, software, cloud technology and customer success. The published site is [bncrt.com](https://bncrt.com/).

## Preview locally

No build step, framework, Ruby, or Jekyll is required. With Node.js 22+ installed:

```sh
npm run preview
```

Alternatively, with Python 3 installed:

```sh
python3 -m http.server 8000 --directory portfolio
```

Open <http://localhost:8000>. On Windows, use `py` instead of `python3`.

## Edit the site

- Content: `portfolio/index.html`
- Design: `portfolio/assets/css/portfolio.css`
- Theme and navigation: `portfolio/assets/js/portfolio.js`
- Images: `portfolio/assets/img/`

## Validate changes

Install the locked development dependencies and browser, then run the checks:

```sh
npm ci
npx playwright install chromium --only-shell
npm run format
npm run format:check
npm test
```

On Linux, use `npx playwright install --with-deps chromium --only-shell` if system browser libraries are missing. Browser tests cover three viewports (1440, 390 and 320 px), on-page links, local assets, horizontal overflow, theme persistence, an optional-avatar fallback and the custom 404 page.

## Publish and preview

Open feature pull requests against `staging`. GitHub Actions validates the proposed staging build without deploying it. A reviewed merge into `staging` deploys the password-protected preview at [staging.bncrt.com](https://staging.bncrt.com/). When the entire staged revision is ready for production, open a promotion pull request from `staging` to `main`; the production source gate, conventional title and format/browser tests must pass. Download the `portfolio-preview` or `browser-report` artifacts for review. Pull requests never publish either site. Use a merge commit for production promotions to preserve shared ancestry.

The production workflow deploys only the `portfolio/` directory from `main` in `abiencourt/abiencourt.github.io`. Set the Pages source to GitHub Actions. Other repository names run validation only. Production uses GitHub Pages permissions; AWS OIDC deployment permission is restricted to staging. See [staging deployment](docs-stage.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch names, Conventional Commits and the review checklist.

## Attribution

The original portfolio began with [al-folio](https://github.com/alshedivat/al-folio). Its MIT notice is preserved in [LICENSE](LICENSE).

## Content principles

Use only public-facing professional information and explicitly public project links. The engineering-lab concept image is illustrative and does not depict a real project or employer facility. Do not copy private personal notes, account information, infrastructure configurations or confidential workplace information into this public repository.
