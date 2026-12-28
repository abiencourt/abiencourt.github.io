# Adrien Biencourt — personal portfolio

A lightweight static portfolio covering engineering, software, cloud technology and customer success. The published site is [abiencourt.github.io](https://abiencourt.github.io/).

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

Open a pull request against `main`. GitHub Actions validates formatting and renders the site at desktop and mobile sizes. Download the `portfolio-preview` artifact for a copy of the proposed site, or `browser-report` for screenshots and test results. Pull requests never publish the live site.

The production workflow deploys only the `portfolio/` directory from `main` in `abiencourt/abiencourt.github.io`. Set the Pages source to GitHub Actions. Other repository names run validation only.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch names, Conventional Commits and the review checklist.

## Attribution

The original portfolio began with [al-folio](https://github.com/alshedivat/al-folio). Its MIT notice is preserved in [LICENSE](LICENSE).

## Content principles

Use only public-facing professional information and explicitly public project links. The engineering-lab concept image is illustrative and does not depict a real project or employer facility. Do not copy private personal notes, account information, infrastructure configurations or confidential workplace information into this public repository.
