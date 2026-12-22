// Pure generator: a tag's look -> ordinary regex scripts. No tavern imports here.

export const OWNER = 'sable-looks';
export const OLD_OWNERS = ['tag-looks'];
// Raise this when the generated regexes change: scripts saved by an earlier generation are then rewritten on load.
export const GENERATION = 5;

export const DEF = {
    mode: 'open', label: '', cardHead: 'lines', raw: false, bg1: '#1d1a2e', grad: false, bg2: '#3a2a55', angle: 160, alpha: 100, radius: 14, bw: 1, bc: '#4a4466',
    shadow: 20, blur: 0, pad: 16, font: 'Georgia, serif', size: 15, color: '#e8d9cf', titleOn: true, titleUp: false, titleSize: 20,
    titleColor: '#ffffff', fontName: '', fontFile: '', img: '', imgAlpha: 100, fit: 'cover', dark: 40, pic: '', picPos: 'left', picSize: 64, picShape: 'round', picZoom: 100, picX: 50, picY: 50,
    titleAlign: 'left', titleOrn: 'none', titleRules: false, titleCaps: false,
    cells: false, cols: 2, cellBox: true, kv: true, pipe: false, heads: false, cellTap: false, cellFit: 'grid', cellStyle: 'row', bigSize: 26, bars: false, barColor: '#a78bfa', wide: '',
    stk1: '', stk1Pos: 'tl', stk1Size: 70, stk2: '', stk2Pos: 'br', stk2Size: 70, tex: 'none', fx: 'none', fxStr: 50, fxSpd: 50, fxColor: '#a78bfa', model: 'keep', depth: 3,
};

const svg = body => `url("data:image/svg+xml,%3Csvg xmlns='http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg' width='120' height='120'%3E${body}%3C/svg%3E")`;
const RAIN = svg("%3Cg stroke='white' stroke-width='1' stroke-linecap='round'%3E%3Cline x1='10' y1='6' x2='10' y2='36'/%3E%3Cline x1='46' y1='58' x2='46' y2='94'/%3E%3Cline x1='80' y1='18' x2='80' y2='46'/%3E%3Cline x1='104' y1='82' x2='104' y2='112'/%3E%3Cline x1='27' y1='88' x2='27' y2='114'/%3E%3Cline x1='63' y1='4' x2='63' y2='24'/%3E%3C/g%3E");
const SNOW = svg("%3Cg fill='white'%3E%3Ccircle cx='12' cy='14' r='2'/%3E%3Ccircle cx='50' cy='70' r='1.4'/%3E%3Ccircle cx='86' cy='30' r='2.4'/%3E%3Ccircle cx='104' cy='96' r='1.6'/%3E%3Ccircle cx='30' cy='104' r='1.2'/%3E%3Ccircle cx='68' cy='8' r='1'/%3E%3C/g%3E");

const TEX = {
    dots: 'radial-gradient(rgba(255,255,255,.14) 1px, transparent 1.6px) 0 0/12px 12px',
    grid: 'linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px) 0 0/16px 16px, linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px) 0 0/16px 16px',
    stripes: 'repeating-linear-gradient(135deg, rgba(255,255,255,.06) 0 6px, transparent 6px 14px)',
};

export const ORNAMENTS = ['◈', '✦', '❖', '✧', '—'];

export const cleanName =name => String(name || '').replace(/[<>/\s]/g, '').slice(0, 40);
const slug = name => name.replace(/[^a-zA-Z0-9_-]/g, c => 'u' + c.charCodeAt(0).toString(16));
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hex = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000';
const rgba = (h, a) => { const n = parseInt(hex(h).slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const num = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || 0));
// A picture address may only be a path on this tavern: no scheme, no quotes, no brackets.
const safeImg = v => /^\/[\w\-./%]+$/.test(v || '') ? v : '';
// The same for a font file, and only the four font formats.
const safeFont = v => /^\/[\w\-./%]+\.(ttf|otf|woff2?)$/i.test(v || '') ? v : '';
/** A font name typed by hand: letters, digits, spaces, dashes. */
export const cleanFontName = v => String(v || '').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60);

const hasStickers = s => ['stk1', 'stk2'].some(k => safeImg(s[k]));
/** Labels of the cells that take a whole row: plain words only, so they are safe inside a CSS selector. */
export const wideLabels = text => String(text || '').split(',').map(x => x.replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 12);

/** CSS for one tag. Class names get a prefix from the tavern on both sides, so plain classes are fine. */
/** The settings of a tag. With a ready block inside (a picture, say) nothing is cut into lines, so the line options are off. */
const look = tag => {
    const s = { ...DEF, ...tag.s };
    return s.raw ? { ...s, cells: false, heads: false, bars: false, cardHead: 'label' } : s;
};

export function buildCss(tag) {
    const s = look(tag), c = '.sl-' + slug(tag.name);
    const a = num(s.alpha, 0, 100) / 100;
    const bg = s.grad ? `linear-gradient(${num(s.angle, 0, 360)}deg, ${rgba(s.bg1, a)}, ${rgba(s.bg2, a)})` : rgba(s.bg1, a);
    const sh = num(s.shadow, 0, 60), blur = num(s.blur, 0, 20);
    const fxo = num(s.fxStr, 0, 100) / 100, fxd = +(0.25 + (100 - num(s.fxSpd, 0, 100)) / 100 * 2.2).toFixed(2);
    const img = safeImg(s.img), dark = num(s.dark, 0, 90) / 100;
    const out = [];
    // The font: the user's own file first, then a font they named, then the choice from the list.
    const fontFile = safeFont(s.fontFile), fontName = cleanFontName(s.fontName), ownFont = 'sl-font-' + slug(tag.name);
    const family = (fontFile ? `"${ownFont}", ` : '') + (fontName ? `"${fontName}", ` : '') + (String(s.font).replace(/[^\w ,-]/g, '') || 'inherit');
    if (fontFile) out.push(`@font-face{font-family:"${ownFont}";src:url("${fontFile}");font-display:swap}`);
    out.push(`${c}{position:relative;overflow:hidden;margin:10px 0;isolation:isolate;line-height:1.45;white-space:normal;`
        + `background:${bg};border-radius:${num(s.radius, 0, 40)}px;border:${num(s.bw, 0, 6)}px solid ${hex(s.bc)};padding:${num(s.pad, 4, 40)}px;`
        + `box-shadow:0 ${Math.round(sh / 5)}px ${sh}px rgba(0,0,0,${sh ? .45 : 0});`
        + (blur ? `backdrop-filter:blur(${blur}px);-webkit-backdrop-filter:blur(${blur}px);` : '')
        + `font-family:${family};font-size:${num(s.size, 10, 28)}px;color:${hex(s.color)}}`);
    out.push(`${c}-lay{position:absolute;inset:0;pointer-events:none;z-index:-1}`);
    out.push(`${c}-in{position:relative}`);
    const centre = s.titleAlign === 'center', fancy = centre || s.titleRules || ORNAMENTS.includes(s.titleOrn);
    out.push(`${c}-title{font-weight:700;line-height:1.15;margin-bottom:${fancy ? 8 : 4}px;font-size:${num(s.titleSize, 12, 40)}px;color:${hex(s.titleColor)}`
        + (s.titleUp ? ';text-transform:uppercase' : '') + (s.titleCaps ? ';font-variant:small-caps;letter-spacing:.08em' : '')
        + (fancy ? `;display:flex;align-items:center;gap:.5em;justify-content:${centre ? 'center' : 'flex-start'}` : '') + '}');
    if (s.titleRules) out.push(`${centre ? `${c}-title::before,` : ''}${c}-title::after{content:"";flex:1 1 0;height:1px;background:currentColor;opacity:.35}`);
    if (ORNAMENTS.includes(s.titleOrn)) out.push(`${c}-orn{font-size:.7em;opacity:.75}`);
    out.push(`${c}-line,${c}-rest{white-space:pre-wrap}`);
    out.push(`${c}-title:empty,${c}-line:empty,${c}-rest:empty{display:none}`);
    // A ready block inside: line breaks of the source mean nothing, and a picture never sticks out of the box.
    if (s.raw) out.push(`${c}-rest{white-space:normal}`, `${c}-rest img{display:block;max-width:100%;height:auto;margin:0 auto;border-radius:8px}`, `${c}-rest img + img{margin-top:8px}`);
    if (s.cells) {
        const fit = s.cellFit === 'fit';
        // Equal columns, or cells as wide as their text that fill each row.
        out.push(fit ? `${c}-rest{display:flex;flex-wrap:wrap;gap:6px;white-space:normal}`
            : `${c}-rest{display:grid;grid-template-columns:repeat(${num(s.cols, 1, 4)},minmax(0,1fr));gap:6px;white-space:normal}`);
        // When a label and its value do not fit side by side, the value drops under the label instead of breaking mid-word.
        out.push(`${c}-cell{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;align-content:center;gap:0 8px;min-width:0;${fit ? 'flex:1 1 auto;max-width:100%;' : ''}`
            + (s.cellBox ? `padding:5px 8px;border:1px solid ${rgba(s.bc, .9)};border-radius:8px;background:rgba(255,255,255,.05)}` : 'padding:2px 0}'));
        out.push(`${c}-k{flex:0 0 auto;max-width:100%;font-weight:600;font-size:.85em;letter-spacing:.06em;text-transform:uppercase;opacity:.8;overflow-wrap:break-word}`);
        out.push(`${c}-v{flex:1 1 auto;max-width:100%;text-align:right;overflow-wrap:break-word}`);
        out.push(`${c}-k:empty{display:none}`);
        out.push(`${c}-k:empty + ${c}-v{text-align:${s.cellBox ? 'center' : 'left'}}`);
        if (s.cellStyle === 'stack') {
            out.push(`${c}-cell{flex-direction:column;flex-wrap:nowrap;justify-content:flex-start;align-items:stretch}`);
            out.push(`${c}-v{flex:0 0 auto;text-align:left;font-size:${num(s.bigSize, 14, 48)}px;line-height:1.15;font-weight:600}`);
            // A cell without a label is plain text: it keeps the normal size.
            out.push(`${c}-k:empty + ${c}-v{text-align:left;font-size:1em;line-height:inherit;font-weight:inherit}`);
        }
        if (s.cellTap && s.kv) {
            // Tap a cell to open it: a hidden tick box inside the cell remembers the state, no script needed.
            // A cell without a label has nothing to tap on, so its text always shows.
            out.push(`${c}-tog{display:none}`);
            out.push(`${c}-tap{cursor:pointer}`);
            out.push(`${c}-tap > ${c}-k:not(:empty)::after{content:"";display:inline-block;margin-left:.6em;width:.4em;height:.4em;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-.2em) rotate(45deg);transition:transform .2s;opacity:.7}`);
            out.push(`${c}-tog:checked ~ ${c}-k:not(:empty)::after{transform:translateY(.05em) rotate(225deg)}`);
            out.push(`${c}-tog:not(:checked) ~ ${c}-k:not(:empty) ~ ${c}-v{display:none}`);
        }
        for (const label of wideLabels(s.wide)) out.push(`${c}-cell[data-k="${label}" i]{${fit ? 'flex-basis:100%' : 'grid-column:1 / -1'}}`);
        if (s.bars) {
            out.push(`${c}-bar{display:block;height:6px;margin-top:4px;border-radius:99px;overflow:hidden;background:rgba(255,255,255,.15)}`);
            out.push(`${c}-bar::before{content:"";display:block;height:100%;max-width:100%;border-radius:inherit;width:calc(var(--v) / var(--m) * 100%);background:${hex(s.barColor)}}`);
            out.push(`${c}-cell:has(${c}-bar) ${c}-v{flex-basis:100%}`);
        }
    }
    if (s.heads) {
        out.push(`${c}-head{grid-column:1 / -1;flex:0 0 100%;display:flex;align-items:center;gap:.6em;margin-top:4px;font-size:.85em;font-variant:small-caps;letter-spacing:.08em;opacity:.75;white-space:normal}`);
        out.push(`${c}-head::after{content:"";flex:1 1 0;height:1px;background:currentColor;opacity:.3}`);
    }
    for (const k of ['stk1', 'stk2']) {
        const p = safeImg(s[k]);
        if (!p) continue;
        const size = num(s[k + 'Size'], 24, 160), up = Math.round(size * .3), pos = String(s[k + 'Pos']);
        out.push(`${c}-${k}{position:absolute;z-index:2;pointer-events:none;width:${size}px;height:${size}px;`
            + `${pos[0] === 'b' ? 'bottom' : 'top'}:-${up}px;${pos[1] === 'r' ? 'right' : 'left'}:-8px;background:url("${p}") center/contain no-repeat}`);
    }
    if (hasStickers(s)) {
        const off = pick => Math.max(0, ...['stk1', 'stk2'].filter(k => safeImg(s[k]) && pick(String(s[k + 'Pos']))).map(k => Math.round(num(s[k + 'Size'], 24, 160) * .3)));
        out.push(`${c}-out{position:relative;margin:${10 + off(p => p[0] !== 'b')}px 0 ${10 + off(p => p[0] === 'b')}px}`);
        out.push(`${c}-out > ${c}{margin:0}`);
    }
    const fit = { cover: 'center/cover no-repeat', contain: 'center/contain no-repeat', tile: '0 0/auto repeat' }[s.fit] || 'center/cover no-repeat';
    if (img) out.push(`${c}-img{background:linear-gradient(rgba(0,0,0,${dark}),rgba(0,0,0,${dark})), url("${img}") ${fit};opacity:${num(s.imgAlpha, 5, 100) / 100}}`);
    if (TEX[s.tex]) out.push(`${c}-tex{background:${TEX[s.tex]}}`);
    const pic = safeImg(s.pic);
    if (pic) {
        const size = num(s.picSize, 24, 200), top = s.picPos === 'top';
        const round = { square: '0', round: '12px', circle: top ? '12px' : '50%' }[s.picShape] || '12px';
        out.push(`${c}-flex{display:flex;gap:12px;align-items:flex-start;flex-direction:${top ? 'column' : s.picPos === 'right' ? 'row-reverse' : 'row'}}`);
        out.push(`${c}-main{flex:1 1 auto;min-width:0${top ? ';width:100%' : ''}}`);
        // Which part of the picture shows: a point to keep in view, and a zoom towards that point.
        const zoom = num(s.picZoom ?? 100, 100, 400), px = num(s.picX ?? 50, 0, 100), py = num(s.picY ?? 50, 0, 100);
        const at = px === 50 && py === 50 ? 'center' : `${px}% ${py}%`, box = `flex:0 0 auto;width:${top ? '100%' : size + 'px'};height:${size}px;border-radius:${round}`;
        if (zoom > 100) {
            out.push(`${c}-pic{${box};position:relative;overflow:hidden}`);
            out.push(`${c}-pic::before{content:"";position:absolute;inset:0;background:url("${pic}") ${at}/cover no-repeat;transform:scale(${zoom / 100});transform-origin:${at}}`);
        } else out.push(`${c}-pic{${box};background:url("${pic}") ${at}/cover no-repeat}`);
    }
    if (s.mode === 'card') {
        out.push(`${c}-in > summary{display:block;list-style:none;cursor:pointer;position:relative;padding-right:28px}`);
        out.push(`${c}-in > summary::-webkit-details-marker{display:none}`);
        out.push(`${c}-in > summary::after{content:"";position:absolute;right:4px;bottom:8px;width:9px;height:9px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);transition:transform .2s}`);
        out.push(`${c}-in[open] > summary::after{transform:rotate(225deg)}`);
        out.push(`${c}-in > ${c}-rest{margin-top:8px}`);
        // The whole closed card is the button, not just its line of text: an unseen sheet over the box takes the tap.
        // The box cuts it to its own shape. Once open, only a strip around the top line closes it, so cells inside stay tappable.
        out.push(`${c}-in:not([open]) > summary::before{content:"";position:absolute;inset:-999px}`);
        out.push(`${c}-in[open] > summary::before{content:"";position:absolute;left:-999px;right:-999px;top:-14px;bottom:-6px}`);
        // A card with its own text on top: that text looks like the title, and the block's own title goes inside.
        if (s.cardHead === 'label') out.push(`${c}-in > summary > ${c}-title{margin-bottom:0}`, `${c}-in > ${c}-first{font-weight:700;margin-top:8px}`, `${c}-first:empty{display:none}`);
    }
    if (s.mode === 'fold') {
        out.push(`${c}-fold > summary{display:inline-flex;gap:14px;align-items:center;list-style:none;cursor:pointer;background:rgba(127,127,127,.18);padding:9px 16px;border-radius:10px;font-size:14px}`);
        out.push(`${c}-fold > summary::-webkit-details-marker{display:none}`);
        out.push(`${c}-fold > summary::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-bottom:3px}`);
        out.push(`${c}-fold[open] > summary::after{transform:rotate(225deg);margin-bottom:-3px}`);
    }
    if (s.fx === 'rain' || s.fx === 'snow') {
        const pic = s.fx === 'rain' ? RAIN : SNOW, k = s.fx === 'rain' ? 1 : 6;
        out.push(`${c}-fx{opacity:${fxo}}`);
        out.push(`${c}-fx::before,${c}-fx::after{content:"";position:absolute;inset:-60%;background-image:${pic}${s.fx === 'rain' ? ';transform:rotate(14deg)' : ''}}`);
        out.push(`${c}-fx::before{background-size:120px 120px;animation:sl-fall120 ${+(fxd * k).toFixed(2)}s linear infinite}`);
        out.push(`${c}-fx::after{background-size:84px 84px;opacity:.55;animation:${s.fx === 'rain' ? 'sl-fall84' : 'sl-drift84'} ${+(fxd * k * 1.4).toFixed(2)}s linear infinite}`);
        out.push('@keyframes sl-fall120{to{background-position:0 120px} }');
        out.push('@keyframes sl-fall84{to{background-position:0 84px} }');
        out.push('@keyframes sl-drift84{to{background-position:42px 84px} }');
    }
    if (s.fx === 'shimmer') {
        out.push(`${c}-fx{opacity:${fxo}}`);
        out.push(`${c}-fx::before{content:"";position:absolute;inset:0;background:linear-gradient(110deg, transparent 40%, rgba(255,255,255,.55) 50%, transparent 60%);background-size:300% 100%;animation:sl-shim ${+(fxd * 3).toFixed(2)}s ease-in-out infinite}`);
        out.push('@keyframes sl-shim{from{background-position:130% 0} to{background-position:-30% 0} }');
    }
    if (s.fx === 'glow') {
        const g = hex(s.fxColor), r = Math.round(6 + fxo * 40), kf = 'sl-glow-' + slug(tag.name);
        out.push(`${c}{animation:${kf} ${+(fxd * 2.5).toFixed(2)}s ease-in-out infinite}`);
        out.push(`@keyframes ${kf}{0%{box-shadow:0 0 4px ${g}} 50%{box-shadow:0 0 ${r}px ${g}} 100%{box-shadow:0 0 4px ${g}} }`);
    }
    return out.join('\n');
}

/**
 * The lines at the top of a block that are not part of its body: the title, and for a card the line shown next to it.
 * A card whose lines are cells keeps only the title up there, so every line (every character, say) is a cell.
 * Without a title it still needs one line to tap on.
 */
function headLines(s) {
    const out = [];
    if (s.raw) return out;
    if (s.titleOn) out.push('title');
    if (s.mode === 'card' && s.cardHead !== 'label' && !(s.cells && s.titleOn)) out.push('line');
    return out;
}

/**
 * The opening tag of a real block, as a regex piece. A reply can name the tag before the block itself
 * ("…and then the stats tag", with the tag in backticks): a tag written in backticks is not an opening, and neither
 * is one followed by another opening before the closing tag. Starting a block at such a mention would put the whole
 * look inside the backticks, and the chat would show it as code.
 * `reach` is for the line scripts, which use this piece inside a look back and ask at every line: it limits how far
 * the closing tag is looked for. A look back is read from right to left, so there the check stands before the tag:
 * that way it runs only where the tag really is, not at every character on the way.
 */
function opening(n, reach) {
    const closes = `(?:(?!<${n}>)[\\s\\S])${reach ? `{0,${reach}}?` : '*?'}<\\/${n}>`;
    return '(?<!`)' + (reach ? `(?=<${n}>${closes})<${n}>` : `<${n}>(?=${closes})`);
}

/** How the inside of the tag is cut into pieces, and the HTML that receives them. */
function shape(tag) {
    const s = look(tag), n = reEsc(tag.name), c = 'sl-' + slug(tag.name);
    const stop = `(?!<\\/${n}>)`;
    const LINE = `((?:${stop}[^\\n])*)`, REST = `((?:${stop}[\\s\\S])*?)`;
    const parts = [];
    parts.push(...headLines(s), 'rest');
    // A title line is taken whole and never handed back piece by piece ("(?=(X))\1" is how a JS regex says that),
    // and nothing is tried at all unless the closing tag exists. Without these two, a tag that was opened and never
    // closed, followed by long lines, would freeze the page.
    const groups = parts.map((p, i) => p === 'rest' ? REST : `(?=${LINE})\\${i + 1}`).join('\\n?');
    const find = `/${opening(n)}\\s*${groups}\\s*<\\/${n}>/gi`;
    const orn = ORNAMENTS.includes(s.titleOrn) ? `<span class="${c}-orn">${s.titleOrn}</span>` : '';
    const g = p => {
        const i = parts.indexOf(p);
        if (i < 0) return '';
        if (p === 'title' && orn) return `<div class="${c}-title">${orn}<span>$${i + 1}</span>${orn}</div>`;
        return `<div class="${c}-${p}">$${i + 1}</div>`;
    };
    let lays = '';
    if (safeImg(s.img)) lays += `<div class="${c}-lay ${c}-img"></div>`;
    if (TEX[s.tex]) lays += `<div class="${c}-lay ${c}-tex"></div>`;
    if (['rain', 'snow', 'shimmer'].includes(s.fx)) lays += `<div class="${c}-lay ${c}-fx"></div>`;
    const own = s.mode === 'card' && s.cardHead === 'label';
    const ownHead = `<div class="${c}-title">${orn}<span>${esc(s.label || tag.name)}</span>${orn}</div>`;
    const first = parts.includes('title') ? `<div class="${c}-first">$${parts.indexOf('title') + 1}</div>` : '';
    const inner = own
        ? `<details class="${c}-in"><summary>${ownHead}</summary>${first}${g('rest')}</details>`
        : s.mode === 'card'
        ? `<details class="${c}-in"><summary>${g('title')}${g('line')}</summary>${g('rest')}</details>`
        : `<div class="${c}-in">${s.raw && s.titleOn && String(s.label).trim() ? ownHead : g('title')}${g('rest')}</div>`;
    const withPic = safeImg(s.pic) ? `<div class="${c}-flex"><div class="${c}-pic"></div><div class="${c}-main">${inner}</div></div>` : inner;
    let body = `<div class="${c}">${lays}${withPic}</div>`;
    if (hasStickers(s)) body = `<div class="${c}-out">${body}${['stk1', 'stk2'].filter(k => safeImg(s[k])).map(k => `<div class="${c}-${k}"></div>`).join('')}</div>`;
    if (s.mode === 'fold') body = `<details class="${c}-fold"><summary>${esc(s.label || tag.name)}</summary>${body}</details>`;
    return { find, body };
}

/**
 * Turns every line of the tag's body into a cell, before the look script wraps the whole block.
 * It only touches lines that sit after an opening tag with no closing tag in between, and skips the title lines.
 */
function cellsScript(tag) {
    const s = { ...DEF, ...tag.s }, n = reEsc(tag.name), c = 'sl-' + slug(tag.name);
    const stop = `(?!<\\/${n}>)`;
    const body = `(?:${stop}[^\\n${s.pipe ? '|' : ''}])+?`;
    const label = s.kv ? `(?:([^:\\n|<"\\d\\s][^:\\n|<"]{0,39}?)[ \\t]*(?!(?<=\\d):\\d):[ \\t]*(?=\\S))?` : '';
    const end = `[ \\t]*(?:${s.pipe ? '\\|[ \\t]*|' : ''}\\n|(?=<\\/${n}>))`;
    return {
        ...base(tag, 'cells'), scriptName: `Sable Looks: <${tag.name}> lines into cells`, markdownOnly: true, promptOnly: false,
        // A line that an earlier script already turned into a heading is left alone.
        findRegex: `/${inside(tag, s.pipe ? '(?:^|\\|)' : '^')}(?=\\S)(?!<div class="sl-)${label}(${body})${end}/gim`,
        replaceString: s.kv && s.cellTap
            ? `<label class="${c}-cell ${c}-tap" data-k="$1"><input type="checkbox" class="${c}-tog"><span class="${c}-k">$1</span><span class="${c}-v">$2</span></label>`
            : s.kv
            ? `<div class="${c}-cell" data-k="$1"><span class="${c}-k">$1</span><span class="${c}-v">$2</span></div>`
            : `<div class="${c}-cell"><span class="${c}-v">$1</span></div>`,
    };
}

/** Lines further than this from their opening tag are left as plain text. Tracker blocks are far shorter. */
const BLOCK_REACH = 3000;

/** "We are inside this tag, past its title lines, at the start of a piece": a lookbehind shared by the line scripts. */
function inside(tag, start) {
    const s = { ...DEF, ...tag.s }, n = reEsc(tag.name);
    const stop = `(?!<\\/${n}>)`;
    const skip = headLines(s).length;
    // Title lines, the same way the look script cuts them: the first starts at the first non-space, the next is the line after it.
    // Each has exactly one way to match. A pattern that can split a line in many ways makes long messages very slow.
    const line = `(?:${stop}[^\\n])*\\n`;
    const header = skip ? `(?=\\S)${line.repeat(skip)}` : '';
    // The look back stops after BLOCK_REACH characters, so the work per message stays small however long the message is.
    return `(?<=${opening(n, 2 * BLOCK_REACH)}\\s*${header}(?:(?:${stop}[\\s\\S]){0,${BLOCK_REACH}}?${start})?[ \\t]*)`;
}

/** A line like "Attributes:" or "# Attributes" becomes a small heading. Runs before the cells script. */
function headsScript(tag) {
    const s = { ...DEF, ...tag.s }, n = reEsc(tag.name), c = 'sl-' + slug(tag.name);
    // With cells on the line break stays, so the next line still starts a line for the cells script.
    const end = `[ \\t]*(?:${s.cells ? '(?=\\n)' : '\\n'}|(?=<\\/${n}>))`;
    return {
        ...base(tag, 'heads'), scriptName: `Sable Looks: <${tag.name}> sub-headings`, markdownOnly: true, promptOnly: false,
        findRegex: `/${inside(tag, '^')}(?:#{1,6}[ \\t]*([^\\n<|#][^\\n<|]*?)|([^:\\n<|"\\d\\s][^:\\n<|"]{0,39}?)[ \\t]*:)${end}/gim`,
        replaceString: `<div class="${c}-head">$1$2</div>`,
    };
}

/** "199/210" and "45%" inside a cell's value get a bar under them. Run after the cells script. */
function barScripts(tag) {
    const c = 'sl-' + slug(tag.name), N = '\\d+(?:\\.\\d+)?';
    const open = `(<span class="${c}-v">)`, close = '(<\\/span>)';
    const bar = (v, m) => `<span class="${c}-bar" style="--v:${v};--m:${m}"></span>`;
    return [
        { ...base(tag, 'bars'), scriptName: `Sable Looks: <${tag.name}> bars for 199/210`, markdownOnly: true, promptOnly: false,
            findRegex: `/${open}([^<]*?(?<![\\d.\\/])(${N})[ \\t]*\\/[ \\t]*(0*[1-9]\\d*(?:\\.\\d+)?)(?![\\d.\\/])[^<]*)${close}/g`, replaceString: `$1$2${bar('$3', '$4')}$5` },
        { ...base(tag, 'pct'), scriptName: `Sable Looks: <${tag.name}> bars for 45%`, markdownOnly: true, promptOnly: false,
            findRegex: `/${open}([^<]*?(?<![\\d.])(${N})[ \\t]*%[^<]*)${close}/g`, replaceString: `$1$2${bar('$3', '100')}$4` },
    ];
}

const base = (tag, kind) => ({
    id: `${OWNER}-${slug(tag.name)}-${kind}`, owner: OWNER, trimStrings: [], placement: [2], disabled: false,
    runOnEdit: true, substituteRegex: 0, minDepth: null, maxDepth: null,
});

/** The ordinary regex scripts for one tag: one for the chat display, and one for the prompt when the model must not see it. */
export function buildScripts(tag) {
    const s = look(tag), n = reEsc(tag.name), out = [];
    const whole = `/${opening(n)}[\\s\\S]*?<\\/${n}>\\s*/gi`;
    if (s.mode === 'hide') {
        out.push({ ...base(tag, 'show'), scriptName: `Sable Looks: <${tag.name}> hidden in chat`, findRegex: whole, replaceString: '', markdownOnly: true, promptOnly: false });
    } else {
        const { find, body } = shape(tag);
        if (s.heads) out.push(headsScript(tag));
        if (s.cells) out.push(cellsScript(tag));
        if (s.cells && s.bars) out.push(...barScripts(tag));
        out.push({ ...base(tag, 'show'), scriptName: `Sable Looks: <${tag.name}> look`, findRegex: find,
            replaceString: `<div class="sl-wrap"><style>${buildCss(tag).replace(/\n/g, ' ')}</style>${body}</div>`, markdownOnly: true, promptOnly: false });
    }
    if (s.model !== 'keep') {
        out.push({ ...base(tag, 'cut'), scriptName: `Sable Looks: <${tag.name}> cut from prompt`, findRegex: whole, replaceString: '', markdownOnly: false, promptOnly: true,
            minDepth: s.model === 'depth' ? 2 * num(s.depth, 1, 50) : null });
    }
    return out;
}

/** Runs the display script on a text the way the regex engine would (for the preview). */
export function applyDisplay(tag, text) {
    for (const sc of buildScripts(tag).filter(x => x.markdownOnly)) {
        const m = sc.findRegex.match(/^\/(.*)\/([a-z]*)$/s);
        text = text.replace(new RegExp(m[1], m[2]), (...a) => sc.replaceString.replace(/\$(\d+)/g, (_, i) => typeof a[+i] === 'string' ? a[+i] : ''));
    }
    return text;
}

/** Last time this tag was written in a chat, or nothing. Looks at the reply text and at blocks
 *  that another extension keeps next to it (shown text, extra blocks). */
export function lastBlock(chat, name) {
    const n = String(name || '').replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');
    if (!n) return '';
    // Two plain searches and a trim. One pattern for the whole block retries every blank after a tag that was never
    // closed, and a few thousand of them freeze the page.
    const open = new RegExp(`<${n}>`, 'i'), close = new RegExp(`<\\/${n}>`, 'i');
    const list = Array.isArray(chat) ? chat : [];
    for (let i = list.length - 1; i >= 0; i--) {
        const m = list[i];
        for (const text of [m?.mes, m?.extra?.extblocks, m?.extra?.display_text]) {
            const from = typeof text === 'string' && text.match(open);
            if (!from) continue;
            const rest = text.slice(from.index + from[0].length), end = rest.search(close);
            const inside = end < 0 ? '' : rest.slice(0, end).trim();
            if (inside) return inside;
        }
    }
    return '';
}
