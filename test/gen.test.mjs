// Plain node test of the generator: node _test/gen.test.mjs
import assert from 'node:assert/strict';
import { DEF, buildScripts, applyDisplay, wideLabels } from '../gen.js';

const strip = html => html.replace(/<style>[\s\S]*?<\/style>/g, '');
const cells = html => [...strip(html).matchAll(/<div class="sl-[\w-]+-cell"(?: data-k="[^"]*")?><span class="sl-[\w-]+-k">(.*?)<\/span><span class="sl-[\w-]+-v">(.*?)<\/span><\/div>/g)].map(m => [m[1], m[2]]);
const tag = (name, s) => ({ name, s: { ...DEF, ...s } });

// 1. lines into cells, label : value, title skipped, prose outside untouched
{
    const t = tag('stats', { cells: true, cols: 3 });
    const text = 'Prose before: with a colon.\n<stats>Stats\nSTR: 17\nDEX: 13\n21:05 plain\nplain 21:05\n\nHP:199/210\nCON: 16</stats>\nProse after: also a colon.\nLast line.';
    const out = applyDisplay(t, text);
    assert.deepEqual(cells(out), [['STR', '17'], ['DEX', '13'], ['', '21:05 plain'], ['', 'plain 21:05'], ['HP', '199/210'], ['CON', '16']]);
    assert.match(strip(out), /<div class="sl-stats-title">Stats<\/div>/);
    assert.ok(out.startsWith('Prose before: with a colon.\n'), 'prose before is untouched');
    assert.ok(out.endsWith('\nProse after: also a colon.\nLast line.'), 'prose after is untouched');
    assert.equal(buildScripts(t).map(s => s.id).join(), 'sable-looks-stats-cells,sable-looks-stats-show');
}
// 2. two blocks in one message, a closed block must not leak cells into the text after it
{
    const t = tag('stats', { cells: true });
    const out = applyDisplay(t, '<stats>One\nA: 1</stats>\nBetween: text\n<stats>Two\nB: 2\nC: 3</stats>\nTail: text');
    assert.deepEqual(cells(out), [['A', '1'], ['B', '2'], ['C', '3']]);
    assert.ok(out.includes('\nBetween: text\n') && out.endsWith('\nTail: text'));
}
// 3. one-line block split by |, no title
{
    const t = tag('info', { cells: true, pipe: true, titleOn: false, cols: 4 });
    const out = applyDisplay(t, '<info>12.10.24 | Fr | OLD LIBRARY | Weather: 9°C | 21:05</info>\nA | B outside');
    assert.deepEqual(cells(out), [['', '12.10.24'], ['', 'Fr'], ['', "OLD LIBRARY"], ['Weather', '9°C'], ['', '21:05']]);
    assert.ok(out.endsWith('\nA | B outside'));
}
// 4. card: without cells the title and the next line sit on top; with cells only the title does, so every line is a cell
{
    const text = '<scene>\nForest glade\n21:05 · 9°C\nMoss: green\nRain</scene>';
    const plain = strip(applyDisplay(tag('scene', { mode: 'card' }), text));
    assert.match(plain, /<summary><div class="sl-scene-title">Forest glade<\/div><div class="sl-scene-line">21:05 · 9°C<\/div><\/summary><div class="sl-scene-rest">Moss: green\nRain<\/div>/);
    const out = strip(applyDisplay(tag('scene', { cells: true, mode: 'card', kv: false }), text));
    assert.match(out, /<summary><div class="sl-scene-title">Forest glade<\/div><\/summary>/);
    assert.deepEqual([...out.matchAll(/-v">(.*?)<\/span>/g)].map(m => m[1]), ['21:05 · 9°C', 'Moss: green', 'Rain']);
    const people = strip(applyDisplay(tag('STATS', { cells: true, mode: 'card', cellTap: true, cols: 1 }), '<STATS>\nState\nRen One: by the door\nMira: beside him\n</STATS>'));
    assert.deepEqual([...people.matchAll(/data-k="([^"]*)"/g)].map(m => m[1]), ['Ren One', 'Mira'], 'the first person is a cell too');
    const untitled = strip(applyDisplay(tag('scene', { cells: true, mode: 'card', titleOn: false, kv: false }), text));
    assert.match(untitled, /<summary><div class="sl-scene-line">Forest glade<\/div><\/summary>/);
    assert.deepEqual([...untitled.matchAll(/-v">(.*?)<\/span>/g)].map(m => m[1]), ['21:05 · 9°C', 'Moss: green', 'Rain']);
}
// 4b. a card with its own text on top: only that text shows, the whole block opens on tap
{
    const t = tag('mind', { mode: 'card', cardHead: 'label', label: 'Thoughts', titleOn: false });
    const out = strip(applyDisplay(t, 'Before.\n<mind>*One long thought.*\nSecond line.</mind>\nAfter.'));
    assert.match(out, /<details class="sl-mind-in"><summary><div class="sl-mind-title"><span>Thoughts<\/span><\/div><\/summary><div class="sl-mind-rest">\*One long thought\.\*\nSecond line\.<\/div><\/details>/);
    assert.ok(out.startsWith('Before.\n') && out.endsWith('\nAfter.'));
    const titled = strip(applyDisplay(tag('mind', { mode: 'card', cardHead: 'label', label: '' }), '<mind>Heading\nbody</mind>'));
    assert.match(titled, /<summary><div class="sl-mind-title"><span>mind<\/span><\/div><\/summary><div class="sl-mind-first">Heading<\/div><div class="sl-mind-rest">body<\/div>/);
    const cellsToo = strip(applyDisplay(tag('mind', { mode: 'card', cardHead: 'label', label: 'People', cells: true, titleOn: false }), '<mind>A: 1\nB: 2</mind>'));
    assert.deepEqual(cells(cellsToo), [['A', '1'], ['B', '2']]);
    assert.ok(!buildScripts(tag('mind', { mode: 'card', cardHead: 'label', label: '<b>x' }))[0].replaceString.includes('<b>x'), 'the text is escaped');
}
// 4c. the whole closed card takes the tap
{
    const css = buildScripts(tag('mind', { mode: 'card' }))[0].replaceString;
    assert.match(css, /\.sl-mind-in:not\(\[open\]\) > summary::before\{content:"";position:absolute;inset:-999px\}/);
    assert.match(css, /\.sl-mind-in\[open\] > summary::before\{/);
    assert.match(css, /\.sl-mind\{position:relative;overflow:hidden/, 'the box cuts the sheet to its own shape');
    assert.ok(!buildScripts(tag('mind', { mode: 'open' }))[0].replaceString.includes('summary::before'));
}
// 4d. fonts and a see-through picture
{
    const css = buildScripts(tag('mind', { font: 'Noto Sans, sans-serif', fontName: 'Pixel  Font"; } body{x:y', fontFile: '/user/files/a-1.woff2', img: '/user/files/p.png', imgAlpha: 40 }))[0].replaceString;
    assert.match(css, /@font-face\{font-family:"sl-font-mind";src:url\("\/user\/files\/a-1\.woff2"\);font-display:swap\}/);
    assert.match(css, /font-family:"sl-font-mind", "Pixel Font bodyxy", Noto Sans, sans-serif;/);
    assert.match(css, /\.sl-mind-img\{[^}]*opacity:0\.4\}/);
    const bad = buildScripts(tag('mind', { fontFile: 'https://x.test/f.woff2', font: 'x;} body{display:none' }))[0].replaceString;
    assert.ok(!bad.includes('@font-face') && !bad.includes('x.test') && !bad.includes('body{'), 'only a local font file, and no CSS in the font name');
    assert.ok(!buildScripts(tag('mind', { fontFile: '/user/files/evil.svg' }))[0].replaceString.includes('@font-face'));
    assert.match(buildScripts(tag('mind', { font: 'inherit' }))[0].replaceString, /font-family:inherit;/);
    assert.match(buildScripts(tag('mind', { img: '/user/files/p.png' }))[0].replaceString, /opacity:1\}/);
}
// 4e. crop of the picture inside the block: untouched knobs change nothing, a moved point and a zoom do
{
    const css = o => buildScripts(tag('mind', { pic: '/user/files/p.png', ...o }))[0].replaceString;
    assert.match(css({}), /\.sl-mind-pic\{[^}]*background:url\("\/user\/files\/p\.png"\) center\/cover no-repeat\}/);
    assert.ok(!css({}).includes('-pic::before'));
    assert.match(css({ picX: 20, picY: 80 }), /\.sl-mind-pic\{[^}]*\) 20% 80%\/cover no-repeat\}/);
    const z = css({ picZoom: 250, picX: 30, picY: 10 });
    assert.match(z, /\.sl-mind-pic\{[^}]*position:relative;overflow:hidden\}/);
    assert.match(z, /\.sl-mind-pic::before\{[^}]*\) 30% 10%\/cover no-repeat;transform:scale\(2\.5\);transform-origin:30% 10%\}/);
    assert.match(css({ picZoom: 9999, picX: -5, picY: 'x;}body{' }), /transform:scale\(4\);transform-origin:0% 0%\}/, 'values are clamped to numbers');
}
// 5. cells off: nothing changes in the old behaviour
{
    const t = tag('plan', {});
    assert.equal(buildScripts(t).length, 1);
    assert.match(strip(applyDisplay(t, '<plan>Plan\n1. A\n2. B</plan>')), /<div class="sl-plan-rest">1\. A\n2\. B<\/div>/);
}
// 6. fancy title
{
    const t = tag('stats', { titleAlign: 'center', titleOrn: '◈', titleRules: true, titleCaps: true });
    const sc = buildScripts(t)[0];
    assert.match(sc.replaceString, /<div class="sl-stats-title"><span class="sl-stats-orn">◈<\/span><span>\$1<\/span><span class="sl-stats-orn">◈<\/span><\/div>/);
    assert.match(sc.replaceString, /\.sl-stats-title::before,\.sl-stats-title::after\{content:""/);
    assert.match(sc.replaceString, /font-variant:small-caps/);
    assert.ok(!sc.replaceString.includes('://'), 'no address-like text in the CSS');
    assert.ok(!/\{\{/.test(sc.replaceString), 'no macro-like braces');
    const bad = buildScripts(tag('stats', { titleOrn: '<b>' }))[0];
    assert.ok(!bad.replaceString.includes('<b>'), 'unknown ornament is dropped');
}
// 7. a tag name with characters outside ASCII
{
    const t = tag('статы', { cells: true });
    assert.deepEqual(cells(applyDisplay(t, '<статы>Статы\nСила: 17</статы>')), [['Сила', '17']]);
}
// 8. sub-headings: "Name:" and "# Name" lines, with and without cells
{
    const t = tag('cast', { cells: true, heads: true, cols: 1 });
    const out = strip(applyDisplay(t, 'Before:\n<cast>Who is here\nRen:\nOutfit: travel cloak\nPosition: by the door\n## Mira\nOutfit: green coat\n</cast>\nAfter:'));
    assert.deepEqual([...out.matchAll(/-head">(.*?)<\/div>/g)].map(m => m[1]), ['Ren', 'Mira']);
    assert.deepEqual(cells(out), [['Outfit', 'travel cloak'], ['Position', 'by the door'], ['Outfit', 'green coat']]);
    assert.ok(out.startsWith('Before:\n') && out.endsWith('\nAfter:'), 'lines outside the tag are not headings');
    assert.equal(buildScripts(t).map(s => s.id.split('-').pop()).join(), 'heads,cells,show');
    const plain = strip(applyDisplay(tag('cast', { heads: true }), '<cast>Who\nRen:\nby the door\n</cast>'));
    assert.match(plain, /<div class="sl-cast-rest"><div class="sl-cast-head">Ren<\/div>by the door<\/div>/);
}
// 9. bars: 199/210 and 45% get a bar, dates and clock times do not
{
    const t = tag('stats', { cells: true, bars: true });
    const out = strip(applyDisplay(t, '<stats>Stats\nHP: 199/210\nInterest: 45%\nDate: 12/10/2024\nDay: 12.10.24\nTime: 21:05\nMana: 5.5 / 10 left\nZero: 3/0</stats>'));
    const bars = [...out.matchAll(/-v">([^<]*)<span class="sl-stats-bar" style="--v:([\d.]+);--m:([\d.]+)"><\/span><\/span>/g)].map(m => [m[1], m[2], m[3]]);
    assert.deepEqual(bars, [['199/210', '199', '210'], ['45%', '45', '100'], ['5.5 / 10 left', '5.5', '10']]);
    assert.equal((out.match(/-bar"/g) || []).length, 3);
    assert.equal(buildScripts(t).map(s => s.id.split('-').pop()).join(), 'cells,bars,pct,show');
    assert.equal(buildScripts(tag('stats', { bars: true })).length, 1, 'bars need cells');
}
// 10. label on top with a big value, full-width cells by label, the label is kept as an attribute
{
    const t = tag('dash', { cells: true, cellStyle: 'stack', bigSize: 30, wide: 'Location, Outfit ,  bad"]{}.x' });
    const sc = buildScripts(t).at(-1).replaceString;
    assert.match(sc, /\.sl-dash-cell\{flex-direction:column/);
    assert.match(sc, /\.sl-dash-v\{[^}]*font-size:30px/);
    assert.match(sc, /\.sl-dash-cell\[data-k="Location" i\]\{grid-column:1 \/ -1\}/);
    assert.match(sc, /\.sl-dash-cell\[data-k="Outfit" i\]/);
    assert.match(sc, /\.sl-dash-cell\[data-k="badx" i\]/);
    assert.deepEqual(wideLabels('Локация, Одежда'), ['Локация', 'Одежда']);
    assert.match(strip(applyDisplay(t, '<dash>Dash\nLocation: test room</dash>')), /<div class="sl-dash-cell" data-k="Location">/);
    assert.ok(!strip(applyDisplay(t, '<dash>Dash\nSay "hi": x</dash>')).includes('data-k="Say'), 'a label with a quote is not a label');
}
// 10b. cells as wide as their text
{
    const sc = buildScripts(tag('info', { cells: true, cellFit: 'fit', wide: 'Place', heads: true })).at(-1).replaceString;
    assert.match(sc, /\.sl-info-rest\{display:flex;flex-wrap:wrap/);
    assert.match(sc, /\.sl-info-cell\{[^}]*flex:1 1 auto/);
    assert.match(sc, /\.sl-info-cell\[data-k="Place" i\]\{flex-basis:100%\}/);
    assert.match(sc, /\.sl-info-head\{grid-column:1 \/ -1;flex:0 0 100%/);
}
// 10c. cells that open on tap: one script, a hidden tick box, cells without a label always show
{
    const t = tag('cast', { cells: true, cellTap: true, cols: 1 });
    const out = applyDisplay(t, '<cast>Who\nRen: by the door\nno label here</cast>');
    assert.match(out, /<label class="sl-cast-cell sl-cast-tap" data-k="Ren"><input type="checkbox" class="sl-cast-tog"><span class="sl-cast-k">Ren<\/span><span class="sl-cast-v">by the door<\/span><\/label>/);
    assert.match(out, /\.sl-cast-tog:not\(:checked\) ~ \.sl-cast-k:not\(:empty\) ~ \.sl-cast-v\{display:none\}/);
    assert.equal(buildScripts(t).map(s => s.id.split('-').pop()).join(), 'cells,show');
    assert.ok(!applyDisplay(tag('cast', { cells: true, cellTap: true, kv: false }), '<cast>Who\nRen: x</cast>').includes('<label'), 'without the label split there is nothing to tap');
}
// 11. corner stickers wrap the box, and only local picture paths are accepted
{
    const t = tag('scene', { stk1: '/user/files/a.png', stk1Pos: 'tl', stk1Size: 80, stk2: 'https://x.test/b.png', mode: 'fold' });
    const sc = buildScripts(t)[0].replaceString;
    assert.match(sc, /<details class="sl-scene-fold"><summary>scene<\/summary><div class="sl-scene-out"><div class="sl-scene">/);
    assert.match(sc, /<div class="sl-scene-stk1"><\/div><\/div><\/details>/);
    assert.ok(!sc.includes('stk2') && !sc.includes('x.test'), 'a picture from another site is dropped');
    assert.match(sc, /\.sl-scene-stk1\{[^}]*top:-24px;left:-8px/);
    assert.match(sc, /\.sl-scene-out\{position:relative;margin:34px 0 10px\}/);
}
// 12. a one-line block split by | with an emoji, a date and a clock time
{
    const t = tag('info', { cells: true, pipe: true, titleOn: false, cols: 3, bars: true, heads: true });
    const out = strip(applyDisplay(t, "<info>12.10.24 | Fr | OLD LIBRARY | ☁️ 9°C | 21:05</info>\n\nHe waits: quiet.\nA | B"));
    assert.deepEqual(cells(out), [['', '12.10.24'], ['', 'Fr'], ['', "OLD LIBRARY"], ['', '☁️ 9°C'], ['', '21:05']]);
    assert.ok(!out.includes('-bar') && !out.includes('-head'));
    assert.ok(out.endsWith('\n\nHe waits: quiet.\nA | B'));
}
console.log('gen tests ok');

// menu languages
{
    const { makeT, resolveLanguage, DICTIONARIES } = await import('../i18n.js');
    const ru = makeT('ru'), en = makeT('en');
    assert.equal(en('Saved'), 'Saved');
    assert.equal(ru('Saved'), 'Сохранено');
    assert.equal(ru('The model sees <{name}> only in the last {n} replies', { name: 'plan', n: 3 }), 'Модель видит <plan> только в последних ответах: 3');
    assert.equal(ru('a line nobody translated'), 'a line nobody translated');
    assert.equal(resolveLanguage('ru'), 'ru');
    assert.equal(resolveLanguage('auto', { localStorage: { getItem: () => 'ru-ru' } }), 'ru');
    assert.equal(resolveLanguage('auto', { localStorage: { getItem: () => '' }, navigator: { language: 'nl-NL' } }), 'en');
    // every {name} in an English line must also be in its translation
    for (const [k, v] of Object.entries(DICTIONARIES.ru)) assert.deepEqual((v.match(/\{\w+\}/g) || []).sort(), (k.match(/\{\w+\}/g) || []).sort(), k);
    console.log('language tests ok');
}

// "Take from the last reply" also finds blocks kept next to the reply text
{
    const { lastBlock } = await import('../gen.js');
    const chat = [
        { mes: 'a <plan>old</plan>' },
        { mes: 'text only', extra: { extblocks: '<side_q>\nline one\nline two\n</side_q>', display_text: 'text only\n<side_q>\nline one\nline two\n</side_q>' } },
        { mes: 'b <plan> new </plan>', extra: { display_text: 'b <shown>only here</shown>' } },
        { mes: 42 }, null,
    ];
    assert.equal(lastBlock(chat, 'plan'), 'new');
    assert.equal(lastBlock(chat, 'side_q'), 'line one\nline two');
    assert.equal(lastBlock(chat, 'SIDE_Q'), 'line one\nline two');
    assert.equal(lastBlock(chat, 'shown'), 'only here');
    assert.equal(lastBlock(chat, 'nothing'), '');
    assert.equal(lastBlock(chat, 'a.b'), '');
    assert.equal(lastBlock(undefined, 'plan'), '');
    assert.equal(lastBlock(chat, ''), '');
    console.log('last block tests ok');
}

// a ready block inside (a picture): nothing is cut into lines, a card opens on tap
{
    const { DEF, buildScripts, buildCss, applyDisplay } = await import('../gen.js');
    const inner = `<img\ndata-x-instruction='{"base":"Two people, 3 panels: a *train* window_one."}'\nsrc="/user/images/a.png"\n/>`;
    const text = `Prose.\n<pic_q>\n${inner}\n</pic_q>\nMore.`;
    const card = { name: 'pic_q', s: { ...DEF, raw: true, mode: 'card', label: 'Quality', cells: true, heads: true, bars: true, titleOn: true } };
    assert.deepEqual(buildScripts(card).map(x => x.id), ['sable-looks-pic_q-show']);
    const out = applyDisplay(card, text);
    assert.ok(out.includes(`<div class="sl-pic_q-rest">${inner}</div></details>`), 'the inside is whole');
    assert.ok(/<summary><div class="sl-pic_q-title">(<span[^>]*>.<\/span>)?<span>Quality<\/span>/.test(out), 'the button text is on top');
    assert.ok(!out.includes('class="sl-pic_q-first"') && !out.includes('class="sl-pic_q-line"'), 'no line is taken out');
    assert.ok(buildCss(card).includes('.sl-pic_q-rest img{'));
    const open = applyDisplay({ name: 'pic_q', s: { ...DEF, raw: true, label: '' } }, text);
    assert.ok(open.includes(`<div class="sl-pic_q-in"><div class="sl-pic_q-rest">${inner}</div></div>`), 'an open box holds only the inside');
    const fold = applyDisplay({ name: 'pic_q', s: { ...DEF, raw: true, mode: 'fold', label: 'Pics' } }, text);
    assert.ok(fold.includes('<summary>Pics</summary>') && fold.includes(inner));
    assert.ok(!buildCss({ name: 'pic_q', s: { ...DEF } }).includes('-rest img'), 'other tags get the same style as before');
    console.log('ready block tests ok');
}

// the reply names the tag before the real block: the block starts at the real opening, the mention stays as text
{
    const { DEF, buildScripts, applyDisplay } = await import('../gen.js');
    const block = '<stats>\nState\nOne: here\nTwo: there\n</stats>';
    const tag = { name: 'stats', s: { ...DEF, cells: true, heads: true } };
    const ticks = applyDisplay(tag, 'Prose.\nNow the `<stats>` block.\nSecond line: of prose.\n\n' + block);
    assert.ok(ticks.includes('Now the `<stats>` block.\nSecond line: of prose.\n\n<div class="sl-wrap">'), 'a tag in backticks is not an opening');
    assert.ok(!ticks.includes('`<div'), 'the look never starts inside backticks');
    assert.equal(ticks.match(/sl-stats-cell"/g).length, 2, 'only the lines of the real block become cells');
    const bare = applyDisplay(tag, 'I will add <stats> at the end.\nSecond line: of prose.\n\n' + block);
    assert.ok(bare.includes('I will add <stats> at the end.\nSecond line: of prose.\n\n<div class="sl-wrap">'), 'the last opening before the closing tag wins');
    assert.equal(applyDisplay(tag, block), applyDisplay(tag, 'x\n' + block).slice(2), 'a plain block looks the same as before');
    const two = applyDisplay(tag, block + '\nBetween.\n' + block);
    assert.equal(two.match(/<div class="sl-wrap">/g).length, 2, 'two blocks in one reply are both drawn');
    const cut = buildScripts({ name: 'stats', s: { ...DEF, model: 'cut' } }).find(x => x.promptOnly);
    const m = cut.findRegex.match(/^\/(.*)\/([a-z]*)$/s);
    assert.equal(('Keep `<stats>` this.\n' + block + '\nEnd.').replace(new RegExp(m[1], m[2]), ''), 'Keep `<stats>` this.\nEnd.', 'the prompt cut takes only the real block');
    assert.equal(applyDisplay(tag, 'Open <stats>\nnever: closed'), 'Open <stats>\nnever: closed', 'a tag that is never closed is left alone');
    console.log('named-before-the-block tests ok');
}
