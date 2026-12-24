import { DEF, OWNER, OLD_OWNERS, ORNAMENTS, GENERATION, cleanName, buildScripts, applyDisplay, lastBlock } from './gen.js';
import { LANGUAGES, makeT, resolveLanguage } from './i18n.js';

const KEY = 'sable_looks';
const OLD_KEYS = ['tag_looks'];
const UI_DEF = { fontSize: 13, lang: 'auto' };
const ARM_MS = 4000;
const REDRAW_MS = 500;
const ctx = () => globalThis.SillyTavern.getContext();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PROSE = ['The lamp hums. Somewhere below, a door closes.',
    'A clock ticks on the shelf, slow and even.'];

let st;                 // { tags: [{ name, sample, s, off }], active, ui }
let root;               // panel element
let styleTools = null;  // the tavern's own style scoping, for an honest preview
let delArmed = false;
let armedLook = null;
let T = text => text; // menu text in the chosen language
let version = '';     // read from manifest.json, the only place where it is written for the tavern
const setLanguage = () => { T = makeT(resolveLanguage(st.ui.lang)); };
const openState = {};
const openSecs = { 1: true };

const cur = () => st.tags[st.active];
const mine = sc => typeof sc?.id === 'string' && [OWNER, ...OLD_OWNERS].some(o => sc.id.startsWith(o + '-'));
const old = sc => typeof sc?.id === 'string' && OLD_OWNERS.some(o => sc.id.startsWith(o + '-'));
const regexList = () => { const c = ctx(); return c.extensionSettings.regex = Array.isArray(c.extensionSettings.regex) ? c.extensionSettings.regex : []; };

function load() {
    const all = ctx().extensionSettings;
    let moved = false;
    for (const k of OLD_KEYS) {
        if (all[k] && !all[KEY]) { all[KEY] = all[k]; moved = true; }
        if (all[k]) { delete all[k]; moved = true; }
    }
    if (!all[KEY] || !Array.isArray(all[KEY].tags)) all[KEY] = { tags: [], active: 0 };
    st = all[KEY];
    st.ui = { ...UI_DEF, ...(st.ui || {}) };
    if (!LANGUAGES.includes(st.ui.lang)) st.ui.lang = 'auto';
    setLanguage();
    st.active = Math.min(Math.max(0, st.active | 0), Math.max(0, st.tags.length - 1));
    // Scripts written under the earlier name, or by an earlier and slower generator, are rewritten once.
    if (regexList().some(old) || (st.gen !== GENERATION && regexList().some(mine))) { writeScripts(); moved = true; }
    if (st.gen !== GENERATION) { st.gen = GENERATION; moved = true; }
    if (moved) save();
}
const save = () => ctx().saveSettingsDebounced();

/** A tag that is switched off keeps its look here and has no scripts. */
const scripts = () => st.tags.filter(t => !t.off).flatMap(buildScripts);

function writeScripts() {
    const list = regexList();
    for (let i = list.length - 1; i >= 0; i--) if (mine(list[i])) list.splice(i, 1);
    list.push(...scripts());
}

const fromChat = name => lastBlock(ctx().chat, name);

/** Other regex scripts that already handle this tag (they would fight with ours). */
function rivals(name) {
    const c = ctx(), needle = ('<' + name).toLowerCase(), found = [];
    const look = list => (Array.isArray(list) ? list : []).forEach(sc => {
        if (!sc || mine(sc) || sc.disabled) return;
        if (String(sc.findRegex || '').toLowerCase().replace(/\\/g, '').includes(needle)) found.push(sc.scriptName || 'unnamed');
    });
    try { look(c.extensionSettings.regex); } catch { /* not there */ }
    try { look(c.chatCompletionSettings?.extensions?.regex_scripts); } catch { /* not there */ }
    try { look(c.characters?.[c.characterId]?.data?.extensions?.regex_scripts); } catch { /* not there */ }
    return [...new Set(found)];
}

/** Cleans generated HTML the same way the tavern cleans a chat message. */
function clean(html) {
    const P = globalThis.SillyTavern.libs.DOMPurify;
    if (styleTools) {
        html = styleTools.encodeStyleTags(html);
        html = P.sanitize(html, { MESSAGE_SANITIZE: true, ADD_TAGS: ['custom-style'] });
        return styleTools.decodeStyleTags(html, { prefix: '#sable_looks .sl-preview ' });
    }
    return P.sanitize(html, { MESSAGE_SANITIZE: true });
}

function renderPreview() {
    const box = root.querySelector('.sl-preview');
    box.querySelectorAll('details').forEach((d, i) => { openState[d.dataset.k || i] = d.open; });
    let html = '';
    st.tags.forEach((t, i) => {
        const s = { ...DEF, ...t.s };
        const piece = s.mode === 'hide'
            ? `<div class="sl-ghost">${esc(T('<{name}> is hidden in chat', { name: t.name }))}</div>`
            : clean(applyDisplay(t, `<${t.name}>${t.sample || t.name}</${t.name}>`));
        html += `<div data-b="${i}">${piece}</div>`;
        if (i > 0 && PROSE[i - 1]) html += `<p>${esc(T(PROSE[i - 1]))}</p>`;
    });
    if (!st.tags.length) html = `<p>${esc(T(PROSE[0]))}</p>`;
    box.innerHTML = html;
    box.querySelectorAll('details').forEach((d, i) => { d.dataset.k = String(i); if (openState[i]) d.open = true; });

    const t = cur(), note = root.querySelector('.sl-note');
    note.textContent = !t ? '' : t.off ? T('<{name}> is switched off: its look is kept, the chat and the model get the tag as it is', { name: t.name }) : T({
        keep: 'The model always sees <{name}>',
        depth: 'The model sees <{name}> only in the last {n} replies',
        cut: 'The model never sees <{name}>',
    }[t.s.model] || '', { name: t.name, n: t.s.depth });
    const w = root.querySelector('.sl-warn'), r = t && !t.off ? rivals(t.name) : [];
    w.hidden = !r.length;
    w.textContent = r.length ? T('Another regex already handles <{name}>: {list}. Turn it off there, or the two will fight.', { name: t.name, list: r.join(', ') }) : '';
    showTips();
    root.querySelector('.sl-hood').innerHTML = scripts().map(sc => `<li>${esc(sc.scriptName)}</li>`).join('') || `<li>${esc(T('nothing yet'))}</li>`;
}

/** Says why a knob seems to do nothing, while it does nothing. Glass blur only shows through the see-through parts of a block. */
function showTips() {
    const el = root.querySelector('[data-tip=blur]'), t = cur();
    if (!el || !t) return;
    const s = { ...DEF, ...t.s };
    let text = '';
    if (s.blur > 0 && s.mode !== 'hide') {
        if (document.body.classList.contains('no-blur')) text = 'Blur is switched off in this tavern (User Settings, "No Blur Effect"), so glass blur does nothing here.';
        else if (s.img && s.imgAlpha >= 100) text = 'The blur is hidden behind the solid picture. Lower "How solid the picture is" in the picture group to see it.';
        else if (!s.img && s.alpha >= 100) text = 'The blur is hidden behind the solid colour. Lower "Opacity" to see it.';
    }
    el.textContent = T(text);
    el.hidden = !text;
}

function renderChips() {
    root.querySelector('.sl-chips').innerHTML = st.tags.map((t, i) =>
        `<button type="button" class="sl-chip ${i === st.active ? 'sl-on' : ''} ${t.off ? 'sl-off' : ''}" data-i="${i}">&lt;${esc(t.name)}&gt;</button>`).join('');
}

const CORNERS = [['tl', 'Top left'], ['tr', 'Top right'], ['bl', 'Bottom left'], ['br', 'Bottom right']];
const PICTURE_KEYS = ['img', 'pic', 'stk1', 'stk2'];
const FILE_HINTS = {
    pic: 'An icon, a portrait or a GIF shown next to the text.',
    img: 'A photo, a drawing or an animated GIF behind the text.',
    stk1: 'A picture pinned over a corner of the box, like a flower or a ribbon. One with a see-through background looks best.',
    stk2: 'A second one for another corner.',
    fontFile: 'A font file from your device: ttf, otf, woff or woff2.',
};

const SECTIONS = [
    ['What the model wrote (sample)', [['sample', 'text']]],
    ['Behaviour', [
        ['on', 'check', 'This tag is on'],
        ['mode', 'seg', 'In chat', [['open', 'Open box'], ['card', 'Card, opens on tap'], ['fold', 'Folded under a button'], ['hide', 'Hidden']]],
        ['label', 'input', 'Button text'],
        ['cardHead', 'seg', 'On top of a card', [['lines', 'First lines of the block'], ['label', 'The button text']]],
        ['raw', 'check', 'A picture or a ready block inside: leave it as it is'],
        ['raw', 'note', 'For a tag that holds a picture or its own HTML, not lines of text. Nothing inside is cut or restyled; a card shows the button text on top and opens on tap.'],
        ['mode', 'note', 'With "The button text" a card shows only that text, in the look of the block; a tap opens everything else. "Folded under a button" is a plain small button.'],
        ['model', 'seg', 'Model sees', [['keep', 'Always'], ['depth', 'Last N replies'], ['cut', 'Never']]],
        ['depth', 'range', 'N replies', 1, 20],
    ]],
    ['Box', [
        ['bg1', 'color', 'Colour'], ['grad', 'check', 'Gradient'], ['bg2', 'color', 'Second colour'], ['angle', 'range', 'Angle', 0, 360],
        ['alpha', 'range', 'Opacity', 0, 100], ['radius', 'range', 'Corners', 0, 40], ['bw', 'range', 'Frame width', 0, 6], ['bc', 'color', 'Frame colour'],
        ['shadow', 'range', 'Shadow', 0, 60], ['blur', 'range', 'Glass blur', 0, 20], ['pad', 'range', 'Padding', 4, 40],
        ['blur', 'tip'],
    ]],
    ['Text', [
        ['font', 'select', 'Font', [['inherit', 'Same as the chat'], ['Georgia, serif', 'Serif'], ['system-ui, sans-serif', 'Sans'], ['ui-monospace, monospace', 'Mono'], ['cursive', 'Handwritten'],
            ['Noto Sans, sans-serif', 'Noto Sans'], ['Palatino Linotype, Book Antiqua, Palatino, Noto Serif, serif', 'Book serif'], ['Courier New, Cutive Mono, monospace', 'Typewriter'],
            ['Roboto Condensed, Arial Narrow, sans-serif-condensed, sans-serif', 'Narrow'], ['Comic Sans MS, Coming Soon, Chalkboard SE, cursive', 'Casual'],
            ['Impact, Haettenschweiler, Arial Black, fantasy', 'Poster'], ['fantasy', 'Decorative']]],
        ['fontName', 'input', 'Or a font by its name', 'a font your tavern or theme already has'],
        ['fontFile', 'file', 'Or your own font file', '.ttf,.otf,.woff,.woff2'],
        ['font', 'note', 'Which of the listed fonts exist depends on the phone or computer. Your own file works everywhere your tavern is opened.'],
        ['size', 'range', 'Size', 10, 28], ['color', 'color', 'Colour'],
    ]],
    ['Title', [
        ['titleOn', 'check', 'First line is a title'], ['titleColor', 'color', 'Colour'], ['titleSize', 'range', 'Size', 12, 40],
        ['titleUp', 'check', 'In capitals'], ['titleCaps', 'check', 'Small caps'], ['titleRules', 'check', 'Thin lines at the sides'],
        ['titleAlign', 'seg', 'Place', [['left', 'Left'], ['center', 'Centre']]],
        ['titleOrn', 'seg', 'Ornament', [['none', 'None'], ...ORNAMENTS.map(o => [o, o])]],
    ]],
    ['Lines', [
        ['cells', 'check', 'Each line is a cell'], ['cellBox', 'check', 'Boxes around cells'],
        ['cellFit', 'seg', 'Cell width', [['grid', 'Equal columns'], ['fit', 'Fit the text']]],
        ['cols', 'range', 'Cells in a row', 1, 4], ['kv', 'check', 'Split "Label: value"'],
        ['pipe', 'check', 'Also split by |'], ['heads', 'check', 'Sub-headings'],
        ['cellTap', 'check', 'Cells open on tap'],
        ['cells', 'note', 'Write one thing per line, like "STR: 17". The part before the colon goes left, the rest goes right. The title line stays a title. A sub-heading is a line like "Attributes:" or "# Attributes".'],
        ['cellStyle', 'seg', 'Inside a cell', [['row', 'Label left, value right'], ['stack', 'Label on top, big value']]],
        ['bigSize', 'range', 'Big value size', 14, 48], ['bars', 'check', 'Bars for 45% and 199/210'],
        ['barColor', 'color', 'Bar colour'],
        ['wide', 'input', 'Cells that take a whole row', 'their labels, e.g. Location, Outfit'],
        ['cells', 'note', 'Bars, big values and whole-row cells need "Each line is a cell".'],
        ['cells', 'note', '"Cells open on tap" shows only the label, for example a name; a tap opens the rest. It needs "Split Label: value".'],
    ]],
    ['Picture or GIF', [
        ['pic', 'file', 'Inside the block'],
        ['picPos', 'seg', 'Where', [['left', 'Left'], ['right', 'Right'], ['top', 'On top']]],
        ['picSize', 'range', 'Size', 24, 200],
        ['picShape', 'seg', 'Shape', [['square', 'Square'], ['round', 'Rounded'], ['circle', 'Circle']]],
        ['pic', 'crop', 'Crop'],
        ['picZoom', 'range', 'Zoom in', 100, 400],
        ['img', 'file', 'Behind the text'],
        ['fit', 'seg', 'Placement', [['cover', 'Fill'], ['contain', 'Whole'], ['tile', 'Tile']]],
        ['imgAlpha', 'range', 'How solid the picture is', 5, 100], ['dark', 'range', 'Darken it', 0, 90],
        ['tex', 'seg', 'Texture on top', [['none', 'None'], ['dots', 'Dots'], ['grid', 'Grid'], ['stripes', 'Stripes']]],
        ['stk1', 'file', 'Corner sticker 1'],
        ['stk1Pos', 'seg', 'Corner', CORNERS], ['stk1Size', 'range', 'Size', 24, 160],
        ['stk2', 'file', 'Corner sticker 2'],
        ['stk2Pos', 'seg', 'Corner', CORNERS], ['stk2Size', 'range', 'Size', 24, 160],
    ]],
    ['Effect', [
        ['fx', 'seg', 'Effect', [['none', 'None'], ['rain', 'Rain'], ['snow', 'Snow'], ['glow', 'Glow'], ['shimmer', 'Shimmer']]],
        ['fxStr', 'range', 'Strength', 5, 100], ['fxSpd', 'range', 'Speed', 0, 100], ['fxColor', 'color', 'Glow colour'],
    ]],
];

const group = (title, body, attrs = '', cls = '') => `<details class="sl-group ${cls}" ${attrs}><summary>${esc(T(title))}</summary><div class="sl-body">${body}</div></details>`;

function renderEditor() {
    const t = cur(), ed = root.querySelector('.sl-editor');
    root.querySelector('.sl-foot').hidden = !t;
    if (!t) { ed.innerHTML = `<p class="sl-hint sl-full">${esc(T('No tags yet. Type the name of a tag from your preset above, for example plan.'))}</p>`; return; }
    ed.innerHTML = SECTIONS.map(([title, items], si) => group(title, items.map(([k, type, rawLabel, a, b]) => {
        const label = esc(T(rawLabel || ''));
        const v = k === 'sample' ? (t.sample || '') : k === 'on' ? !t.off : ({ ...DEF, ...t.s })[k];
        if (type === 'text') return `<textarea class="text_pole sl-sample sl-full" data-k="sample">${esc(v)}</textarea><p class="sl-hint sl-full">${esc(T('First line = title, the rest = body. Only for this preview: in chat the real reply is used.'))}</p><button type="button" class="menu_button sl-full" data-act="fromchat">${esc(T('Take from the last reply'))}</button>`;
        if (type === 'input') return `<div class="sl-row sl-stack sl-full"><label>${label}</label><input class="text_pole" type="text" data-k="${k}" value="${esc(v)}" placeholder="${esc(a ? T(a) : t.name)}"></div>`;
        if (type === 'color') return `<div class="sl-row sl-pair"><label>${label}</label><input type="color" data-k="${k}" value="${esc(v)}"></div>`;
        if (type === 'check') return `<div class="sl-row sl-pair"><label>${label}</label><input type="checkbox" data-k="${k}" ${v ? 'checked' : ''}></div>`;
        if (type === 'range') return `<div class="sl-row sl-range"><label>${label}</label><input type="range" data-k="${k}" min="${a}" max="${b}" value="${esc(v)}"><output>${esc(v)}</output></div>`;
        if (type === 'select') return `<div class="sl-row sl-stack sl-full"><label>${label}</label><select class="text_pole" data-k="${k}">${a.map(([val, txt]) => `<option value="${esc(val)}" ${val === v ? 'selected' : ''}>${esc(T(txt))}</option>`).join('')}</select></div>`;
        if (type === 'seg') return `<div class="sl-row sl-stack sl-full"><label>${label}</label><div class="sl-seg" data-k="${k}">${a.map(([val, txt]) => `<button type="button" class="menu_button ${val === v ? 'sl-on' : ''}" data-v="${esc(val)}">${esc(T(txt))}</button>`).join('')}</div></div>`;
        if (type === 'note') return `<p class="sl-hint sl-full">${label}</p>`;
        if (type === 'crop') return ({ ...DEF, ...t.s }).pic ? `<div class="sl-row sl-stack sl-full"><label>${label}</label><div class="sl-crop" data-crop><div class="sl-crop-img"></div></div><div class="sl-seg"><button type="button" class="menu_button" data-act="cropmid">${esc(T('Back to the middle'))}</button></div><small class="sl-hint">${esc(T('Drag the picture with a finger until the right part shows. Pinch with two fingers or use the slider to zoom.'))}</small></div>` : '';
        if (type === 'tip') return `<p class="sl-hint sl-tip sl-full" data-tip="${k}" hidden></p>`;
        if (type === 'file') return `<div class="sl-row sl-stack sl-full"><label>${label}</label><div class="sl-seg"><button type="button" class="menu_button" data-act="pick"><i class="fa-solid fa-image" aria-hidden="true"></i> ${esc(T(v ? 'Choose another file' : 'Choose a file'))}</button>${v ? `<button type="button" class="menu_button" data-act="noimg" data-for="${k}">${esc(T('Remove'))}</button>` : ''}<input type="file" accept="${a || 'image/*'}" data-k="${k}" hidden></div><small class="sl-hint" data-status="${k}">${esc(T(v ? (k === 'fontFile' ? 'A font file is set.' : 'A picture is set.') : FILE_HINTS[k] || ''))}</small></div>`;
        return '';
    }).join(''), `data-si="${si}" ${openSecs[si] ? 'open' : ''}`)).join('') + shareGroup(t);
    paintCrop();
}

/** The crop frame shows the picture exactly as the block will: same shape, same point in view, same zoom. */
function paintCrop() {
    const box = root.querySelector('[data-crop]'), t = cur(); if (!box || !t) return;
    const s = { ...DEF, ...t.s }, top = s.picPos === 'top', at = `${cropNum(s.picX, 0, 100, 50)}% ${cropNum(s.picY, 0, 100, 50)}%`;
    box.style.cssText = `width:${top ? '100%' : '10em'};height:${top ? cropNum(s.picSize, 24, 200, 64) + 'px' : '10em'};border-radius:${{ square: '0', round: '12px', circle: top ? '12px' : '50%' }[s.picShape] || '12px'}`;
    box.firstElementChild.style.cssText = `background:url("${encodeURI(s.pic)}") ${at}/cover no-repeat;transform:scale(${cropNum(s.picZoom, 100, 400, 100) / 100});transform-origin:${at}`;
    if (cropPic.src !== s.pic) { const im = new Image(); cropPic = { src: s.pic, w: 0, h: 0 }; im.onload = () => { if (cropPic.src === s.pic) { cropPic.w = im.naturalWidth; cropPic.h = im.naturalHeight; } }; im.src = s.pic; }
}
const cropNum = (v, lo, hi, d) => Math.min(hi, Math.max(lo, Number.isFinite(+v) ? +v : d));
let cropPic = { src: '', w: 0, h: 0 }, cropFrame = 0;
const cropTouch = new Map();
const cropSpan = () => { const [a, b] = [...cropTouch.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
function cropChanged() {
    const t = cur(), z = root.querySelector('input[data-k=picZoom]');
    if (z) { z.value = t.s.picZoom ?? 100; z.nextElementSibling.textContent = z.value; }
    paintCrop();
    cancelAnimationFrame(cropFrame); cropFrame = requestAnimationFrame(renderPreview);
}
/** One finger moves the picture under the frame, two fingers zoom it. */
function cropMove(box, e) {
    const t = cur(), was = cropTouch.get(e.pointerId); if (!t || !was) return;
    const s = { ...DEF, ...t.s }, now = { x: e.clientX, y: e.clientY };
    if (cropTouch.size >= 2) {
        const before = cropSpan(); cropTouch.set(e.pointerId, now);
        t.s.picZoom = Math.round(cropNum(cropNum(s.picZoom, 100, 400, 100) * cropSpan() / before, 100, 400, 100));
    } else {
        cropTouch.set(e.pointerId, now);
        const W = box.clientWidth, H = box.clientHeight, { w, h } = cropPic; if (!w || !h) return;
        const k = Math.max(W / w, H / h) * cropNum(s.picZoom, 100, 400, 100) / 100, slackX = W - w * k, slackY = H - h * k;
        // The picture's left edge sits at X% of the room it has to slide in, so a finger's way is a share of that room.
        if (slackX < -0.5) t.s.picX = Math.round(cropNum(cropNum(s.picX, 0, 100, 50) + (now.x - was.x) / slackX * 100, 0, 100, 50) * 10) / 10;
        if (slackY < -0.5) t.s.picY = Math.round(cropNum(cropNum(s.picY, 0, 100, 50) + (now.y - was.y) / slackY * 100, 0, 100, 50) * 10) / 10;
    }
    cropChanged();
}

/** Copy a look from another tag, or carry one between taverns as a file. */
function shareGroup(t) {
    const others = st.tags.filter(x => x !== t);
    const copy = others.length
        ? `<div class="sl-row sl-stack sl-full"><label>${esc(T('Copy the look from another tag'))}</label><div class="sl-seg"><select class="text_pole sl-copy-from">${others.map(x => `<option value="${esc(x.name)}">&lt;${esc(x.name)}&gt;</option>`).join('')}</select><button type="button" class="menu_button" data-act="copylook">${esc(T('Copy'))}</button></div></div>`
        : `<p class="sl-hint sl-full">${esc(T('Add a second tag and you can copy a look from one to the other.'))}</p>`;
    return group('Copy and share', `${copy}
        <div class="sl-row sl-stack sl-full"><label>${esc(T('As a file, to keep it or pass it on'))}</label><div class="sl-seg"><button type="button" class="menu_button" data-act="savelook">${esc(T('Save this look to a file'))}</button><button type="button" class="menu_button" data-act="loadlook">${esc(T('Load a look'))}</button><input type="file" accept="application/json,.json" data-k="lookfile" hidden></div>
        <small class="sl-hint" data-status="look">${esc(T('The file carries the pictures too. Loading replaces the look of <{name}>.', { name: t.name }))}</small></div>`,
    `data-si="share" ${openSecs.share ? 'open' : ''}`);
}

function applyUi() {
    root.style.setProperty('--sl-fs', `${Math.min(18, Math.max(9, Number(st.ui.fontSize) || UI_DEF.fontSize))}px`);
    const r = root.querySelector('[data-ui=fontSize]');
    if (r) { r.value = st.ui.fontSize; r.nextElementSibling.textContent = st.ui.fontSize; }
}

function setDirty(on) {
    const b = root.querySelector('[data-act=apply]');
    b.classList.toggle('sl-dirty', on);
    b.textContent = T(on ? 'Save & apply to chat' : 'Saved');
}
function armDel(on) { delArmed = on; root.querySelector('[data-act=del]').textContent = T(on ? 'Tap again to delete' : 'Delete this tag'); }
function disarmLook() {
    const { button } = armedLook;
    armedLook = null;
    button.dataset.armed = '0'; button.textContent = button.dataset.label;
}
function all(changed = true) {
    if (armedLook && armedLook.tag !== cur()) disarmLook();
    renderChips(); renderEditor(); renderPreview(); if (changed) { save(); setDirty(true); }
}
function showActive() {
    const m = root.querySelector('.sl-preview'), el = m.querySelector(`[data-b="${st.active}"]`);
    if (el) m.scrollTop = el.offsetTop - 8;
}

// The tavern marks the page from the start of a reply until that reply is saved.
const replying = () => document.body?.dataset?.generating === 'true';
const openChat = () => { const c = ctx(); return c.chatId || c.getCurrentChatId?.(); };
let redrawWaits = false;

/** Redraws the open chat. A reload in the middle of a reply could lose that reply, so then it waits for the end. */
async function redraw() {
    const chat = openChat();
    if (!chat || redrawWaits) return;
    if (replying()) {
        redrawWaits = true;
        globalThis.toastr?.info(T('Saved. A reply is being written: the chat will show the new look when it ends.'), 'Sable Looks');
        const check = () => {
            if (replying()) { setTimeout(check, REDRAW_MS); return; }
            redrawWaits = false;
            if (openChat() === chat) redraw(); // another chat was already drawn with the new scripts
        };
        setTimeout(check, REDRAW_MS);
        return;
    }
    try { await ctx().reloadCurrentChat(); } catch (e) { console.warn('[Sable Looks] chat redraw failed', e); }
}

/** Writes our regex scripts into the tavern's global list and redraws the chat. */
async function apply() {
    writeScripts();
    save();
    setDirty(false);
    await redraw();
}

function addTag() {
    const inp = root.querySelector('.sl-new'), name = cleanName(inp.value);
    if (!name) { inp.focus(); return; }
    const at = st.tags.findIndex(t => t.name.toLowerCase() === name.toLowerCase());
    if (at >= 0) st.active = at;
    else {
        st.tags.push({ name, sample: fromChat(name) || `${name[0].toUpperCase() + name.slice(1)}\n${T('First line of the block')}\n${T('Second line')}`, s: { ...DEF } });
        st.active = st.tags.length - 1;
    }
    inp.value = ''; armDel(false); all(at < 0); showActive();
}

const PICTURE_TYPES = { png: 'png', jpeg: 'jpg', jpg: 'jpg', webp: 'webp', gif: 'gif', avif: 'avif' };
const readAsDataUrl = blob => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = bad; r.readAsDataURL(blob); });
let uploadCount = 0;

/** Stores a picture given as a data address on this tavern and returns its path. */
async function uploadDataUrl(dataUrl) {
    const m = /^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!m) throw new Error('not a picture');
    return uploadBase64(m[2], PICTURE_TYPES[m[1]]);
}
async function uploadBase64(data, ext) {
    const name = `sable-looks-${Date.now()}-${++uploadCount}.${ext}`;
    const res = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name, data }) });
    if (!res.ok) throw new Error('upload ' + res.status);
    const path = String((await res.json()).path || '').replace(/\\/g, '/');
    return path.startsWith('/') ? path : '/' + path;
}
const uploadPicture = async file => uploadDataUrl(await readAsDataUrl(file));
const FONT_EXT = /\.(ttf|otf|woff2?)$/i, FONT_MAX = 12 * 1024 * 1024, BASE64 = /^[A-Za-z0-9+/=]+$/;
/** Stores a font file on this tavern. The kind is taken from the file's name; browsers do not agree on a type for fonts. */
async function uploadFont(file) {
    const m = FONT_EXT.exec(file.name || '');
    if (!m || file.size > FONT_MAX) throw new Error('not a font file');
    return uploadBase64((await readAsDataUrl(file)).split(',')[1], m[1].toLowerCase());
}

function copyLook(fromName) {
    const from = st.tags.find(x => x.name === fromName), t = cur();
    if (!from || !t || from === t) return;
    t.s = { ...DEF, ...JSON.parse(JSON.stringify(from.s)), label: t.s.label || '' };
}

/** The current tag's look as a file, with its pictures inside, so it works on another tavern. */
async function exportLook() {
    const t = cur(), look = { ...DEF, ...t.s }, pictures = {};
    for (const k of PICTURE_KEYS) {
        if (!look[k]) continue;
        try { const r = await fetch(look[k]); if (r.ok) pictures[k] = await readAsDataUrl(await r.blob()); } catch { /* the look is saved without this picture */ }
        look[k] = '';
    }
    const fonts = {};
    if (look.fontFile) {
        const ext = (FONT_EXT.exec(look.fontFile) || [])[1];
        try { const r = await fetch(look.fontFile); if (ext && r.ok) fonts.fontFile = { ext: ext.toLowerCase(), data: (await readAsDataUrl(await r.blob())).split(',')[1] }; } catch { /* the look is saved without the font */ }
        look.fontFile = '';
    }
    const file = { app: 'sable-looks', format: 1, name: t.name, look, pictures, fonts };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }));
    a.download = `sable-look-${t.name.replace(/[^\w-]+/g, '_') || 'tag'}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** Reads a look file. Only known settings of the right kind are taken; pictures are stored on this tavern. */
async function importLook(file) {
    const t = cur();
    if (file.size > 40 * 1024 * 1024) throw new Error('too large');
    const data = JSON.parse(await file.text()), look = data?.look;
    if (data?.app !== 'sable-looks' || data.format !== 1 || !look || Object.getPrototypeOf(look) !== Object.prototype) throw new Error('not a look file');
    if (Object.hasOwn(look, 'model') && !['keep', 'depth', 'cut'].includes(look.model)) throw new Error('not a model setting');
    const keys = Object.keys(DEF).filter(k => Object.hasOwn(look, k) && typeof look[k] === typeof DEF[k] && !PICTURE_KEYS.includes(k) && k !== 'fontFile' && k !== 'label');
    if (!keys.length) throw new Error('not a look file');
    const s = { ...DEF };
    for (const k of keys) s[k] = look[k];
    const font = data.fonts?.fontFile;
    if (font && typeof font.data === 'string' && /^(ttf|otf|woff2?)$/.test(font.ext) && font.data.length < FONT_MAX * 1.4 && BASE64.test(font.data)) {
        try { s.fontFile = await uploadBase64(font.data, font.ext); } catch { /* the look loads without the font */ }
    }
    for (const k of PICTURE_KEYS) {
        const pic = data.pictures?.[k];
        if (typeof pic === 'string') { try { s[k] = await uploadDataUrl(pic); } catch { /* skip a picture that is not a picture */ } }
    }
    if (!t || !st.tags.includes(t)) throw new Error('tag was removed');
    s.label = t.s.label || '';
    t.s = s;
}

const DANGER = {
    look: () => { const t = cur(); if (t) t.s = { ...DEF }; },
    tags: () => { st.tags.length = 0; st.active = 0; },
    all: () => { st.tags.length = 0; st.active = 0; st.ui = { ...UI_DEF }; },
};
async function danger(button) {
    const what = button.dataset.danger;
    if (button.dataset.armed !== '1') {
        button.dataset.armed = '1';
        button.textContent = T('Sure? Press again');
        if (what === 'look') {
            const armed = armedLook = { button, tag: cur() };
            setTimeout(() => { if (armedLook === armed) disarmLook(); }, ARM_MS);
        } else setTimeout(() => { if (button.isConnected && button.dataset.armed === '1') { button.dataset.armed = '0'; button.textContent = button.dataset.label; } }, ARM_MS);
        return;
    }
    if (what === 'look') armedLook = null;
    DANGER[what]?.();
    // A full reset can change the menu language and redraw the panel: find the button again.
    if (what === 'all') { setLanguage(); drawShell(); root.querySelector('.sl-danger').open = true; }
    const fresh = root.querySelector(`[data-danger="${what}"]`);
    fresh.dataset.armed = '0';
    fresh.textContent = T('Done');
    setTimeout(() => { if (fresh.isConnected && (what !== 'look' || fresh.dataset.armed !== '1')) fresh.textContent = fresh.dataset.label; }, 1500);
    armDel(false); applyUi(); all(); await apply();
}

function wire() {
    root.querySelector('.sl-chips').addEventListener('click', e => {
        const b = e.target.closest('.sl-chip'); if (!b) return;
        st.active = +b.dataset.i; armDel(false); all(false); save(); showActive();
    });
    root.querySelector('[data-act=add]').addEventListener('click', addTag);
    root.querySelector('.sl-new').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } });

    const ed = root.querySelector('.sl-editor');
    ed.addEventListener('input', e => {
        const el = e.target, k = el.dataset.k, t = cur(); if (!k || !t || el.type === 'file') return;
        if (k === 'sample') t.sample = el.value;
        else if (k === 'on') { if (el.checked) delete t.off; else t.off = true; renderChips(); }
        else if (el.type === 'checkbox') t.s[k] = el.checked;
        else if (el.type === 'range') { t.s[k] = +el.value; el.nextElementSibling.textContent = el.value; if (k === 'picZoom') paintCrop(); }
        else t.s[k] = el.value;
        renderPreview(); save(); if (k !== 'sample') setDirty(true);
    });
    ed.addEventListener('change', async e => {
        const el = e.target; if (el.type !== 'file' || !el.files[0]) return;
        if (el.dataset.k === 'lookfile') {
            const note = ed.querySelector('[data-status=look]');
            try { await importLook(el.files[0]); openSecs.share = true; all(); ed.querySelector('[data-status=look]').textContent = T('Loaded. Press "Save & apply to chat" to see it in chat.'); }
            catch (err) { console.warn('[Sable Looks] look file not loaded', err); if (note) note.textContent = T('Could not read this file. It has to be a look saved from Sable Looks.'); }
            return;
        }
        const k = el.dataset.k, status = ed.querySelector(`[data-status=${k}]`);
        try { if (status) status.textContent = T('Uploading…'); cur().s[k] = await (k === 'fontFile' ? uploadFont(el.files[0]) : uploadPicture(el.files[0])); all(); }
        catch (err) { console.warn('[Sable Looks] picture upload failed', err); if (status) status.textContent = T('Could not upload this file.'); }
    });
    ed.addEventListener('click', e => {
        const sb = e.target.closest('.sl-seg [data-v]');
        if (sb) { cur().s[sb.parentElement.dataset.k] = sb.dataset.v; all(); return; }
        const actBtn = e.target.closest('[data-act]'), act = actBtn?.dataset.act;
        if (act === 'pick') actBtn.parentElement.querySelector('input[type=file]').click();
        if (act === 'cropmid') { Object.assign(cur().s, { picX: 50, picY: 50, picZoom: 100 }); all(); }
        if (act === 'noimg') { cur().s[actBtn.dataset.for] = ''; all(); }
        if (act === 'copylook') { copyLook(ed.querySelector('.sl-copy-from')?.value); openSecs.share = true; all(); }
        if (act === 'loadlook') ed.querySelector('input[data-k=lookfile]').click();
        if (act === 'savelook') exportLook().catch(err => { console.warn('[Sable Looks] look not saved', err); const n = ed.querySelector('[data-status=look]'); if (n) n.textContent = T('Could not save the file.'); });
        if (act === 'fromchat') {
            const got = fromChat(cur().name);
            if (got) { cur().sample = got; all(false); save(); }
            else globalThis.toastr?.info(T('No <{name}> in the open chat yet', { name: cur().name }), 'Sable Looks');
        }
    });
    ed.addEventListener('pointerdown', e => {
        const box = e.target.closest('[data-crop]'); if (!box) return;
        e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch { /* a finger that is already gone */ } cropTouch.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    ed.addEventListener('pointermove', e => { const box = e.target.closest?.('[data-crop]'); if (box && cropTouch.has(e.pointerId)) cropMove(box, e); });
    const cropEnd = e => { if (cropTouch.delete(e.pointerId)) { save(); setDirty(true); } };
    ed.addEventListener('pointerup', cropEnd); ed.addEventListener('pointercancel', cropEnd);
    ed.addEventListener('wheel', e => {
        const box = e.target.closest('[data-crop]'), t = cur(); if (!box || !t) return;
        e.preventDefault(); t.s.picZoom = Math.round(cropNum(cropNum(t.s.picZoom, 100, 400, 100) - e.deltaY / 5, 100, 400, 100)); cropChanged(); save(); setDirty(true);
    }, { passive: false });
    ed.addEventListener('toggle', e => { const d = e.target; if (d.dataset?.si != null) openSecs[d.dataset.si] = d.open; }, true);

    root.querySelector('[data-act=apply]').addEventListener('click', apply);
    root.querySelector('[data-act=del]').addEventListener('click', async () => {
        if (!cur()) return;
        if (!delArmed) { armDel(true); return; }
        st.tags.splice(st.active, 1); st.active = Math.max(0, st.active - 1); armDel(false); all(); await apply();
    });
    root.querySelector('[data-ui=fontSize]').addEventListener('input', e => { st.ui.fontSize = +e.target.value; applyUi(); save(); });
    root.querySelector('[data-ui=lang]').addEventListener('change', e => { st.ui.lang = LANGUAGES.includes(e.target.value) ? e.target.value : 'auto'; setLanguage(); save(); const dirty = root.querySelector('[data-act=apply]').classList.contains('sl-dirty'); drawShell(); setDirty(dirty); });
    root.querySelector('.sl-danger').addEventListener('click', e => { const b = e.target.closest('[data-danger]'); if (b) danger(b); });
}

const showVersion = () => { root.querySelector('.sl-version').textContent = `Sable Looks ${version}`.trim(); };
async function readVersion() {
    try {
        const res = await fetch(new URL('./manifest.json', import.meta.url), { cache: 'no-cache' });
        if (res.ok) version = String((await res.json()).version || '');
    } catch (e) { console.warn('[Sable Looks] version not read', e); }
    showVersion();
}

/** Draws everything under the panel's header. Called at start and again when the menu language changes. */
function drawShell() {
    const dangerBtn = (what, label) => `<button type="button" class="menu_button sl-danger-btn" data-danger="${what}" data-label="${esc(T(label))}">${esc(T(label))}</button>`;
    root.querySelector('.inline-drawer-content').innerHTML = `
  <div class="sl-stage"><div class="sl-stage-cap"></div><div class="sl-preview"></div><div class="sl-note"></div></div>
  <div class="sl-warn" hidden></div>
  <div class="sl-chips"></div>
  <div class="sl-addrow"><input class="text_pole sl-new" type="text" placeholder="${esc(T('tag name from your preset, e.g. plan'))}" maxlength="40"><button type="button" class="menu_button" data-act="add">${esc(T('+ Add tag'))}</button></div>
  <div class="sl-editor"></div>
  <div class="sl-foot"><button type="button" class="menu_button sl-main" data-act="apply">${esc(T('Saved'))}</button><button type="button" class="menu_button" data-act="del">${esc(T('Delete this tag'))}</button></div>
  <div class="sl-row sl-stack sl-lang"><label>${esc(T('Menu language'))}</label><select class="text_pole" data-ui="lang">${[['auto', T('Same as the tavern')], ['ru', 'Русский'], ['en', 'English']].map(([v, txt]) => `<option value="${v}" ${st.ui.lang === v ? 'selected' : ''}>${esc(txt)}</option>`).join('')}</select></div>
  ${group('Under the hood', `<ul class="sl-hood sl-full"></ul><p class="sl-hint sl-full">${esc(T('These are ordinary regex scripts. You can see them in the Regex extension after "Save & apply".'))}</p>`)}
  ${group('Danger zone', `<div class="sl-row sl-range sl-full"><label>${esc(T('Panel size'))}</label><input type="range" data-ui="fontSize" min="9" max="18" value="13"><output>13</output></div><p class="sl-hint sl-full">${esc(T('Makes this whole settings panel smaller or bigger: text, buttons and boxes. It does not touch your blocks in chat.'))}</p><p class="sl-hint sl-full">${esc(T('The buttons below reset at once. It cannot be undone.'))}</p><div class="sl-dangers sl-full">${dangerBtn('look', "Reset this tag's look")}${dangerBtn('tags', 'Remove all tags and their regexes')}${dangerBtn('all', 'Reset all settings')}</div>`, '', 'sl-danger')}
  <div class="sl-version"></div>`;
    showVersion();
    delArmed = false;
    armedLook = null;
    wire();
    applyUi();
    all(false);
}

async function init() {
    load();
    try { styleTools = await import('../../../chats.js'); if (!styleTools.encodeStyleTags) styleTools = null; } catch { styleTools = null; }
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!host) return;
    root = document.createElement('div');
    root.id = 'sable_looks';
    root.className = 'sl-settings';
    root.innerHTML = '<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>Sable Looks</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"></div></div>';
    host.appendChild(root);
    drawShell();
    readVersion();
    const c = ctx();
    c.eventSource?.on?.(c.eventTypes?.CHAT_CHANGED ?? c.event_types?.CHAT_CHANGED, () => { if (root.isConnected) renderPreview(); });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
