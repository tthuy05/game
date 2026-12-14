# Static deployment

[Play Little Cabin](https://tthuy05.github.io/game/) · [Repository](https://github.com/tthuy05/game) · [Build and deployment](https://github.com/tthuy05/game/actions/runs/49226874719)

## Version 1.3.0

GitHub Pages deployment 8527371781 published [314a320](https://github.com/tthuy05/game/commit/314a320d06b02d65ba1f14b80ff897fffb3e681c) on 14 December 2026 at 13:32:29 in Vietnam (UTC+7). All six browser shards passed. The build command ran from 13:32:10 to 13:32:11. The local transfer estimate was 196 KiB gzipped. All five public files returned HTTP 200 and matched the local project build by SHA-256. A browser snapshot from 1.2.0 resumed on Pages and retained separate carp names and lengths. See the [QA report](QA_REPORT.md) for evidence.

## Version 1.2.0 · [Previous run](https://github.com/tthuy05/game/actions/runs/49224025135)

GitHub Pages deployment 8527026813 published [b0eef7c](https://github.com/tthuy05/game/commit/b0eef7cab21d4008c8b13de75d780444bbeabf53) on 14 December 2026 at 13:10:01 in Vietnam (UTC+7). Six CI shards, build and publication succeeded. Vite reported 175 ms and a transfer estimate of 194 KiB gzipped. The index, JavaScript, stylesheet, favicon and Three.js notice returned HTTP 200 with SHA-256 hashes matching the local `/game/` build. See the [QA report](QA_REPORT.md) for save migration and gameplay checks.

## Version 1.1.0 · [Previous run](https://github.com/tthuy05/game/actions/runs/49221026751)

GitHub Pages deployment 8526667197 published [f780a2a](https://github.com/tthuy05/game/commit/f780a2a8c4f4744043b48e1e3290fa94a9c7e506) from main on 14 December 2026 at 12:46:06 in Vietnam (UTC+7). All six test shards and both deployment jobs passed. Vite built the production bundle in 157 ms. The transfer estimate was 189 KiB gzipped. The public HTML, CSS, JavaScript, SVG and Three.js license all returned HTTP 200 and matched local SHA-256 hashes for `BASE_PATH=/game/`. A 1.0.0 save resumed on the published site and produced a new [51 cm trout](screenshots/fishing/live-upgrade.jpg). See [verification](QA_REPORT.md).

## Version 1.0.0 · [Previous run](https://github.com/tthuy05/game/actions/runs/49123569312)

GitHub Pages deployment 8514311364 published commit `325640480ebd75e94f7f3d6839080c13d89ee255` from main on 13 December 2026 at 21:54:20 in Vietnam (UTC+7). All six CI shards, the Pages build and publish job succeeded. The Vite step took 138 ms and estimated 182 KiB compressed across the build. On 14 December, the public index, JavaScript, CSS, favicon and Three.js notice returned HTTP 200 and matched the SHA-256 digests of all five local files built with `BASE_PATH=/game/`. See the [QA report](QA_REPORT.md) for browser evidence.

## Pipeline

1. On a code push or pull request, Test installs packages from the lockfile on Node 24, checks TypeScript, lint, unit tests, assets and production output, then runs Playwright in six shards. Failed runs retain browser diagnostics for five days.
2. Only successful checks on main can call the Pages workflow. A push containing only documentation leaves the existing deployment in place. Run Test manually on main to republish an unchanged build.
3. The build job uses [configure-pages](https://github.com/actions/configure-pages) to obtain the Pages base path. It rebuilds with the trailing slash and uploads dist using the [Pages artifact action](https://github.com/actions/upload-pages-artifact). The deployment job runs in the github-pages environment with Pages write and OIDC permissions, using [deploy-pages](https://github.com/actions/deploy-pages).
4. Inspect the job URL, HTTP status, hashed JS and CSS responses and the WebGL canvas. Run the smoke tests below against the returned URL. Each run uses a fresh browser profile.

```powershell
$env:SITE_URL = 'https://tthuy05.github.io/game/'
npm run test:e2e -- boot pause door photo save settings
node scripts/aquarium.mjs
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
