// Compiles RULES.md into src/Rules.ts, so that the game can show the rules under Help, Rules.
// Every "## Title" section becomes the rules of the game with that title, the text before the
// first section (after the "# Rules" heading) is the introduction that is shown with every game.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const markdown = readFileSync(new URL('RULES.md', root), 'utf8').replace(/\r\n/g, '\n');

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// only what RULES.md uses: paragraphs, bold, italic and links
const inline = (s) => escape(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

const html = (text) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => '<p>' + inline(p.replace(/\s*\n\s*/g, ' ')) + '</p>').join('');

const parts = markdown.split(/^## +/m);
const intro = html(parts.shift().replace(/^# .*$/m, ''));
const games = {};
for (const part of parts) {
    const newline = part.indexOf('\n');
    games[part.slice(0, newline).trim()] = html(part.slice(newline + 1));
}

const source = '// Generated from RULES.md by scripts/rules.mjs, do not edit.\n\n' +
    'export class Rules {\n\n' +
    '    public static intro: string = ' + JSON.stringify(intro) + ';\n\n' +
    '    // the rules of every game as HTML, by the title of the game\n' +
    '    public static games: { [title: string]: string } = ' + JSON.stringify(games, null, 8).replace(/\n}$/, '\n    }') + ';\n' +
    '}\n';
writeFileSync(new URL('src/Rules.ts', root), source);
console.log('src/Rules.ts: rules of ' + Object.keys(games).length + ' games');
