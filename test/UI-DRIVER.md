# Headless UI driver hook

This extension exposes one debug command — `sarif.test.dumpState` — for use by
[`vscode-ui-driver`](../../ui-driver-code/). The command is *only* registered
when the extension host process starts with `SARIF_VIEWER_TEST=1`. In normal
builds the command does not exist, does not appear in the palette, and writes
no files.

## Building for UI tests

```bash
SARIF_VIEWER_TEST=1 npx webpack --mode development
```

Then launch the Extension Development Host with the same env, e.g. via
`vscode-ui-driver`'s `POST /session` body:

```jsonc
{
  "extensionDevelopmentPath": "/abs/path/sarif-vscode-extension",
  "workspace": "/abs/path/sarif-vscode-extension/test",
  "env": { "SARIF_VIEWER_TEST": "1" }
}
```

## What the command does

When invoked, `sarif.test.dumpState`:
1. Snapshots the extension-host state that is otherwise invisible from outside
   the process (most importantly, the editor decorations the extension applied
   in the last `update()` cycle).
2. Returns the snapshot as a JSON object.
3. **Atomically** writes the same JSON to `<workspace>/.sarif-test-dump.json`
   (via `<workspace>/.sarif-test-dump.tmp` + `rename`). Both paths are
   `.gitignore`d.

Drivers can either capture the return value (if their transport allows it) or
read the file. The file is the recommended channel — it lets `vscode-ui-driver`
read state with its plain `readFile` primitive instead of needing a special
"capture command return value" RPC.

## Dump JSON shape

```jsonc
{
  "schemaVersion": 1,
  "requestId": "1738262400123-3xq7v",        // unique per call; lets readers detect stale files
  "activeCodeFlowIndex": 0,                   // which CodeFlow of the selected result is currently rendered
  "decorations": [                            // mirrors editor.setDecorations(...) calls from index.activateDecorations.ts
    { "uri": "file:///.../app.js", "kind": "highlight", "line": 2, "col": 10 },
    { "uri": "file:///.../app.js", "kind": "callout",   "line": 2, "text": "Step 1: Source: read from location.hash" }
  ]
}
```

Notes:
- `line` and `col` are 1-based, matching SARIF and user-facing line numbers.
  Internal `vscode.Range` is 0-based — the mirror handles the +1.
- `decorations` is empty when no result is selected. It is also cleared when
  all logs are closed.
- WebView-side state (which top tab is active, which result row is selected,
  which flow is highlighted in the FLOWS pane, etc.) is *not* in this dump.
  Drivers should read that via `evaluate` against the webview frame, where
  `IndexStore` is reachable.

## Contract stability

Bump `schemaVersion` on breaking changes — additive fields are fine to add
without a bump. The test case at
`../../ui-driver-code/test/sarif-vscode-extension/case.jsonl` pins its
expectations to a specific `schemaVersion`.
