// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.
/* eslint-disable filenames/match-regex */

import { promises as fs } from 'fs';
import * as path from 'path';
import { commands, Disposable, window, workspace } from 'vscode';
import { Store } from './store';
import { computeDump, DUMP_SCHEMA_VERSION, SarifTestDump } from './index.activateTestHooks.dump';

export { computeDump, DUMP_SCHEMA_VERSION, SarifTestDump };

/**
 * Registers `sarif.test.dumpState` only when `SARIF_VIEWER_TEST=1`. The command
 * returns the same JSON it atomically writes to `<workspace>/.sarif-test-dump.json`,
 * so headless drivers can pick the channel that fits them.
 *
 * Never registered in shipped builds. The command does not appear in the palette
 * because the env gate runs at activation time.
 */
export function activateTestHooks(disposables: Disposable[], store: Store) {
    if (process.env.SARIF_VIEWER_TEST !== '1') {
        // eslint-disable-next-line no-console
        console.log('[sarif-test] hook NOT activated (SARIF_VIEWER_TEST is unset).');
        return;
    }
    // eslint-disable-next-line no-console
    console.log('[sarif-test] hook activated; sarif.test.dumpState now available.');
    commands.executeCommand('setContext', 'sarif.test.enabled', true);

    disposables.push(commands.registerCommand('sarif.test.dumpState', async () => {
        const dump = computeDump(store);
        const dir = workspace.workspaceFolders?.[0]?.uri.fsPath;
        let writtenTo: string | undefined;
        if (dir) {
            const tmp = path.join(dir, '.sarif-test-dump.tmp');
            const final = path.join(dir, '.sarif-test-dump.json');
            await fs.writeFile(tmp, JSON.stringify(dump));
            await fs.rename(tmp, final); // atomic on POSIX/NTFS
            writtenTo = final;
        }
        // Visible feedback so manual testers see the command actually fired. Driver
        // consumers ignore the toast and read the file / return value directly.
        window.showInformationMessage(writtenTo
            ? `sarif.test.dumpState: wrote ${writtenTo} (activeCodeFlowIndex=${dump.activeCodeFlowIndex}, decorations=${dump.decorations.length})`
            : `sarif.test.dumpState: no workspace folder; dump returned but not written`);
        return dump;
    }));
}

