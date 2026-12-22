// Times every generated regex on long chat messages. Usage: node test/perf.mjs [--check]
// A regex that can match a line in many ways, or looks back without a limit, freezes a phone on a long chat.
import { DEF, buildScripts, lastBlock } from '../gen.js';

const para = n => Array.from({ length: n }, (_, i) => 'word' + (i % 17) + (i % 9 === 0 ? ', and then: more | or' : '')).join(' ') + '.';
const looks = [
    { name: 'STATS', s: { ...DEF, cells: true, pipe: true, heads: true, bars: true, mode: 'card' } },
    { name: 'STATS', s: { ...DEF, cells: true, cols: 1, kv: false, pipe: true } },
    { name: 'STATS', s: { ...DEF } },
    { name: 'STATS', s: { ...DEF, mode: 'card' } },
    { name: 'STATS', s: { ...DEF, mode: 'hide', model: 'cut' } },
    { name: 'info', s: { ...DEF, titleOn: false, cells: true, cellFit: 'fit', heads: true, bars: true } },
    { name: 'absent', s: { ...DEF, cells: true, pipe: true, heads: true } },
];

function slowest(message) {
    let slow = 0, id = '';
    for (const t of looks) {
        for (const sc of buildScripts(t)) {
            const m = sc.findRegex.match(/^\/(.*)\/([a-z]*)$/s);
            const t0 = performance.now();
            message.replace(new RegExp(m[1], m[2]), '');
            const ms = performance.now() - t0;
            if (ms > slow) { slow = ms; id = sc.id; }
        }
    }
    return [slow, id];
}

let worst = 0;
const report = (label, message) => {
    const [ms, id] = slowest(message);
    worst = Math.max(worst, ms);
    console.log(label.padEnd(44), String(message.length).padStart(7), 'chars  slowest', ms.toFixed(1).padStart(7), 'ms', id);
};

// an ordinary reply: a few KB, a block at the top and one at the bottom
report('ordinary reply', "<info>12.10.24 | Fr | SOME PLACE | 9°C | 21:05</info>\n\n" + Array.from({ length: 6 }, () => para(70)).join('\n\n') + "\n\n<STATS>\nState\nName One: " + para(30) + "\nName Two: " + para(25) + "\n</STATS>");
for (const [paras, words] of [[14, 110], [60, 110], [400, 12], [8, 900]]) {
    const prose = Array.from({ length: paras }, () => para(words)).join('\n\n');
    report(`long: ${paras} paragraphs of ${words} words`, "<info>12.10.24 | Fr | SOME PLACE | 9°C | 21:05</info>\n\n" + prose + "\n\n<STATS>\nState\nName One: " + para(30) + "\nName Two: " + para(25) + "\n</STATS>\n" + prose.slice(0, 2000));
}
// a tag that is opened and never closed, followed by long lines: every regex must give up quickly
report('tag never closed, long lines', '<STATS>' + para(900) + '\n' + para(900) + '\n\n' + Array.from({ length: 10 }, () => para(300)).join('\n'));
report('tag never closed, one endless line', '<STATS>' + para(4000));

// "Add tag" and "Take from the last reply" look for the tag in every message of the chat: here none of them closes it
const open = [`<STATS>${' '.repeat(50000)}x`, `<STATS>${' \n'.repeat(25000)}x`, '<STATS>\n'.repeat(6000)];
const t0 = performance.now();
lastBlock(Array.from({ length: 30 }, (_, i) => ({ mes: open[i % 3] })), 'STATS');
const search = performance.now() - t0;
worst = Math.max(worst, search);
console.log('tag never closed, blanks: search in the chat'.padEnd(44), String(30 * 50000).padStart(7), 'chars  slowest', search.toFixed(1).padStart(7), 'ms lastBlock');

console.log('worst:', worst.toFixed(1), 'ms');
if (process.argv.includes('--check') && worst > 150) { console.error('too slow'); process.exit(1); }
