# Deployment

No deployment is set up. This page lists what any static host needs to serve Telo Run.

1. From `frontend/`, run `npm ci` and `npm run build`.
2. Serve the files in `frontend/dist/run/browser/` over HTTPS. Web Bluetooth and offline use need it.

| Address | Answer | `Cache-Control` |
| --- | --- | --- |
| No file extension, such as `/` or `/run` | `index.html` with status 200 | `no-cache` |
| A file with a hash in its name, such as `main-AB12CD34.js` | The file | `public, max-age=31536000, immutable` |
| Any other file, such as `favicon.svg` | The file | `no-cache` |
| A missing file with an extension | Status 404 | — |

Send these headers with every file. [`headers.json`](../frontend/projects/run/public/headers.json) is their one source,
and the local test server reads it. Styles need `'unsafe-inline'` because Angular adds component styles as `<style>`
elements; scripts never have it.

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://www.youtube.com; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self' blob:; worker-src 'self'; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `bluetooth=(self), screen-wake-lock=(self), fullscreen=(self "https://www.youtube-nocookie.com"), camera=(), microphone=(), geolocation=()` |
| `Strict-Transport-Security` | `max-age=31536000` |

`npm run check` tests these rules against `frontend/tools/serve.mjs`, over HTTP on this computer. No test uses HTTPS or a real host yet.

## On this computer, at https://run.local

From `frontend/`, run `pwsh -File tools/local/install.ps1`. It builds the app, copies it to `%LOCALAPPDATA%\TeloRun`,
serves it over HTTPS on `127.0.0.7` with the headers above, and starts it at each sign-in through the scheduled task
"Telo Run HTTPS". The first run asks once for administrator rights, to add `run.local` to the hosts file and to trust a
certificate made for that name only. Run it again to deploy a newer build; the open app then offers the update.
Only this computer can reach it.
