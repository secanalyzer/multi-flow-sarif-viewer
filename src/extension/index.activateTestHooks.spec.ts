// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.
/* eslint-disable filenames/match-regex */

import assert from 'assert';
import { computeDump, DUMP_SCHEMA_VERSION } from './index.activateTestHooks.dump';
import { DecorationMirrorEntry } from './store';

// Lightweight stand-in — avoids constructing the real Store (which transitively requires `vscode`).
function makeStub(state: { activeCodeFlowIndex?: number, decorationsMirror?: DecorationMirrorEntry[] } = {}) {
    return {
        activeCodeFlowIndex: state.activeCodeFlowIndex ?? 0,
        decorationsMirror: state.decorationsMirror ?? [],
    };
}

describe('sarif.test.dumpState computeDump', () => {
    it('reports schemaVersion and a non-empty requestId', () => {
        const store = makeStub();
        const dump = computeDump(store);
        assert.equal(dump.schemaVersion, DUMP_SCHEMA_VERSION);
        assert.ok(dump.requestId.length > 0, 'requestId should be non-empty');
    });

    it('mirrors activeCodeFlowIndex from the store', () => {
        const store = makeStub();
        store.activeCodeFlowIndex = 2;
        const dump = computeDump(store);
        assert.equal(dump.activeCodeFlowIndex, 2);
    });

    it('returns a snapshot of decorationsMirror, decoupled from later mutation', () => {
        const store = makeStub();
        store.decorationsMirror = [
            { uri: 'file:///a.js', kind: 'highlight', line: 2, col: 10 },
            { uri: 'file:///a.js', kind: 'callout',   line: 2, text: 'Step 1' },
        ];
        const dump = computeDump(store);
        assert.deepStrictEqual(dump.decorations, [
            { uri: 'file:///a.js', kind: 'highlight', line: 2, col: 10 },
            { uri: 'file:///a.js', kind: 'callout',   line: 2, text: 'Step 1' },
        ]);

        // Mutating the store after the dump must not change the captured snapshot.
        store.decorationsMirror = [];
        assert.equal(dump.decorations.length, 2);
    });

    it('produces a distinct requestId per call', () => {
        const store = makeStub();
        const a = computeDump(store);
        const b = computeDump(store);
        assert.notEqual(a.requestId, b.requestId);
    });
});
