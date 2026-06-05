# Manual test fixtures

These files exercise the multi-`codeFlows` UI in the SARIF Viewer extension. They are not picked up by `npm test` (mocha only globs `src/**/*.spec.ts`).

## Files

- `app.js` — A toy JavaScript file with two DOM-XSS sources (`location.hash`, `localStorage`) both flowing into the same `innerHTML` sink on line 11. Intentionally vulnerable — do not reuse in production.
- `xss-2.sarif` — One result with two `codeFlows` (the case the new picker handles). Open this to verify the **Flow 1 / Flow 2** picker appears at the top of the Analysis Steps tab.
- `xss.sarif` — Two separate results, each carrying a single `codeFlow`. Pre-picker fallback shape; useful for comparing the old behavior.

## How to run

1. From the repo root, press `F5` to launch the Extension Development Host.
2. In that window, open this `test/` folder (`File ▸ Open Folder`).
3. Open `xss-2.sarif` — the SARIF panel pops up. Click the single result row.
4. In the right-hand details pane, the **Analysis Steps** tab should show a picker with two chips: `Flow 1: location.hash -> render -> innerHTML` and `Flow 2: localStorage -> render -> innerHTML`. Click to switch; the 5 steps below repopulate.
5. Open `xss.sarif` to confirm single-flow results still render without a picker (the original behavior).
