// Generates a landing page for every game (web/klondike.html, web/spider.html, ...), the list of
// all games (web/games.html), web/sitemap.xml and web/robots.txt, so that search engines find
// pages about each game. The text comes from RULES.md, the games from src/GameCatalog.ts and the
// screenshots from web/img/screenshots (made with npm run screenshots).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const site = 'https://www.acecardgames.com/';
const read = (path) => readFileSync(new URL(path, root), 'utf8').replace(/\r\n/g, '\n');

// the page of each game, with the number of decks
const pages = {
    'klondike-draw-one': { page: 'klondike', decks: 1 },
    'klondike': { page: 'klondike-draw-three', decks: 1 },
    'pas-seul': { page: 'pas-seul', decks: 1 },
    'yukon': { page: 'yukon', decks: 1 },
    'free-cell': { page: 'freecell', decks: 1 },
    'eight-off': { page: 'eight-off', decks: 1 },
    'bakers-dozen': { page: 'bakers-dozen', decks: 1 },
    'fortress': { page: 'fortress', decks: 1 },
    'spider-one-suit': { page: 'spider', decks: 2 },
    'spider-two-suits': { page: 'spider-two-suits', decks: 2 },
    'spider-four-suits': { page: 'spider-four-suits', decks: 2 },
    'carpet': { page: 'carpet', decks: 1 },
    'golf': { page: 'golf', decks: 1 },
};

// the games, as listed in src/GameCatalog.ts
const catalog = read('src/GameCatalog.ts');
const groups = JSON.parse(catalog.match(/groups: string\[\] = (\[.*?\]);/)[1].replace(/'/g, '"'));
const games = [];
for (const m of catalog.matchAll(/\{ type: '([^']+)', title: (['"])(.+?)\2, winRate: ([\d.]+), group: '([^']+)' \}/g)) {
    const [, type, , title, winRate, group] = m;
    if (!pages[type]) throw new Error('No page for game ' + type);
    games.push({ type, title, winRate: parseFloat(winRate), group, ...pages[type] });
}
if (games.length != Object.keys(pages).length) throw new Error('Not all games found in src/GameCatalog.ts');
// by group, easiest first, like the list of games in the game
games.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || b.winRate - a.winRate);

// the rules, from RULES.md
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) => escape(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const paragraphs = (text) => text.split(/\n\s*\n/).map((p) => p.trim().replace(/\s*\n\s*/g, ' ')).filter(Boolean);
const plain = (s) => s.replace(/\*\*?(.+?)\*\*?/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const parts = read('RULES.md').split(/^## +/m);
const intro = paragraphs(parts.shift().replace(/^# .*$/m, ''));
const rules = {};
for (const part of parts) {
    const newline = part.indexOf('\n');
    rules[part.slice(0, newline).trim()] = paragraphs(part.slice(newline + 1));
}
for (const game of games) {
    if (!rules[game.title]) throw new Error('No rules for ' + game.title + ' in RULES.md');
}

const difficulty = (rate) => rate >= 0.5 ? 'Easy' : rate >= 0.2 ? 'Medium' : rate >= 0.05 ? 'Hard' : 'Very hard';
const percent = (rate) => Math.round(rate * 100) + '%';
// the name people search for: Klondike Solitaire (Draw One), Spider Solitaire (Two Suits), Golf Solitaire
const name = (game) => /^(Klondike|Spider) /.test(game.title) ? game.title.replace(/^(\w+) (.*)$/, '$1 Solitaire ($2)') : game.title + ' Solitaire';
const screenshot = (game, size) => 'img/screenshots/' + game.page + (size == 'small' ? '-small' : '') + '.png';
const hasScreenshot = (game) => existsSync(new URL('web/' + screenshot(game), root));
const json = (data) => JSON.stringify(data, null, 1).replace(/</g, '\\u003c');

const style = `
	:root { --green: #126b3f; --dark: #0c4a2b; --light: #eef5f0; }
	* { box-sizing: border-box; }
	html { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1d2a22; background: var(--light); line-height: 1.6; }
	body { margin: 0; }
	a { color: var(--green); }
	header { background: var(--green); color: #fff; }
	header .bar, main, footer { max-width: 960px; margin: 0 auto; padding: 0 20px; }
	header .bar { display: flex; align-items: center; gap: 12px; height: 60px; }
	header a { color: #fff; text-decoration: none; font-weight: 600; }
	header .home { display: flex; align-items: center; gap: 10px; font-size: 20px; margin-right: auto; }
	header .home img { width: 36px; height: 36px; }
	h1 { font-size: 34px; line-height: 1.2; margin: 32px 0 8px; }
	h2 { font-size: 24px; margin: 36px 0 8px; }
	.lead { font-size: 19px; margin: 0 0 20px; }
	.play { display: inline-block; background: #e8a317; color: #1d2a22; font-size: 20px; font-weight: 700; text-decoration: none; padding: 12px 28px; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
	.play:hover { background: #f4b733; }
	.shot { display: block; margin: 24px 0; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 18px rgba(0,0,0,.25); }
	.shot img { display: block; width: 100%; height: auto; }
	.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; padding: 0; margin: 24px 0; list-style: none; }
	.facts li { background: #fff; border-radius: 8px; padding: 12px 16px; }
	.facts b { display: block; font-size: 13px; text-transform: uppercase; color: #5b6b61; letter-spacing: .04em; }
	.games { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; padding: 0; list-style: none; }
	.games a { display: block; background: #fff; border-radius: 8px; overflow: hidden; text-decoration: none; color: inherit; box-shadow: 0 1px 4px rgba(0,0,0,.12); height: 100%; }
	.games a:hover { box-shadow: 0 3px 12px rgba(0,0,0,.25); }
	.games img { display: block; width: 100%; height: auto; aspect-ratio: 12 / 7; background: var(--green); }
	.games span { display: block; padding: 8px 12px; }
	.games small { display: block; color: #5b6b61; }
	footer { margin-top: 48px; padding-top: 16px; padding-bottom: 32px; border-top: 1px solid #c9d8ce; font-size: 14px; color: #5b6b61; }
	@media (max-width: 600px) { h1 { font-size: 28px; } header .bar a:not(.home) { display: none; } }
`;

const features = [
    'Free, in the browser, on desktop, tablet and phone, with mouse or touch',
    'Hints, undo, redo and a demo that plays the game for you',
    'Statistics per game: played, won, streaks, best time and fewest moves',
    'A Game of the Day, and a number for every deal so you can replay or share it',
    'No account and no tracking: nothing leaves your browser',
];

const layout = ({ path, title, description, image, body, ld }) => `<!DOCTYPE html>
<html lang="en">

<head>
	<!-- Generated from RULES.md by scripts/pages.mjs, do not edit. -->
	<meta charset="utf-8">
	<title>${escape(title)}</title>
	<meta name="description" content="${escape(description)}">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="theme-color" content="#126b3f">
	<link rel="canonical" href="${site + path}">
	<link rel="icon" href="./img/logo.svg" type="image/svg+xml">
	<link rel="icon" href="./img/icon-192.png" type="image/png" sizes="192x192">
	<link rel="apple-touch-icon" href="./img/apple-touch-icon.png">
	<meta property="og:type" content="website">
	<meta property="og:site_name" content="AceCardGames">
	<meta property="og:title" content="${escape(title)}">
	<meta property="og:description" content="${escape(description)}">
	<meta property="og:url" content="${site + path}">
	<meta property="og:image" content="${site + image}">
	<meta name="twitter:card" content="summary_large_image">
	<script type="application/ld+json">${json(ld)}</script>
	<style>${style}</style>
	<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');</script>
</head>

<body>
	<header>
		<div class="bar">
			<a class="home" href="./games.html"><img src="./img/logo.svg" alt="" width="36" height="36">AceCardGames</a>
			<a href="./games.html">All games</a>
			<a href="./">Play</a>
		</div>
	</header>
	<main>
${body}
	</main>
	<footer>
		<p>AceCardGames: ${games.length} classic solitaire card games, online since 2003. Free and <a href="https://github.com/maussoft/acecardgames">open source</a>. &copy; ${new Date().getFullYear()} Maussoft B.V.</p>
	</footer>
</body>

</html>
`;

const tile = (game) => `\t\t\t<li><a href="./${game.page}.html"><img src="./${hasScreenshot(game) ? screenshot(game, 'small') : 'img/logo.svg'}" alt="${escape(game.title)}" width="600" height="350" loading="lazy"><span>${escape(game.title)}<small>${game.group}, ${difficulty(game.winRate).toLowerCase()}</small></span></a></li>`;

const organization = { '@type': 'Organization', name: 'Maussoft B.V.', url: site };

function gamePage(game) {
    const [lead, ...rest] = rules[game.title];
    const path = game.page + '.html';
    const play = './#' + game.type;
    const image = hasScreenshot(game) ? screenshot(game) : 'img/icon-512.png';
    const description = 'Play ' + name(game) + ' free online, no download. ' + plain(lead);
    const related = games.filter((g) => g.group == game.group && g != game);
    const others = games.filter((g) => g.group != game.group);
    const body = `\t\t<h1>${escape(name(game))}</h1>
		<p class="lead">${inline(lead)}</p>
		<a class="play" href="${play}">Play ${escape(game.title)}</a>
${hasScreenshot(game) ? `\t\t<a class="shot" href="${play}"><img src="./${image}" alt="A new game of ${escape(game.title)}" width="1200" height="700"></a>\n` : ''}\t\t<ul class="facts">
			<li><b>Family</b>${game.group}</li>
			<li><b>Decks</b>${game.decks == 1 ? 'One deck, 52 cards' : 'Two decks, 104 cards'}</li>
			<li><b>Difficulty</b>${difficulty(game.winRate)}</li>
			<li><b>Win chance</b>About ${percent(game.winRate)}</li>
		</ul>
		<h2>How to play ${escape(game.title)}</h2>
${[...intro, ...rest].map((p) => '\t\t<p>' + inline(p) + '</p>').join('\n')}
		<p>The win chance is a rough estimate for a good player. The same rules are in the game under Help, Rules.</p>
		<p><a class="play" href="${play}">Play now</a></p>
		<h2>Playing on AceCardGames</h2>
		<ul>
${features.map((f) => '\t\t\t<li>' + f + '</li>').join('\n')}
		</ul>
${related.length ? `\t\t<h2>More ${game.group == 'More games' ? 'games' : escape(game.group) + ' games'}</h2>\n\t\t<ul class="games">\n${related.map(tile).join('\n')}\n\t\t</ul>\n` : ''}\t\t<h2>Other solitaire games</h2>
		<ul class="games">
${others.map(tile).join('\n')}
		</ul>`;
    const ld = [{
        '@context': 'https://schema.org',
        '@type': 'VideoGame',
        name: name(game),
        url: site + path,
        image: site + image,
        description: plain(lead),
        genre: ['Solitaire', 'Card game'],
        gamePlatform: 'Web browser',
        applicationCategory: 'GameApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
        publisher: organization,
    }, {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Solitaire games', item: site + 'games.html' },
            { '@type': 'ListItem', position: 2, name: game.title, item: site + path },
        ],
    }];
    return layout({ path, title: name(game) + ': rules and free online game | AceCardGames', description, image, body, ld });
}

function gamesPage() {
    const path = 'games.html';
    const description = 'Play ' + games.length + ' classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.';
    const body = `\t\t<h1>Free solitaire card games</h1>
		<p class="lead">${games.length} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.</p>
		<a class="play" href="./">Play Solitaire</a>
${groups.map((group) => `\t\t<h2>${group == 'More games' ? 'More games' : escape(group) + ' games'}</h2>\n\t\t<ul class="games">\n${games.filter((g) => g.group == group).map(tile).join('\n')}\n\t\t</ul>`).join('\n')}
		<h2>Playing on AceCardGames</h2>
		<ul>
${features.map((f) => '\t\t\t<li>' + f + '</li>').join('\n')}
		</ul>`;
    const ld = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Solitaire card games',
        itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: site + g.page + '.html' })),
    };
    return layout({ path, title: 'Free solitaire card games: Klondike, FreeCell, Spider and more | AceCardGames', description, image: 'img/icon-512.png', body, ld });
}

const write = (path, content) => writeFileSync(new URL('web/' + path, root), content);
for (const game of games) write(game.page + '.html', gamePage(game));
write('games.html', gamesPage());
const urls = ['', 'games.html', ...games.map((g) => g.page + '.html')];
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => '\t<url><loc>' + site + u + '</loc></url>').join('\n') + '\n</urlset>\n');
write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + site + 'sitemap.xml\n');
console.log('web: pages of ' + games.length + ' games, games.html, sitemap.xml and robots.txt');
