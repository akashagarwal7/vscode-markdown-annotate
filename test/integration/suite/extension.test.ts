import * as assert from 'assert';
import * as vscode from 'vscode';
import type { HighlightService } from '../../../src/highlights';
import type { Preview, PreviewManager } from '../../../src/preview';

suite('Markdown Annotate', () => {
  let api: { service: HighlightService; previews: PreviewManager };
  let doc: vscode.TextDocument;

  suiteSetup(async () => {
    const ext = vscode.extensions.all.find((e) => e.packageJSON.name === 'vscode-markdown-annotate');
    assert.ok(ext, 'extension not found');
    const [file] = await vscode.workspace.findFiles('sample.md');
    doc = await vscode.workspace.openTextDocument(file);
    await vscode.window.showTextDocument(doc);
    api = await ext.activate();
  });

  test('opens the annotatable preview', async () => {
    await vscode.commands.executeCommand('markdownAnnotate.openPreviewToSide');
    assert.ok(api.previews.get(doc.uri));
  });

  /** Write `count` small files next to the fixture. */
  async function writeFiles(count: number): Promise<vscode.Uri[]> {
    const uris = Array.from({ length: count }, (_, i) => vscode.Uri.joinPath(doc.uri, '..', `other-${i}.md`));
    for (const uri of uris) {
      await vscode.workspace.fs.writeFile(uri, new TextEncoder().encode('# Other\n\nText\n'));
    }
    return uris;
  }

  /** Close every preview but `keep`, and delete `files`. */
  async function cleanUp(keep: Preview, files: vscode.Uri[] = []): Promise<void> {
    for (const p of [...api.previews.all]) {
      if (p !== keep) {
        p.panel.dispose();
      }
    }
    assert.deepStrictEqual(api.previews.all, [keep]);
    for (const uri of files) {
      await vscode.workspace.fs.delete(uri);
    }
  }

  async function until(condition: () => boolean, what: string): Promise<void> {
    for (let i = 0; i < 100; i++) {
      if (condition()) {
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.fail(`timed out waiting until ${what}`);
  }

  test('every duplicate is another preview', async () => {
    const first = api.previews.get(doc.uri)!;
    const copies = [await api.previews.duplicate(first), await api.previews.duplicate(first)];
    assert.strictEqual(new Set([first, ...copies]).size, 3);
    assert.strictEqual(api.previews.all.length, 3);
    // Sync scroll is per preview, and copies start without it.
    assert.strictEqual(first.syncsScroll, true);
    for (const copy of copies) {
      assert.strictEqual(copy.uri.toString(), doc.uri.toString());
      assert.strictEqual(copy.syncsScroll, false);
    }
    await cleanUp(first);
  });

  test('a link to another file opens a preview of it, or goes to the one open', async () => {
    const first = api.previews.get(doc.uri)!;
    const copy = await api.previews.duplicate(first);
    const files = await writeFiles(1);
    const shown = await api.previews.showBeside(first, files[0]);
    assert.strictEqual(shown.uri.toString(), files[0].toString());
    assert.strictEqual(api.previews.all.length, 3);
    assert.ok(api.previews.all.includes(copy));
    assert.strictEqual(await api.previews.showBeside(first, files[0], 2), shown);
    assert.strictEqual(api.previews.all.length, 3);
    await cleanUp(first, files);
  });

  test('ten previews stay open, and an eleventh closes the least recently used', async () => {
    const first = api.previews.get(doc.uri)!;
    const files = await writeFiles(11);
    const opened: Preview[] = [];
    for (const uri of files.slice(0, 9)) {
      opened.push(await api.previews.open(uri, first.panel.viewColumn!, true));
    }
    assert.strictEqual(api.previews.all.length, 10);
    assert.ok([first, ...opened].every((p) => api.previews.all.includes(p)));

    await until(() => opened.slice(0, 8).every((p) => !p.panel.visible), 'the earlier tabs are in the background');

    // `first` is the oldest, but in use here, so the next oldest goes.
    const tenth = await api.previews.showBeside(first, files[9]);
    assert.strictEqual(api.previews.all.length, 10);
    assert.ok(api.previews.all.includes(first));
    assert.ok(!api.previews.all.includes(opened[0]));

    const eleventh = await api.previews.open(files[10], first.panel.viewColumn!, true);
    assert.strictEqual(api.previews.all.length, 10);
    assert.ok(!api.previews.all.includes(opened[1]));
    for (const p of [first, ...opened.slice(2), tenth, eleventh]) {
      assert.ok(api.previews.all.includes(p));
    }
    await cleanUp(first, files);
  });

  test('a jump in a background tab waits until its page has loaded', async () => {
    const first = api.previews.get(doc.uri)!;
    const files = await writeFiles(2);
    const column = first.panel.viewColumn!;
    const target = await api.previews.open(files[0], column, true);
    const posted: string[] = [];
    const post = target.post.bind(target);
    target.post = (message) => {
      posted.push(message.type);
      post(message);
    };
    await until(() => posted.includes('render'), 'the preview has rendered');
    await api.previews.open(files[1], column, true);
    await until(() => !target.panel.visible, 'the preview is in the background');

    posted.length = 0;
    await api.previews.showBeside(first, files[0], 2);
    assert.ok(!posted.includes('goToLine'));
    await until(() => posted.includes('goToLine'), 'the jump is sent');
    assert.ok(posted.indexOf('render') >= 0 && posted.indexOf('render') < posted.indexOf('goToLine'));
    await cleanUp(first, files);
  });

  test('a jump while the page is still loading replaces the one before it', async () => {
    const first = api.previews.get(doc.uri)!;
    const files = await writeFiles(2);
    const column = first.panel.viewColumn!;
    const target = await api.previews.open(files[0], column, true);
    const posted: string[] = [];
    const post = target.post.bind(target);
    target.post = (message) => {
      posted.push(message.type === 'goToLine' ? `goToLine ${message.line}` : message.type);
      post(message);
    };
    await until(() => posted.includes('render'), 'the preview has rendered');
    await api.previews.open(files[1], column, true);
    await until(() => !target.panel.visible, 'the preview is in the background');

    posted.length = 0;
    // Shown again, but its page hasn't loaded yet.
    const shown = target.panel.onDidChangeViewState(() => {
      if (target.panel.visible) {
        shown.dispose();
        target.goTo({ type: 'goToLine', line: 2 });
      }
    });
    target.goTo({ type: 'goToLine', line: 1 });
    await until(() => posted.includes('history') && posted.includes('goToLine 2'), 'the jump is sent');
    assert.ok(posted.indexOf('render') >= 0 && posted.indexOf('render') < posted.indexOf('goToLine 2'), posted.join());
    assert.ok(!posted.includes('goToLine 1'), posted.join());
    await cleanUp(first, files);
  });

  test('a link to a file open in the same pane shows it beside', async () => {
    const first = api.previews.get(doc.uri)!;
    const files = await writeFiles(1);
    const other = await api.previews.open(files[0], first.panel.viewColumn!, true);
    first.panel.reveal();
    await until(() => first.panel.visible && !other.panel.visible, 'the other preview is in the background');
    assert.strictEqual(await api.previews.showBeside(first, files[0]), other);
    await until(() => other.panel.visible, 'the other preview is shown');
    assert.ok(first.panel.visible);
    assert.notStrictEqual(other.panel.viewColumn, first.panel.viewColumn);
    await cleanUp(first, files);
  });

  test('stores a highlight without touching the file', async () => {
    const before = doc.getText();
    await api.service.create(doc, { exact: 'brown fox jumps over the lazy', prefix: 'The quick ', suffix: ' dog' }, 2, 'green');
    assert.strictEqual(doc.getText(), before);
    const [h] = await api.service.resolve(doc);
    assert.strictEqual(h.source, 'store');
    assert.strictEqual(h.orphaned, false);
  });

  test('writes stored highlights into the file and back out', async () => {
    await vscode.commands.executeCommand('markdownAnnotate.writeHighlightsToFile');
    assert.match(doc.getText(), /<mark data-hl="green" data-hl-id="\w+"[^>]*>brown fox jumps over the<\/mark> \*\*<mark[^>]*>lazy<\/mark> dog\*\*/);
    let [h] = await api.service.resolve(doc);
    assert.strictEqual(h.source, 'file');
    assert.strictEqual(h.text, 'brown fox jumps over the lazy');

    await api.service.update(doc, h.id, { color: 'blue', note: 'a note' });
    assert.match(doc.getText(), /data-hl="blue"[^>]*title="a note"/);

    await vscode.commands.executeCommand('markdownAnnotate.moveHighlightsOutOfFile');
    assert.ok(!doc.getText().includes('<mark'));
    [h] = await api.service.resolve(doc);
    assert.strictEqual(h.source, 'store');
    assert.strictEqual(h.color, 'blue');
    assert.strictEqual(h.note, 'a note');
  });

  test('writes directly into the file when enabled', async () => {
    await vscode.workspace.getConfiguration('markdownAnnotate').update('writeToFile', true, vscode.ConfigurationTarget.Workspace);
    try {
      await api.service.create(doc, { exact: 'Fixture', prefix: '', suffix: '' }, 0, 'pink');
      assert.match(doc.getText(), /^# <mark data-hl="pink"[^>]*>Fixture<\/mark>/);
    } finally {
      await vscode.workspace.getConfiguration('markdownAnnotate').update('writeToFile', undefined, vscode.ConfigurationTarget.Workspace);
    }
  });

  test('exports highlights as Markdown', async () => {
    const md = await api.service.exportMarkdown(doc);
    assert.match(md, /## Pink[\s\S]*> Fixture/);
    assert.match(md, /## Blue[\s\S]*> brown fox jumps over the lazy[\s\S]*a note/);
  });

  test('removes highlights', async () => {
    for (const h of await api.service.resolve(doc)) {
      await api.service.remove(doc, h.id);
    }
    assert.strictEqual((await api.service.resolve(doc)).length, 0);
    assert.ok(!doc.getText().includes('<mark'));
  });
});
