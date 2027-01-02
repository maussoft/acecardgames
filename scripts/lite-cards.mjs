// Makes the light cards in web/img/cards-lite from the cards in web/img/cards.
// Every curve becomes a polygon with only the points that can be seen: the curves are cut into short
// lines, then every point that lies closer than TOLERANCE to the line without it is left out
// (Ramer-Douglas-Peucker). The numbers are rounded as far as that stays invisible.
// TOLERANCE is in units of the card (250 wide): a card on a phone is at most about 600 pixels wide.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';

const TOLERANCE = 0.25;
const root = new URL('..', import.meta.url);
const from = new URL('web/img/cards/', root);
const to = new URL('web/img/cards-lite/', root);
mkdirSync(to, { recursive: true });

// the cards only use absolute M, L, C and Z
function parse(d) {
    const tokens = d.match(/[MLCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi);
    const paths = [];
    let current = null, x = 0, y = 0, i = 0;
    const num = () => parseFloat(tokens[i++]);
    let cmd = '';
    while (i < tokens.length) {
        if (/[MLCZ]/i.test(tokens[i])) cmd = tokens[i++];
        if (cmd == 'M') {
            x = num(); y = num();
            current = { points: [[x, y]], closed: false };
            paths.push(current);
            cmd = 'L'; // more pairs after M are lines
        } else if (cmd == 'L') {
            x = num(); y = num();
            current.points.push([x, y]);
        } else if (cmd == 'C') {
            const c = [x, y, num(), num(), num(), num(), num(), num()];
            flatten(c, current.points, 0);
            x = c[6]; y = c[7];
        } else if (cmd == 'Z' || cmd == 'z') {
            current.closed = true;
            cmd = '';
        } else {
            throw new Error('unexpected ' + tokens[i]);
        }
    }
    return paths;
}

// cut a curve in two until the halves are flat
function flatten(c, out, depth) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = c;
    const flat = Math.max(distance(x1, y1, x0, y0, x3, y3), distance(x2, y2, x0, y0, x3, y3));
    if (flat < 0.01 || depth > 12) { out.push([x3, y3]); return; }
    const ax = (x0 + x1) / 2, ay = (y0 + y1) / 2, bx = (x1 + x2) / 2, by = (y1 + y2) / 2, cx = (x2 + x3) / 2, cy = (y2 + y3) / 2;
    const dx = (ax + bx) / 2, dy = (ay + by) / 2, ex = (bx + cx) / 2, ey = (by + cy) / 2;
    const mx = (dx + ex) / 2, my = (dy + ey) / 2;
    flatten([x0, y0, ax, ay, dx, dy, mx, my], out, depth + 1);
    flatten([mx, my, ex, ey, cx, cy, x3, y3], out, depth + 1);
}

// the distance of a point to the line from a to b
function distance(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const length = dx * dx + dy * dy;
    if (length == 0) return Math.hypot(px - ax, py - ay);
    let t = ((px - ax) * dx + (py - ay) * dy) / length;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

function simplify(points, tolerance) {
    if (points.length < 3) return points;
    const keep = new Uint8Array(points.length);
    keep[0] = keep[points.length - 1] = 1;
    const stack = [[0, points.length - 1]];
    while (stack.length) {
        const [a, b] = stack.pop();
        let worst = 0, index = 0;
        for (let i = a + 1; i < b; i++) {
            const d = distance(points[i][0], points[i][1], points[a][0], points[a][1], points[b][0], points[b][1]);
            if (d > worst) { worst = d; index = i; }
        }
        if (worst > tolerance) {
            keep[index] = 1;
            stack.push([a, index], [index, b]);
        }
    }
    return points.filter((p, i) => keep[i]);
}

// numbers with as few decimals as the scale allows, without leading zeros
function format(n, decimals) {
    let s = n.toFixed(decimals);
    if (decimals) s = s.replace(/\.?0+$/, '');
    return s.replace(/^(-?)0\./, '$1.') || '0';
}

function write(paths, tolerance, decimals) {
    let d = '';
    for (const path of paths) {
        const points = simplify(path.points, tolerance);
        if (points.length < 2) continue;
        let last = '';
        points.forEach((p, i) => {
            const pair = format(p[0], decimals) + ' ' + format(p[1], decimals);
            if (pair == last) return;
            d += (i == 0 ? 'M' : (i == 1 ? 'L' : ' ')) + pair;
            last = pair;
        });
        if (path.closed) d += 'Z';
    }
    return d.replace(/ -/g, '-');
}

// the scale of a matrix(a,b,c,d,e,f)
function scale(transform) {
    const m = /matrix\(([^)]*)\)/.exec(transform || '');
    if (!m) return 1;
    const [a, b, c, d] = m[1].split(',').map(Number);
    return Math.sqrt(Math.abs(a * d - b * c));
}

let before = 0, after = 0;
for (const file of readdirSync(from)) {
    if (!file.endsWith('.svg')) { copyFileSync(new URL(file, from), new URL(file, to)); continue; }
    const svg = readFileSync(new URL(file, from), 'utf8');
    // follow the nesting of the groups to know how large one unit of every path is on the card
    const scales = [1];
    const out = svg.replace(/<(\/?)(g|path|svg)\b([^>]*?)(\/?)>/g, (tag, close, name, attrs, selfClose) => {
        if (close) { if (name == 'g') scales.pop(); return tag; }
        const s = scales[scales.length - 1] * scale((/transform="([^"]*)"/.exec(attrs) || [])[1]);
        if (name == 'g' && !selfClose) scales.push(s);
        if (name != 'path') return tag;
        return tag.replace(/ d="([^"]*)"/, (m, d) => {
            const tolerance = TOLERANCE / s;
            const decimals = Math.max(0, Math.ceil(Math.log10(2 * s / TOLERANCE)));
            return ' d="' + write(parse(d), tolerance, decimals) + '"';
        }).replace(/ id="[^"]*"/g, '');
    })
        .replace(/<\?xml[^>]*>\s*/, '').replace(/<!DOCTYPE[^>]*>\s*/, '')
        .replace(/ xmlns:serif="[^"]*"| serif:id="[^"]*"| id="[^"]*"| xml:space="[^"]*"| version="[^"]*"/g, '')
        .replace(/>\s+</g, '><');
    writeFileSync(new URL(file, to), out);
    before += svg.length;
    after += out.length;
}
console.log('web/img/cards-lite: ' + Math.round(before / 1024) + ' KB to ' + Math.round(after / 1024) + ' KB');
