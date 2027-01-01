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

Send `X-Content-Type-Options: nosniff` with every file. The content security policy is added with
[protect the browser](detailed-designs/security/protect-the-browser/README.md).

`npm run check` tests these rules against `frontend/tools/serve.mjs`, over HTTP on this computer. No test uses HTTPS or a real host yet.
