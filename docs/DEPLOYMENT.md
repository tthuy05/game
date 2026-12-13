# Static deployment

The repository is tthuy05/game. Pages is configured for GitHub Actions. Its API returned [the project site](https://tthuy05.github.io/game/). Check the QA report for the verified revision.

## Pipeline

1. On a code push or pull request, Test installs packages from the lockfile on Node 24, checks TypeScript, lint, unit tests, assets and production output, then runs Playwright in six shards. Failed runs retain browser diagnostics for five days.
2. Only successful checks on main can call the Pages workflow. A push containing only documentation leaves the existing deployment in place. Run Test manually on main to republish an unchanged build.
3. The build job uses [configure-pages](https://github.com/actions/configure-pages) to obtain the Pages base path. It rebuilds with the trailing slash and uploads dist using the [Pages artifact action](https://github.com/actions/upload-pages-artifact). The deployment job runs in the github-pages environment with Pages write and OIDC permissions, using [deploy-pages](https://github.com/actions/deploy-pages).
4. Inspect the job URL, HTTP status, hashed JS and CSS responses and the WebGL canvas. Run the smoke tests below against the returned URL. Each run uses a fresh browser profile.

```powershell
$env:SITE_URL = 'https://tthuy05.github.io/game/'
npm run test:e2e -- boot pause door photo save settings
node scripts/audit.mjs
node scripts/journey.mjs
node scripts/sound.mjs
npx playwright install firefox webkit
node scripts/browsers.mjs
Remove-Item Env:SITE_URL
```

## Local reproduction

```powershell
npm ci
npx playwright install chromium
$env:BASE_PATH = '/game/'
npm run check
npm run test:e2e
npm run preview -- --host 127.0.0.1 --port 4173
```

Open http://127.0.0.1:4173/game/ and reload. For root hosting use / or unset BASE_PATH. For other providers publish only dist. Serve JavaScript, CSS and SVG with the corresponding MIME types. Use short caching for index.html and long immutable caching for content-hashed assets where the host permits. No service worker or SPA rewrites are required. Test the actual public location after any domain or base change. Save data stays with the previous origin.

If moving to another GitHub project, select GitHub Actions under Settings → Pages, verify branch and environment policies, and update the main branch condition if the default branch differs. See [custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). Check the host's current quotas and plan before publishing. Roll back through a tested revert on the release branch, preserving player exports before any incompatible save change.
