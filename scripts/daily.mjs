// Compiles daily.csv into src/Daily.ts: the Game of the Day of every game for every day.
//
// daily.csv is made by the solver of cards4win (solver daily, see its solver/README.md) and copied
// from there: a row with "day" and the names of the games in cards4win, then a row per day with the
// day and a number for each game, one that the solver won, or nothing when that game has none that
// day. The games deal the same here as in cards4win, so the numbers are the same games.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);

// the names of the games in cards4win, and their types here
const types = {
    'klondike-1': 'klondike-draw-one', 'klondike-3': 'klondike', 'pas-seul': 'pas-seul', 'yukon': 'yukon',
    'freecell': 'free-cell', 'eight-off': 'eight-off', 'bakers-dozen': 'bakers-dozen', 'fortress': 'fortress',
    'spider-1': 'spider-one-suit', 'spider-2': 'spider-two-suits', 'spider-4': 'spider-four-suits',
    'carpet': 'carpet', 'golf': 'golf',
};

const fail = (line, message) => { console.error('daily.csv:' + line + ': ' + message); process.exit(1); };
const rows = readFileSync(new URL('daily.csv', root), 'utf8').trim().split(/\r?\n/).map((r) => r.split(','));
const head = rows.shift();
if (!head || head[0] != 'day') fail(1, 'not the names of the games');
const games = head.slice(1).map((name) => types[name] || fail(1, 'unknown game ' + JSON.stringify(name)));

// the days follow each other from the first one, so a day is found by how far it is from the first
const day = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 86400000;
const start = rows.length ? rows[0][0] : '';
rows.forEach((row, i) => {
    if (!/^\d{4}-\d\d-\d\d$/.test(row[0]) || day(row[0]) != day(start) + i) fail(i + 2, 'not the day after the one before: ' + row[0]);
    if (row.length != head.length) fail(i + 2, 'not a number for every game');
    for (const n of row.slice(1)) if (n != '' && !(/^\d+$/.test(n) && +n >= 1 && +n <= 1000000)) fail(i + 2, 'not a game number: ' + n);
});

writeFileSync(new URL('src/Daily.ts', root), '// Generated from daily.csv by scripts/daily.mjs, do not edit.\n\n' +
    'export class Daily {\n\n' +
    '    // the first day, and the games in the order of the numbers of a day\n' +
    '    public static start: string = ' + JSON.stringify(start) + ';\n' +
    '    public static games: string[] = ' + JSON.stringify(games) + ';\n\n' +
    '    // a line per day from the first one, with a number for each game, or nothing when it has none\n' +
    '    public static days: string = ' + JSON.stringify(rows.map((r) => r.slice(1).join(',')).join(';')) + ';\n' +
    '}\n');
console.log('src/Daily.ts: ' + rows.length + ' days of ' + games.length + ' games, from ' + start);
