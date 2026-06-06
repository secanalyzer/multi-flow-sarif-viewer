// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.
/* eslint-disable filenames/match-regex */

// Pure module — no `vscode` import — so it can be unit-tested under plain Node/mocha.

import { DecorationMirrorEntry } from './store';

// Bumped only on breaking changes; document changes in test/UI-DRIVER.md.
export const DUMP_SCHEMA_VERSION = 1;

export interface SarifTestDump {
    schemaVersion: number;
    requestId: string;
    activeCodeFlowIndex: number;
    decorations: ReadonlyArray<DecorationMirrorEntry>;
}

interface DumpSource {
    activeCodeFlowIndex: number;
    decorationsMirror: ReadonlyArray<DecorationMirrorEntry>;
}

export function computeDump(store: DumpSource): SarifTestDump {
    return {
        schemaVersion: DUMP_SCHEMA_VERSION,
        requestId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        activeCodeFlowIndex: store.activeCodeFlowIndex,
        decorations: store.decorationsMirror.slice(),
    };
}
