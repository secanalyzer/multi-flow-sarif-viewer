# Multi-flow Sarif Viewer

A SecAnalyzer-maintained fork of the Microsoft [SARIF Viewer for VS Code](https://github.com/microsoft/sarif-vscode-extension), with first-class support for results that contain multiple `codeFlows`, namely, multiple paths of an issue.

![](README.hero.png)

## What this fork adds

### FLOWS tab

This fork adds a top-level **FLOWS** tab in the result details strip, next to **LOCATIONS**, so you can switch between every `codeFlow` on a result and see its `threadFlow` rendered in the **ANALYSIS STEPS** pane — without losing the rest of the details view. The active flow's locations decorate the corresponding source file when the editor is visible.

Typical use cases: multi-source taint analysis (each `codeFlow` is a distinct source-to-sink path), family-of-flows for the same sink, or authoring SARIF where you want to verify that every flow you emitted is reachable in a viewer.

### Headless test hook

A debug command registered only when the extension host is started with `SARIF_VIEWER_TEST=1`. It atomically writes a versioned JSON snapshot of the active `codeFlow` index and the current decoration set to `<workspace>/.sarif-test-dump.json`, and also returns the same object as the command result.

The hook is a plain file/command channel — no client library, no required harness, no runtime dependencies of its own. Any external process that can launch VS Code with an env var and read a file (or invoke a VS Code command) can use it: a shell script, a Python test, a Playwright driver, or whatever your CI prefers.

### Auto-update mechanism removed

The upstream's off-marketplace updater polled `github.com/Microsoft/sarif-vscode-extension/releases`; this fork has no equivalent release feed, so the updater and the corresponding `updateChannel` setting have been removed. Distribute and upgrade via VSIX.

## Installation

This fork is distributed as a VSIX. Recipients install with either:

```bash
code --install-extension multi-flow-sarif-viewer-1.0.1.vsix
```

…or via the Extensions sidebar → **…** menu → **Install from VSIX…**

The extension ID is `SecAnalyzer.multi-flow-sarif-viewer`, distinct from the official `MS-SarifVSCode.sarif-viewer`, so both can be installed side-by-side. They will compete for the SARIF document handler — disable one before opening a file.

## Usage

Open any `*.sarif` file; the **SARIF Results Panel** auto-opens. Click a result row; the right-hand details strip shows **LOCATIONS**, **FLOWS**, **RULES**. For a result with multiple `codeFlows`, the **FLOWS** tab lists each as a clickable item; selecting one updates the **ANALYSIS STEPS** pane below.

Or call from another extension:

```javascript
const sarifExt = extensions.getExtension('SecAnalyzer.multi-flow-sarif-viewer');
if (!sarifExt.isActive) await sarifExt.activate();
await sarifExt.exports.openLogs([
    Uri.file('c:/samples/demo.sarif'),
]);
```

## Configuration

| Setting | Default | Effect |
|---|---|---|
| `multi-flow-sarif-viewer.rootpaths` | `[]` | Root paths used when mapping SARIF URIs to local files that can't be auto-resolved. |
| `multi-flow-sarif-viewer.explorer.openWhenNoResults` | `true` | Open the panel even when a log has zero results. |
| `multi-flow-sarif-viewer.connectToGithubCodeScanning` | `"prompt"` | Whether to fetch and display GitHub Code Scanning results. Takes effect on editor restart. |

## Acknowledgements

This is a fork of [microsoft/sarif-vscode-extension](https://github.com/microsoft/sarif-vscode-extension) (MIT). All credit for the original viewer — the results panel, decoration logic, URI rebasing, GitHub Code Scanning integration, and the broader body of work that makes SARIF logs usable inside VS Code — belongs to its authors.

This fork's contribution is narrow:

- Multi-`codeFlow` rendering (the FLOWS tab and supporting MobX/decoration wiring)
- A headless test hook for an external UI driver
- Brand/identity changes and removal of the off-marketplace updater

Microsoft retains copyright on the original work. The upstream MIT license is preserved in [`LICENSE`](LICENSE); fork modifications are released under the same terms.

## Development

```bash
npm install                       # one-time
npx webpack --watch               # build + auto-rebuild while editing
# Press F5 in VS Code to launch the extension dev host
npx @vscode/vsce package          # produce a VSIX
```

Telemetry behaviour is inherited from upstream: basic anonymous activation and log-format information, opt-in/out via VS Code's global `telemetry.telemetryLevel`.
