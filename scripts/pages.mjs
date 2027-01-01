// Generates a landing page for every game (web/klondike.html, web/spider.html, ...), the list of
// all games (web/games.html), the page with the code to embed a game (web/embed.html),
// web/sitemap.xml and web/robots.txt, so that search engines find pages about each game. Every
// language in lang/ gets the same pages in its own folder (web/de/klondike.html, ...). The text
// comes from RULES.md and lang/<code>.json, the games from src/GameCatalog.ts and the screenshots
// from web/img/screenshots (made with npm run screenshots).
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';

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
const difficulties = JSON.parse(catalog.match(/difficulties: string\[\] = (\[.*?\]);/)[1].replace(/'/g, '"'));
const games = [];
for (const m of catalog.matchAll(/\{ type: '([^']+)', title: (['"])(.+?)\2, winRate: ([\d.]+), difficulty: '([^']+)', winnable: (\d+), group: '([^']+)' \}/g)) {
    const [, type, , title, winRate, difficulty, winnable, group] = m;
    if (!pages[type]) throw new Error('No page for game ' + type);
    games.push({ type, title, winRate: parseFloat(winRate), difficulty, winnable: parseInt(winnable), group, ...pages[type] });
}
if (games.length != Object.keys(pages).length) throw new Error('Not all games found in src/GameCatalog.ts');
// by group, easiest first, like the list of games in the game
games.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) ||
    difficulties.indexOf(a.difficulty) - difficulties.indexOf(b.difficulty) || b.winRate - a.winRate);

// the rules in English, from RULES.md (as markdown, by the title of the game)
const parts = read('RULES.md').split(/^## +/m);
const englishRules = { intro: parts.shift().replace(/^# .*$/m, '').trim() };
for (const part of parts) {
    const newline = part.indexOf('\n');
    englishRules[part.slice(0, newline).trim()] = part.slice(newline + 1).trim();
}
for (const game of games) {
    if (!englishRules[game.title]) throw new Error('No rules for ' + game.title + ' in RULES.md');
}

// the languages: English, and every translation in lang/ (en.json is the template, made by scripts/rules.mjs)
const languages = { en: { strings: {}, rules: englishRules } };
for (const file of readdirSync(new URL('lang/', root)).sort()) {
    if (file.endsWith('.json') && file != 'en.json') languages[file.replace(/\.json$/, '')] = JSON.parse(read('lang/' + file));
}
const locales = { en: 'en_US', nl: 'nl_NL', de: 'de_DE', fr: 'fr_FR', es: 'es_ES', it: 'it_IT', pt: 'pt_PT', pl: 'pl_PL' };

// the language of the page being made, and its texts: t('Play {0}', title), like the game
let lang = 'en';
const t = (text, ...values) => {
    let s = (languages[lang].strings && languages[lang].strings[text]) || text;
    values.forEach((v, i) => { s = s.split('{' + i + '}').join(v); });
    return s;
};
const rules = (title) => (languages[lang].rules && languages[lang].rules[title]) || englishRules[title];
// the folder of a language, from the root of the site
const folder = (code) => code == 'en' ? '' : code + '/';

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) => escape(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const paragraphs = (text) => text.split(/\n\s*\n/).map((p) => p.trim().replace(/\s*\n\s*/g, ' ')).filter(Boolean);
const plain = (s) => s.replace(/\*\*?(.+?)\*\*?/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

// the name people search for: Klondike Solitaire (Draw One), Spider Solitaire (Two Suits), Golf Solitaire
const englishName = (game) => /^(Klondike|Spider) /.test(game.title) ? game.title.replace(/^(\w+) (.*)$/, '$1 Solitaire ($2)') : game.title + ' Solitaire';
const name = (game) => t(englishName(game));
const title = (game) => t(game.title);
const group = (g) => t(g);
// Klondike games, FreeCell games; the groups named games already (Open games, More games) as they are
const groupHeading = (g) => / games$/.test(g) ? t(g) : t('{0} games', t(g));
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
	footer .languages a { margin-right: 10px; }
	.embed { display: flex; flex-wrap: wrap; gap: 12px 24px; margin: 24px 0 12px; }
	.embed label { display: flex; flex-direction: column; font-weight: 600; font-size: 14px; }
	.embed select { font: inherit; font-weight: normal; font-size: 16px; padding: 6px 8px; border: 1px solid #c9d8ce; border-radius: 6px; background: #fff; min-width: 240px; }
	textarea.code { display: block; width: 100%; font: 14px/1.5 ui-monospace, Menlo, Consolas, monospace; padding: 12px; border: 1px solid #c9d8ce; border-radius: 8px; background: #fff; resize: vertical; }
	button.play { border: 0; cursor: pointer; font-family: inherit; margin-top: 12px; }
	.preview { margin: 24px 0; }
	@media (max-width: 600px) { h1 { font-size: 28px; } header .bar a:not(.home) { display: none; } }
`;

const features = () => [
    t('Free, in the browser, on desktop, tablet and phone, with mouse or touch'),
    t('Hints, undo, redo and a demo that plays the game for you'),
    t('Statistics per game: played, won, streaks, best time and fewest moves'),
    t('A Game of the Day, and a number for every deal so you can replay or share it'),
    t('Works offline, also when installed as an app'),
    t('No account and no tracking: nothing leaves your browser'),
];

const languageNames = { en: 'English', nl: 'Nederlands', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', pl: 'Polski' };

// path is the page within a language folder, like klondike.html; up leads from the page to the root of the site
const layout = ({ path, pageTitle, description, image, body, ld }) => {
    const up = lang == 'en' ? './' : '../';
    const alternates = Object.keys(languages).map((code) => `\t<link rel="alternate" hreflang="${code}" href="${site + folder(code) + path}">`).join('\n');
    const switcher = Object.keys(languages).map((code) => code == lang ? `<b>${languageNames[code]}</b>` : `<a href="${up + folder(code) + path}" hreflang="${code}">${languageNames[code]}</a>`).join(' ');
    return `<!DOCTYPE html>
<html lang="${lang}">

<head>
	<!-- Generated from RULES.md and lang/*.json by scripts/pages.mjs, do not edit. -->
	<meta charset="utf-8">
	<title>${escape(pageTitle)}</title>
	<meta name="description" content="${escape(description)}">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="theme-color" content="#126b3f">
	<link rel="canonical" href="${site + folder(lang) + path}">
${alternates}
	<link rel="alternate" hreflang="x-default" href="${site + path}">
	<link rel="icon" href="${up}img/logo.svg" type="image/svg+xml">
	<link rel="icon" href="${up}img/icon-192.png" type="image/png" sizes="192x192">
	<link rel="apple-touch-icon" href="${up}img/apple-touch-icon.png">
	<meta property="og:type" content="website">
	<meta property="og:site_name" content="AceCardGames">
	<meta property="og:locale" content="${locales[lang] || lang}">
	<meta property="og:title" content="${escape(pageTitle)}">
	<meta property="og:description" content="${escape(description)}">
	<meta property="og:url" content="${site + folder(lang) + path}">
	<meta property="og:image" content="${site + image}">
	<meta name="twitter:card" content="summary_large_image">
	<script type="application/ld+json">${json(ld)}</script>
	<style>${style}</style>
	<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('${up}sw.js');</script>
</head>

<body>
	<header>
		<div class="bar">
			<a class="home" href="./games.html"><img src="${up}img/logo.svg" alt="" width="36" height="36">AceCardGames</a>
			<a href="./games.html">${t('All games')}</a>
			<a href="${up}">${t('Play')}</a>
		</div>
	</header>
	<main>
${body}
	</main>
	<footer>
		<p class="languages">${switcher}</p>
		<p>${t('AceCardGames: {0} classic solitaire card games, online since 2003.', games.length)} ${t('Free and <a href="{0}">open source</a>.', 'https://github.com/maussoft/acecardgames')} <a href="./embed.html">${t('Embed a game on your website')}</a>. &copy; ${new Date().getFullYear()} Maussoft B.V.</p>
	</footer>
</body>

</html>
`;
};

const tile = (game) => {
    const up = lang == 'en' ? './' : '../';
    const img = up + (hasScreenshot(game) ? screenshot(game, 'small') : 'img/logo.svg');
    return `\t\t\t<li><a href="./${game.page}.html"><img src="${img}" alt="${escape(title(game))}" width="600" height="350" loading="lazy"><span>${escape(title(game))}<small>${escape(group(game.group))}, ${t(game.difficulty).toLowerCase()}</small></span></a></li>`;
};

const organization = { '@type': 'Organization', name: 'Maussoft B.V.', url: site };

function gamePage(game) {
    const up = lang == 'en' ? './' : '../';
    const [lead, ...rest] = paragraphs(rules(game.title));
    const path = game.page + '.html';
    const play = up + '#' + game.type;
    const image = hasScreenshot(game) ? screenshot(game) : 'img/icon-512.png';
    const description = t('Play {0} free online, no download.', name(game)) + ' ' + plain(lead);
    const related = games.filter((g) => g.group == game.group && g != game);
    const others = games.filter((g) => g.group != game.group);
    const body = `\t\t<h1>${escape(name(game))}</h1>
		<p class="lead">${inline(lead)}</p>
		<a class="play" href="${play}">${escape(t('Play {0}', title(game)))}</a>
${hasScreenshot(game) ? `\t\t<a class="shot" href="${play}"><img src="${up + image}" alt="${escape(t('A new game of {0}', title(game)))}" width="1200" height="700"></a>\n` : ''}\t\t<ul class="facts">
			<li><b>${t('Family')}</b>${escape(group(game.group))}</li>
			<li><b>${t('Decks')}</b>${game.decks == 1 ? t('One deck, 52 cards') : t('Two decks, 104 cards')}</li>
			<li><b>${t('Difficulty')}</b>${t(game.difficulty)}</li>
			<li><b>${t('Winnable')}</b>${game.winnable}%</li>
		</ul>
		<h2>${escape(t('How to play {0}', title(game)))}</h2>
${[...paragraphs(rules('intro')), ...rest].map((p) => '\t\t<p>' + inline(p) + '</p>').join('\n')}
		<p>${t('Winnable is how many of the first 10,000 games the solver of cards4win won. The same rules are in the game under Help, Rules.')}</p>
		<p><a class="play" href="${play}">${t('Play now')}</a></p>
		<h2>${t('Playing on AceCardGames')}</h2>
		<ul>
${features().map((f) => '\t\t\t<li>' + f + '</li>').join('\n')}
		</ul>
${related.length ? `\t\t<h2>${escape(groupHeading(game.group))}</h2>\n\t\t<ul class="games">\n${related.map(tile).join('\n')}\n\t\t</ul>\n` : ''}\t\t<h2>${t('Other solitaire games')}</h2>
		<ul class="games">
${others.map(tile).join('\n')}
		</ul>`;
    const ld = [{
        '@context': 'https://schema.org',
        '@type': 'VideoGame',
        name: name(game),
        url: site + folder(lang) + path,
        image: site + image,
        description: plain(lead),
        inLanguage: lang,
        genre: [t('Solitaire'), t('Card game')],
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
            { '@type': 'ListItem', position: 1, name: t('Solitaire games'), item: site + folder(lang) + 'games.html' },
            { '@type': 'ListItem', position: 2, name: title(game), item: site + folder(lang) + path },
        ],
    }];
    return layout({ path, pageTitle: t('{0}: rules and free online game', name(game)) + ' | AceCardGames', description, image, body, ld });
}

function gamesPage() {
    const up = lang == 'en' ? './' : '../';
    const path = 'games.html';
    const description = t('Play {0} classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.', games.length);
    const body = `\t\t<h1>${t('Free solitaire card games')}</h1>
		<p class="lead">${t('{0} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.', games.length)}</p>
		<a class="play" href="${up}">${t('Play Solitaire')}</a>
${groups.map((g) => `\t\t<h2>${escape(groupHeading(g))}</h2>\n\t\t<ul class="games">\n${games.filter((game) => game.group == g).map(tile).join('\n')}\n\t\t</ul>`).join('\n')}
		<h2>${t('Playing on AceCardGames')}</h2>
		<ul>
${features().map((f) => '\t\t\t<li>' + f + '</li>').join('\n')}
		</ul>`;
    const ld = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: t('Solitaire card games'),
        itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: title(g), url: site + folder(lang) + g.page + '.html' })),
    };
    return layout({ path, pageTitle: t('Free solitaire card games: Klondike, FreeCell, Spider and more') + ' | AceCardGames', description, image: 'img/icon-512.png', body, ld });
}

// the code to embed a game: an iframe with the game, and a line that links to the page of the game.
// It also runs in the browser, on the embed page, so it is written in plain old JavaScript.
function embedCode(o) {
    var e = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var size = o.width ? ' width="' + o.width + '" height="' + o.height + '"' : '';
    var style = o.width ? 'border:0;max-width:100%' : 'display:block;width:100%;aspect-ratio:47/27;min-height:360px;border:0';
    var credit = e(o.from).split('{0}').join(e(o.name)).split('{1}').join('<a href="' + e(o.link) + '">AceCardGames</a>');
    return '<iframe src="' + e(o.src) + '"' + size + ' title="' + e(o.name) + '" allow="fullscreen" style="' + style + '"></iframe>\n' +
        '<p style="font-size:13px">' + credit + '</p>';
}

// the sizes to choose from: fit the width of the page (''), or a fixed size in the shape of the game
const embedSizes = ['', '640x368', '940x540', '1280x735'];

function embedPage() {
    const up = lang == 'en' ? './' : '../';
    const path = 'embed.html';
    const data = {
        // the preview plays the game from this site (src), so it also works in development and offline
        games: games.map((g) => ({ name: name(g), src: up + '#' + g.type, link: site + folder(lang) + g.page + '.html' })),
        site,
        from: t('{0} from {1}'),
    };
    const first = data.games[0];
    const code = embedCode({ ...first, src: site + first.src.slice(up.length), from: data.from });
    const preview = embedCode({ ...first, from: data.from });
    const sizeName = (size) => size ? t('{0} by {1} pixels', ...size.split('x')) : t('Fits the width of the page');
    const description = t('Embed {0} solitaire card games on your website for free: copy the code of Klondike, FreeCell, Spider and more. No account and no tracking.', games.length);
    const body = `\t\t<h1>${t('Embed a game on your website')}</h1>
		<p class="lead">${t('Put any of the {0} games on your own website or blog, for free. Pick a game and a size, copy the code and paste it into your page.', games.length)}</p>
		<form class="embed" onsubmit="return false">
			<label>${t('Select a game')}<select id="embed-game">
${data.games.map((g, i) => `\t\t\t\t<option value="${i}">${escape(g.name)}</option>`).join('\n')}
			</select></label>
			<label>${t('Size')}<select id="embed-size">
${embedSizes.map((size) => `\t\t\t\t<option value="${size}">${escape(sizeName(size))}</option>`).join('\n')}
			</select></label>
		</form>
		<textarea class="code" id="embed-code" rows="4" readonly aria-label="${escape(t('Copy code'))}">${escape(code)}</textarea>
		<button class="play" type="button" id="embed-copy">${t('Copy code')}</button>
		<h2>${t('Preview')}</h2>
		<div class="preview" id="embed-preview">${preview}</div>
		<h2>${t('Good to know')}</h2>
		<ul>
			<li>${t('The game plays in a frame with everything it has: hints, undo, the demo, statistics and the Game of the Day.')}</li>
			<li>${t('It speaks the language of the browser of your visitor, and keeps the statistics in that browser. Nothing is sent to us or to you.')}</li>
			<li>${t('Embedding is free, also on commercial websites. The line under the game links back to us; you may remove it, but we would like you to keep it.')}</li>
		</ul>
		<script>
		(function () {
			var data = ${json(data)};
			${embedCode.toString().split('\n').join('\n\t\t\t')}
			var game = document.getElementById('embed-game'), size = document.getElementById('embed-size');
			var code = document.getElementById('embed-code'), copy = document.getElementById('embed-copy'), preview = document.getElementById('embed-preview');
			// the game and size in the preview, made by this script; the browser may bring back other choices after a reload
			var shown = '0 ';
			function update() {
				var g = data.games[game.value], wh = size.value.split('x');
				var o = { src: data.site + g.src.slice(${up.length}), name: g.name, link: g.link, from: data.from, width: wh[0], height: wh[1] };
				code.value = embedCode(o);
				if (shown == game.value + ' ' + size.value) return;
				shown = game.value + ' ' + size.value;
				o.src = g.src;
				preview.innerHTML = embedCode(o);
			}
			game.onchange = size.onchange = update;
			code.onfocus = function () { code.select(); };
			copy.onclick = function () {
				code.select();
				var done = function () { copy.textContent = ${json(t('Copied'))}; setTimeout(function () { copy.textContent = ${json(t('Copy code'))}; }, 2000); };
				if (navigator.clipboard) navigator.clipboard.writeText(code.value).then(done); else { document.execCommand('copy'); done(); }
			};
			update();
		})();
		</script>`;
    const ld = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: t('Embed a game on your website'),
        url: site + folder(lang) + path,
        description,
        inLanguage: lang,
        publisher: organization,
    };
    return layout({ path, pageTitle: t('Embed a game on your website') + ' | AceCardGames', description, image: 'img/icon-512.png', body, ld });
}

const write = (path, content) => writeFileSync(new URL('web/' + path, root), content);
const urls = [''];
for (const code of Object.keys(languages)) {
    lang = code;
    if (code != 'en') mkdirSync(new URL('web/' + code + '/', root), { recursive: true });
    for (const game of games) write(folder(code) + game.page + '.html', gamePage(game));
    write(folder(code) + 'games.html', gamesPage());
    write(folder(code) + 'embed.html', embedPage());
    urls.push(folder(code) + 'games.html', ...games.map((g) => folder(code) + g.page + '.html'), folder(code) + 'embed.html');
}
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => '\t<url><loc>' + site + u + '</loc></url>').join('\n') + '\n</urlset>\n');
write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + site + 'sitemap.xml\n');
console.log('web: pages of ' + games.length + ' games, games.html and embed.html in ' + Object.keys(languages).join(', ') + ', sitemap.xml and robots.txt');
