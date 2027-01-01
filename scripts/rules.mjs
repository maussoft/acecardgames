// Compiles RULES.md into src/Rules.ts and the translations in lang/*.json into src/Translations.ts.
//
// RULES.md: every "## Title" section becomes the rules of the game with that title, the text before
// the first section (after the "# Rules" heading) is the introduction that is shown with every game.
//
// lang/<code>.json has two parts: "strings", the texts of the game (and of the pages made by
// scripts/pages.mjs) by their English text, and "rules", the rules by the English title of the game
// ("intro" for the introduction), written like RULES.md. lang/en.json is made by this script from the
// code and RULES.md: it lists every text there is to translate. A text that is missing in a language
// shows in English; the script lists them.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').replace(/\r\n/g, '\n');

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// only what RULES.md uses: paragraphs, bold, italic and links
const inline = (s) => escape(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

const html = (text) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => '<p>' + inline(p.replace(/\s*\n\s*/g, ' ')) + '</p>').join('');

// the rules in RULES.md, as markdown
const parts = read('RULES.md').split(/^## +/m);
const rules = { intro: parts.shift().replace(/^# .*$/m, '').trim() };
for (const part of parts) {
    const newline = part.indexOf('\n');
    rules[part.slice(0, newline).trim()] = part.slice(newline + 1).trim();
}

const games = {};
for (const title in rules) if (title != 'intro') games[title] = html(rules[title]);
writeFileSync(new URL('src/Rules.ts', root), '// Generated from RULES.md by scripts/rules.mjs, do not edit.\n\n' +
    'export class Rules {\n\n' +
    '    public static intro: string = ' + JSON.stringify(html(rules.intro)) + ';\n\n' +
    '    // the rules of every game as HTML, by the title of the game\n' +
    '    public static games: { [title: string]: string } = ' + JSON.stringify(games, null, 8).replace(/\n}$/, '\n    }') + ';\n' +
    '}\n');
console.log('src/Rules.ts: rules of ' + Object.keys(games).length + ' games');

// every text to translate: t('...') in the code and in the page script, and the games and their groups
const sources = [];
const walk = (dir) => {
    for (const entry of readdirSync(new URL(dir, root), { withFileTypes: true })) {
        if (entry.isDirectory()) walk(dir + entry.name + '/');
        else if (entry.name.endsWith('.ts') && !/^(Rules|Translations|Daily|Winnable)\.ts$/.test(entry.name)) sources.push(dir + entry.name);
    }
};
walk('src/');
sources.push('scripts/pages.mjs');
const strings = [];
const add = (s) => { if (!strings.includes(s)) strings.push(s); };
for (const file of sources) {
    for (const m of read(file).matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) add(m[1].replace(/\\(.)/g, '$1'));
}
const catalog = read('src/GameCatalog.ts');
for (const m of catalog.matchAll(/title: (['"])(.+?)\1/g)) add(m[2]);
// the names of the games on their pages (as made by scripts/pages.mjs): Klondike Solitaire (Draw One), Golf Solitaire
for (const m of catalog.matchAll(/title: (['"])(.+?)\1/g)) add(/^(Klondike|Spider) /.test(m[2]) ? m[2].replace(/^(\w+) (.*)$/, '$1 Solitaire ($2)') : m[2] + ' Solitaire');
for (const list of ['groups', 'difficulties']) {
    for (const m of JSON.parse(catalog.match(new RegExp(list + ': string\\[\\] = (\\[.*?\\]);'))[1].replace(/'/g, '"'))) add(m);
}

const english = { strings: Object.fromEntries(strings.map((s) => [s, s])), rules };
writeFileSync(new URL('lang/en.json', root), JSON.stringify(english, null, 2) + '\n');

// the translations
const translations = { strings: {}, rules: {} };
for (const file of readdirSync(new URL('lang/', root)).sort()) {
    const code = file.replace(/\.json$/, '');
    if (!file.endsWith('.json') || code == 'en') continue;
    const lang = JSON.parse(read('lang/' + file));
    translations.strings[code] = {};
    translations.rules[code] = {};
    const missing = [];
    for (const s of strings) {
        if (lang.strings && lang.strings[s]) translations.strings[code][s] = lang.strings[s];
        else missing.push(s);
    }
    for (const title in rules) {
        if (lang.rules && lang.rules[title]) translations.rules[code][title] = html(lang.rules[title]);
        else missing.push('rules: ' + title);
    }
    const unused = Object.keys(lang.strings || {}).filter((s) => !strings.includes(s));
    console.log('lang/' + file + ': ' + (missing.length ? missing.length + ' missing' : 'complete') + (unused.length ? ', ' + unused.length + ' no longer used' : ''));
    for (const s of missing) console.log('  missing: ' + s);
    for (const s of unused) console.log('  no longer used: ' + s);
}
writeFileSync(new URL('src/Translations.ts', root), '// Generated from lang/*.json by scripts/rules.mjs, do not edit.\n\n' +
    'export class Translations {\n\n' +
    '    // the texts of the game by language, by their English text\n' +
    '    public static strings: { [lang: string]: { [text: string]: string } } = ' + JSON.stringify(translations.strings) + ';\n\n' +
    '    // the rules as HTML by language, by the English title of the game ("intro" for the introduction)\n' +
    '    public static rules: { [lang: string]: { [title: string]: string } } = ' + JSON.stringify(translations.rules) + ';\n' +
    '}\n');
console.log('src/Translations.ts: ' + strings.length + ' texts, ' + Object.keys(translations.strings).length + ' languages');
