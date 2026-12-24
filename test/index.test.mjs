import assert from 'node:assert/strict';
import { resolveObjectURL } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { DEF, GENERATION } from '../gen.js';

class Element {
    children = {};
    listeners = {};
    classList = { toggle() {} };
    style = { setProperty() {} };
    nextElementSibling = {};
    isConnected = true;
    addEventListener(type, fn) { this.listeners[type] = fn; }
    querySelectorAll() { return []; }
    querySelector(key) {
        if (key === '[data-crop]' || key === '[data-tip=blur]' || key.startsWith('[data-b=')) return null;
        return this.children[key] ??= new Element();
    }
}

const anchor = { click() {}, remove() {} };
globalThis.document = { readyState: 'loading', addEventListener() {}, createElement: () => anchor, body: { appendChild() {} } };
const timers = [], warnings = [];
globalThis.setTimeout = fn => timers.push(fn);
globalThis.fetch = () => assert.fail('unexpected fetch');
console.warn = (...args) => warnings.push(args);

// Mount the real panel handlers without loading SillyTavern's UI module.
const entry = new URL('../index.js', import.meta.url);
const source = readFileSync(entry, 'utf8').replaceAll('import.meta.url', JSON.stringify(entry.href)).replace(/from '(\.\/[^']+)'/g, (_, path) => `from '${new URL(path, entry).href}'`);
const mountSource = source + '\nexport function mount(panel) { load(); root = panel; drawShell(); }\nexport { readVersion, esc };\n//# sourceURL=sable-looks-index.js';
const { mount, readVersion, esc } = await import('data:text/javascript;base64,' + Buffer.from(mountSource).toString('base64'));

const tag = (name, radius) => ({ name, sample: 'local sample', s: { ...DEF, radius, label: name } });
const click = (node, selector, button) => node.listeners.click({ target: { closest: key => key === selector ? button : null } });
const file = (look, extra) => ({ size: 1, text: () => JSON.stringify({ app: 'sable-looks', format: 1, look, ...extra }) });
function setup(tags = [tag('a', 8), tag('b', 25)]) {
    const st = { tags, active: 0, gen: GENERATION }, panel = new Element();
    const tavern = { extensionSettings: { sable_looks: st, regex: [] }, chat: [{ mes: '<a>sample from chat</a>' }], saves: 0,
        saveSettingsDebounced() { this.saves++; }, getRequestHeaders: () => ({}) };
    globalThis.SillyTavern = { getContext: () => tavern, libs: { DOMPurify: { sanitize: html => html } } };
    mount(panel);
    const ed = panel.querySelector('.sl-editor'), reset = panel.querySelector('[data-danger="look"]');
    reset.dataset = { danger: 'look', label: "Reset this tag's look" };
    reset.textContent = reset.dataset.label;
    return { st, tavern, panel, ed, reset,
        select: i => click(panel.querySelector('.sl-chips'), '.sl-chip', { dataset: { i } }),
        add: name => { panel.querySelector('.sl-new').value = name; panel.querySelector('[data-act=add]').listeners.click(); },
        del: panel.querySelector('[data-act=del]').listeners.click,
        resetLook: () => click(panel.querySelector('.sl-danger'), '[data-danger]', reset),
        load: f => ed.listeners.change({ target: { type: 'file', files: [f], dataset: { k: 'lookfile' } } }),
    };
}

// L1: a sample taken from chat stays out of the downloaded file.
{
    const { st, add, ed } = setup([]);
    add('a');
    assert.equal(st.tags[0].sample, 'sample from chat');
    click(ed, '[data-act]', { dataset: { act: 'savelook' } });
    const json = await resolveObjectURL(anchor.href).text(), exported = JSON.parse(json);
    URL.revokeObjectURL(anchor.href);
    assert.equal(exported.name, 'a');
    assert.deepEqual(exported.look, st.tags[0].s);
    assert.equal(Object.hasOwn(exported, 'sample'), false);
    assert.ok(!json.includes(st.tags[0].sample));
}

// L3: switching tags during upload still imports into the original tag.
{
    const { st, tavern, select, load } = setup(), [a, b] = st.tags, before = b.s;
    const fetch = globalThis.fetch;
    let finishUpload;
    globalThis.fetch = () => new Promise(resolve => { finishUpload = resolve; });
    const pending = load(file({ radius: 32 }, { sample: 'older export sample', pictures: { img: 'data:image/png;base64,AAAA' } }));
    await Promise.resolve();
    select(1);
    finishUpload({ ok: true, json: async () => ({ path: '/user/files/p.png' }) });
    await pending;
    globalThis.fetch = fetch;
    assert.equal(st.active, 1);
    assert.equal(a.s.radius, 32);
    assert.equal(a.s.img, '/user/files/p.png');
    assert.equal(a.s.label, 'a');
    assert.equal(a.sample, 'local sample');
    assert.equal(b.s, before);
    assert.equal(tavern.saves, 2);
}
// Deleting and re-adding the same name during the read cannot reuse that destination.
{
    const { st, tavern, add, del, load } = setup(), [a] = st.tags, before = a.s;
    let finishRead;
    const pending = load({ size: 1, text: () => new Promise(resolve => { finishRead = resolve; }) });
    await del(); await del(); add('a');
    const replacement = st.tags[st.active], original = replacement.s, saves = tavern.saves;
    finishRead(file({ radius: 32 }).text());
    await pending;
    assert.equal(a.s, before);
    assert.equal(replacement.s, original);
    assert.equal(tavern.saves, saves);
}

// L3: a new selection must confirm its own reset with its own deadline.
for (const change of [p => p.select(1), p => p.add('b'), p => p.add('c'), async p => { await p.del(); await p.del(); }]) {
    const panel = setup(), { st, reset, resetLook } = panel;
    resetLook();
    const expireFirst = timers.at(-1);
    await change(panel);
    const current = st.tags[st.active];
    current.s.radius = 30;
    assert.equal(reset.dataset.armed, '0');
    assert.equal(reset.textContent, reset.dataset.label);
    resetLook();
    expireFirst();
    assert.equal(reset.textContent, 'Sure? Press again');
    assert.equal(current.s.radius, 30);
    resetLook();
    assert.deepEqual(current.s, DEF);
}

// L4: reject unsupported model settings and preserve all three supported choices.
{
    const { st, tavern, load } = setup(), [a] = st.tags, before = a.s;
    for (const model of ['unsupported', 'constructor', null]) {
        await load(file({ radius: 32, model }));
        assert.equal(a.s, before);
        assert.equal(tavern.saves, 0);
    }
    for (const model of ['keep', 'depth', 'cut']) {
        await load(file({ model }));
        assert.equal(a.s.model, model);
    }
    assert.equal(tavern.saves, 3);
}

// L4: require the current format and at least one usable setting before an upload or save.
{
    const { st, tavern, load } = setup(), [a] = st.tags, before = a.s;
    const assets = { pictures: { img: 'data:image/png;base64,AAAA' } }, fetch = globalThis.fetch;
    let uploads = 0;
    globalThis.fetch = () => { uploads++; throw new Error('unexpected upload'); };
    for (const invalid of [file({ radius: 32 }, { ...assets, format: 2 }), file({ radius: 32 }, { format: undefined }),
        file([], assets), file(null), file('look'), file({}), file({ unknown: 1 }), file({ radius: '32' }), file({ label: 'Ignored' })]) {
        await load(invalid);
        assert.equal(a.s, before);
    }
    globalThis.fetch = fetch;
    assert.equal(uploads, 0);
    assert.equal(tavern.saves, 0);
    await load(file({ radius: 32, unknown: true }));
    assert.equal(a.s.radius, 32);
    assert.equal(a.s.model, 'keep');
    assert.equal(tavern.saves, 1);
}
// "Save & apply" writes the scripts at once, but the chat is redrawn only when no reply is being written.
{
    const { tavern, panel } = setup(), toasts = [];
    const apply = panel.querySelector('[data-act=apply]').listeners.click, tick = () => timers.pop()();
    let reloads = 0;
    Object.assign(tavern, { chatId: 'one', async reloadCurrentChat() { reloads++; } });
    globalThis.toastr = { info: text => toasts.push(text) };
    document.body.dataset = {};
    await apply();
    assert.equal(reloads, 1);
    assert.equal(toasts.length, 0);

    document.body.dataset.generating = 'true';
    tavern.extensionSettings.regex.length = 0;
    timers.length = 0;
    await apply(); await apply();
    assert.ok(tavern.extensionSettings.regex.length > 0);
    assert.equal(toasts.length, 1);
    assert.equal(timers.length, 1);
    tick();
    assert.equal(reloads, 1);
    delete document.body.dataset.generating;
    tick();
    assert.equal(reloads, 2);
    assert.equal(timers.length, 0);

    // Another chat opened meanwhile: it was drawn with the new scripts already.
    document.body.dataset.generating = 'true';
    await apply();
    tavern.chatId = 'two';
    delete document.body.dataset.generating;
    tick();
    assert.equal(reloads, 2);
    delete globalThis.toastr;
}

// A tag that is switched off keeps its look and has no scripts, also after a restart that rewrites them.
{
    const { st, tavern, panel, ed } = setup(), [a] = st.tags, look = a.s;
    const apply = panel.querySelector('[data-act=apply]').listeners.click;
    const flip = checked => ed.listeners.input({ target: { type: 'checkbox', checked, dataset: { k: 'on' } } });
    const tagsWithScripts = () => [...new Set(tavern.extensionSettings.regex.map(sc => sc.id.split('-')[2]))];
    const others = { id: 'made-by-else', findRegex: '/x/' };
    tavern.extensionSettings.regex.push(others);
    assert.match(ed.innerHTML, /<label>This tag is on<\/label><input type="checkbox" data-k="on" checked>/);
    await apply();
    assert.deepEqual(tagsWithScripts(), ['else', 'a', 'b']);
    flip(false);
    assert.equal(a.off, true);
    assert.equal(a.s, look);
    assert.equal(Object.hasOwn(a.s, 'on'), false);
    assert.match(panel.querySelector('.sl-note').textContent, /<a> is switched off/);
    assert.match(panel.querySelector('.sl-chips').innerHTML, /sl-off" data-i="0"/);
    assert.doesNotMatch(panel.querySelector('.sl-hood').innerHTML, /&lt;a&gt;/);
    await apply();
    assert.deepEqual(tagsWithScripts(), ['else', 'b']);
    st.gen = GENERATION - 1;
    mount(panel);
    assert.equal(st.gen, GENERATION);
    assert.deepEqual(tagsWithScripts(), ['else', 'b']);
    assert.match(ed.innerHTML, /data-k="on" >/);
    flip(true);
    assert.equal(Object.hasOwn(a, 'off'), false);
    await apply();
    assert.deepEqual(tagsWithScripts(), ['else', 'a', 'b']);
    assert.ok(tavern.extensionSettings.regex.includes(others));
}

// The version in the panel is the one in manifest.json, and package.json agrees with it.
{
    const { panel } = setup(), shown = () => panel.querySelector('.sl-version').textContent, fetch = globalThis.fetch;
    const json = name => JSON.parse(readFileSync(new URL(`../${name}`, import.meta.url), 'utf8'));
    assert.equal(shown(), 'Sable Looks');
    globalThis.fetch = async url => ({ ok: true, json: async () => JSON.parse(readFileSync(new URL(url), 'utf8')) });
    await readVersion();
    globalThis.fetch = fetch;
    assert.match(json('manifest.json').version, /^\d+\.\d+\.\d+$/);
    assert.equal(shown(), `Sable Looks ${json('manifest.json').version}`);
    assert.equal(json('package.json').version, json('manifest.json').version);
    assert.doesNotMatch(source, /['"`]\d+\.\d+\.\d+['"`]/);
}
// The HTML escaper covers the apostrophe too, so text is safe inside a single-quoted attribute.
assert.equal(esc(`<a href="x" title='y'>&</a>`), '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
assert.equal(esc("it's"), 'it&#39;s');
assert.equal(warnings.length, 13);
console.log('look export, import and reset tests ok');
