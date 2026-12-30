// Makes the screenshots of the games for the pages made by scripts/pages.mjs: a new deal of every
// game, in web/img/screenshots, at 1200x700 and at half that size. Needs Chromium or Chrome
// (set CHROME to its path if it is not found).
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { execFile, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = fileURLToPath(new URL('../web/', import.meta.url));
const out = join(web, 'img/screenshots');
// the game of each page, and a deal that looks good
const shots = {
    'klondike': 'klondike-draw-one_2003', 'klondike-draw-three': 'klondike_2003', 'pas-seul': 'pas-seul_2003',
    'yukon': 'yukon_2003', 'freecell': 'free-cell_2003', 'eight-off': 'eight-off_2003',
    'bakers-dozen': 'bakers-dozen_2003', 'fortress': 'fortress_2003', 'spider': 'spider-one-suit_2003',
    'spider-two-suits': 'spider-two-suits_2003', 'spider-four-suits': 'spider-four-suits_2003',
    'carpet': 'carpet_2003', 'golf': 'golf_2003',
};

const chrome = process.env.CHROME || ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable']
    .find((c) => { try { execFileSync('which', [c], { stdio: 'ignore' }); return true; } catch { return false; } });
if (!chrome) throw new Error('Chromium or Chrome not found, set CHROME to its path');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css' };
const server = createServer((req, res) => {
    const path = join(web, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!path.startsWith(web) || !existsSync(path)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
    res.end(readFileSync(path));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port + '/';

mkdirSync(out, { recursive: true });
const run = (url, file, scale) => new Promise((resolve, reject) => {
    // a fresh profile, so no saved game or options are used
    const profile = mkdtempSync(join(tmpdir(), 'acecardgames-'));
    // async, so that the server in this process can answer
    execFile(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu',
        '--hide-scrollbars', '--user-data-dir=' + profile, '--window-size=1200,700', '--force-device-scale-factor=' + scale,
        '--virtual-time-budget=15000', '--screenshot=' + file, url], (err) => {
        rmSync(profile, { recursive: true, force: true });
        err ? reject(err) : resolve();
    });
});
for (const [page, hash] of Object.entries(shots)) {
    await run(base + '#' + hash, join(out, page + '.png'), 1);
    await run(base + '#' + hash, join(out, page + '-small.png'), 0.5);
    console.log('web/img/screenshots/' + page + '.png');
}
server.close();
