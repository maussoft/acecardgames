<p align="center">
  <img src="web/img/logo.svg" alt="AceCardGames logo" width="128" height="128">
</p>

<h1 align="center">AceCardGames</h1>

<p align="center">
  <b>Solitaire, FreeCell and Spider in the browser.</b><br>
  Thirteen classic solitaire card games, online since 2003.
</p>

<p align="center">
  <a href="https://www.acecardgames.com">acecardgames.com</a> ·
  <a href="#the-games">The games</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#history">History</a> ·
  <a href="#development">Development</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/games-13-green.svg" alt="13 games">
  <img src="https://img.shields.io/badge/server-none-lightgrey.svg" alt="No server">
</p>

---

## Features

- **13 solitaire games**, listed by family with how hard they are
- **Works everywhere**: desktop, tablet and phone, with mouse or touch
- **Hints, undo, redo and a demo** that plays the game for you
- **Automatic moves** to the foundations, when safe or always
- **Statistics** per game: played, won, streaks, best time and fewest moves
- **Game of the Day** of every game, a deal that can be won, the same for everyone, with a calendar
- **New games can always be won**: they are picked from the deals that the solver of cards4win won
- **Every deal has a number**, so you can replay or share a game
- **Bookmark any position**: the moves are kept in the address
- **Four players** on one device, each with their own statistics
- **Eight languages**: English, Dutch, German, French, Spanish, Italian, Portuguese and Polish, following the browser or chosen under Options
- **Works offline**, also when installed as an app
- **Embed any game** on your own website, with the code from the [embed page](https://www.acecardgames.com/embed.html)
- **Nothing leaves your browser**: no server, no account, no tracking

## The games

| Game | Group | Decks | Winnable |
| --- | --- | :---: | :---: |
| [Klondike Draw One](RULES.md#klondike-draw-one) | Klondike | 1 | 80% |
| [Klondike Draw Three](RULES.md#klondike-draw-three) | Klondike | 1 | 74% |
| [Pas Seul](RULES.md#pas-seul) | Klondike | 1 | 78% |
| [Yukon](RULES.md#yukon) | Klondike | 1 | 86% |
| [FreeCell](RULES.md#freecell) | FreeCell | 1 | 100% |
| [Eight Off](RULES.md#eight-off) | FreeCell | 1 | 100% |
| [Baker's Dozen](RULES.md#bakers-dozen) | Open games | 1 | 90% |
| [Fortress](RULES.md#fortress) | Open games | 1 | 99% |
| [Spider One Suit](RULES.md#spider-one-suit) | Spider | 2 | 100% |
| [Spider Two Suits](RULES.md#spider-two-suits) | Spider | 2 | 99% |
| [Spider Four Suits](RULES.md#spider-four-suits) | Spider | 2 | 72% |
| [Carpet](RULES.md#carpet) | More games | 1 | 95% |
| [Golf](RULES.md#golf) | More games | 1 | 64% |

Winnable is how many of the first 10,000 games the solver of [cards4win](https://github.com/maussoft/cards4win) won. The rules of every game are in [RULES.md](RULES.md), and in the game under Help, Rules.

## FAQ

### Who created this?

These games were created by Maurits van der Schee in 2003.

### How long does this exist?

This collection of 13 card games is online since 2003.

### What technique did you use?

The games were first written in ActionScript 2 for the Motion-Twin ActionScript Compiler (MTASC). In 2009 they were rewritten in ActionScript 3 for the Flex 3 open source SDK, in 2017 in JavaScript with Scalable Vector Graphics (SVG), and in 2023 in TypeScript. Today the game is written in TypeScript and compiled to JavaScript that runs in the browser, with jQuery UI for dragging and Web Audio for the sounds.

### Does it work on mobile?

Yes. The first version from 2003 did not work on mobile devices, as it was using Flash. Since the rewrite in JavaScript in 2017 the games run in every browser, the website is fully responsive with touch dragging since 2021, and in 2026 the game got a layout that fits phones, with full screen dialogs.

### Is my data sent anywhere?

No. The game makes no server connections at all. Options and statistics are kept in the local storage of your browser, and nothing else.

### What about the artwork?

The original graphics were vector based and drawn by Maurits. The cards are now the [Public Domain and CC0 Playing Cards](https://github.com/AustinGabriel/Public-Domain-and-CC0-Playing-Cards) of Austin Gabriel, the same cards that [cards4win](https://github.com/maussoft/cards4win) uses. The logo is the cards4win logo.

### Can I embed these games on my website?

Yes. The game is open source under the MIT License, so you can host it yourself. Everything it needs is in the `web` folder. If you have questions, please [open an issue](https://github.com/maussoft/acecardgames/issues).

### Can I link freely to this website?

Yes, please. Links help others find the games.

## History

| Year | |
| :---: | --- |
| **2003** | The first 12 games go online at acecardgames.com, written in ActionScript 2 (Flash) with MTASC |
| **2009** | Rewritten in ActionScript 3 for the Flex 3 open source SDK |
| **2017** | Rewritten in JavaScript with SVG graphics, so the games run without Flash |
| **2021** | The website becomes fully responsive, with touch dragging |
| **2023** | Rewritten in TypeScript |
| **2026** | Graphics now match [cards4win](https://github.com/maussoft/cards4win), new features, and open source under the MIT License |

## Development

You need [Node.js](https://nodejs.org). The easiest way to install it is with nvm:

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.5/install.sh | bash
nvm install node
```

Then install the dependencies and start the development server:

```sh
npm install
npm run dev
```

This compiles the TypeScript in `src` to `web/js/solitaire.js`, watches for changes and serves the game on http://127.0.0.1:8080. Run `npm run build` to compile once.

The rules that the game shows under Help, Rules come from [RULES.md](RULES.md): the build compiles them into `src/Rules.ts` (with `npm run rules`). Edit RULES.md, not the generated file.

A new game is one of the first 32,000 deals that the solver of cards4win won. They are in `winnable.txt`, a copy of `internal/solitaire/winnable.txt` of cards4win, which the build compiles into `src/Winnable.ts` (with `npm run winnable`).

The translations are in `lang`, one JSON file per language (`lang/de.json` and so on) with the texts of the game and of the pages under `strings`, by their English text, and the rules under `rules`, written like RULES.md. In the code a text is written as `t('New Game')`, or `t('Game {0}', number)` with a value. The build makes `lang/en.json` from the code and RULES.md: it lists every text there is to translate, so a new language starts as a copy of it. The build compiles the translations into `src/Translations.ts` and lists the texts that are missing in a language; those show in English. To add a language, add its file and its name in `src/I18n.ts`.

The build also makes a page for every game from RULES.md (`web/klondike.html`, `web/spider.html` and so on), the list of all games `web/games.html`, the same pages in every language (`web/de/klondike.html`), `web/sitemap.xml` and `web/robots.txt`, so that search engines find the games (with `npm run pages`). The screenshots on those pages are in `web/img/screenshots` and are made with `npm run screenshots`, which needs Chromium or Chrome.

Phones and tablets use the cards in `web/img/cards-lite`: the same cards with fewer points, made from `web/img/cards` with `npm run cards`. On every device each card is drawn once to a bitmap at the size it has on the screen, so dragging and the animations stay smooth.

| Folder | Contents |
| --- | --- |
| `src/Games` | The rules of each game |
| `src/Stacks` | The kinds of stacks and what may be dropped on them |
| `src` | The player, dialogs, hints, statistics and styles |
| `lang` | The translations, one JSON file per language |
| `scripts` | The scripts that compile RULES.md and the translations into the game and the game pages, and make the light cards and the screenshots |
| `web` | The page, the compiled game, the libraries and the cards |

## Credits

- Game and code by Maurits van der Schee
- Cards: [Public Domain and CC0 Playing Cards](https://github.com/AustinGabriel/Public-Domain-and-CC0-Playing-Cards) by Austin Gabriel (CC0, the licence is in `web/img/cards`)
- Logo and look: [cards4win](https://github.com/maussoft/cards4win)

## Contact

Got another question, found a bug or have an idea? Please [open an issue](https://github.com/maussoft/acecardgames/issues).

## License

AceCardGames is released under the [MIT License](LICENSE).

© 2026 Maussoft B.V.
