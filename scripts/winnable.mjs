// Compiles winnable.txt into src/Winnable.ts: the deals of every game that can be won.
//
// winnable.txt is made by the solver of cards4win (solver pack, see its solver/README.md) and copied
// from there: a line per game with its name in cards4win, how many deals it covers from number 1,
// and a bitset of them in base64, in which bit i, from the lowest bit of the first byte, is set when
// the solver won number i+1. The games deal the same here as in cards4win, so the numbers are the
// same games.
import { readFileSync, writeFileSync } from 'node:fs';
import { types } from './types.mjs';

const root = new URL('..', import.meta.url);

const fail = (line, message) => { console.error('winnable.txt:' + line + ': ' + message); process.exit(1); };
const lines = readFileSync(new URL('winnable.txt', root), 'utf8').trim().split(/\r?\n/).map((l, i) => {
    const [name, count, bits] = l.split(' ');
    if (!types[name]) fail(i + 1, 'unknown game ' + JSON.stringify(name));
    if (!/^\d+$/.test(count) || +count < 1 || +count > 1000000) fail(i + 1, 'not a number of games: ' + count);
    const bytes = Buffer.from(bits || '', 'base64');
    if (bytes.length != Math.ceil(+count / 8) || bytes.toString('base64') != bits) fail(i + 1, 'not a bitset of ' + count + ' games');
    if (!bytes.some((b) => b)) fail(i + 1, 'no game that can be won');
    return '        ' + JSON.stringify(types[name]) + ': { count: ' + count + ', bits: ' + JSON.stringify(bits) + ' },\n';
});

writeFileSync(new URL('src/Winnable.ts', root), '// Generated from winnable.txt by scripts/winnable.mjs, do not edit.\n\n' +
    'export class Winnable {\n\n' +
    '    // by type of game: how many deals are covered from number 1, and a bit for each, in base64\n' +
    '    public static games: { [type: string]: { count: number, bits: string } } = {\n' + lines.join('') + '    };\n' +
    '}\n');
console.log('src/Winnable.ts: ' + lines.length + ' games');
