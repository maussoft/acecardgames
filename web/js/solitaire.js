var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
define("CardImages", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.CardImages = void 0;
    // The pictures of the cards. A card is an SVG with many curves, and a browser draws it again whenever it
    // moves or changes size: that makes dragging and the animations slow on a phone. So every card is drawn
    // once, at the size it has on the screen, to a bitmap, and from then on that bitmap is used.
    // Until a bitmap is ready the SVG is shown; a picture that is on the table is swapped when it is done.
    // Nothing may flicker: a bitmap is decoded before it is shown and stays decoded, and when the cards get
    // another size the old bitmaps are shown (scaled) until the new ones are ready.
    var CardImages = /** @class */ (function () {
        function CardImages(base) {
            this.width = 0;
            this.height = 0;
            this.generation = 0;
            this.urls = {};
            this.pictures = {};
            this.old = {};
            this.oldPictures = {};
            this.queued = {};
            this.queue = [];
            this.busy = false;
            this.broken = false;
            this.texts = {};
            this.base = base;
        }
        // the address of the picture of a card that is w by h pixels on the screen
        CardImages.prototype.url = function (file, w, h) {
            this.size(w, h);
            if (this.urls[file])
                return this.urls[file];
            this.request(file);
            return this.old[file] || this.svg(file);
        };
        // draw these cards in advance, one after the other, so they are ready before they are needed
        CardImages.prototype.preload = function (files, w, h) {
            this.size(w, h);
            for (var i = 0; i < files.length; i++)
                this.request(files[i]);
        };
        CardImages.prototype.svg = function (file) {
            return this.base + file + '.svg';
        };
        // The bitmaps are for one size. A bitmap that is too large is scaled down without being seen, so
        // cards that get smaller, down to half their size (like when the address bar of a phone comes and
        // goes, or the phone is turned), keep them. When the cards get larger they are drawn again.
        CardImages.prototype.size = function (w, h) {
            var ratio = Math.min(window.devicePixelRatio || 1, 3);
            var width = Math.round(w * ratio), height = Math.round(h * ratio);
            if (width == this.width && height == this.height)
                return;
            if (this.width && width <= this.width && width >= this.width * 0.5)
                return;
            // the bitmaps of the last size are shown until the new ones are there
            this.forget(this.old);
            for (var file in this.urls) {
                this.old[file] = this.urls[file];
                this.oldPictures[file] = this.pictures[file];
            }
            this.generation++;
            this.width = width;
            this.height = height;
            this.urls = {};
            this.pictures = {};
            this.queued = {};
            this.queue = [];
        };
        CardImages.prototype.forget = function (urls) {
            for (var file in urls)
                URL.revokeObjectURL(urls[file]);
            this.old = {};
            this.oldPictures = {};
        };
        CardImages.prototype.request = function (file) {
            if (this.broken || this.urls[file] || this.queued[file] || !this.width)
                return;
            this.queued[file] = true;
            this.queue.push(file);
            this.next();
        };
        CardImages.prototype.next = function () {
            var _this = this;
            if (this.busy)
                return;
            if (!this.queue.length) {
                // every card has its new bitmap: the old ones are no longer on the table
                var left = false;
                for (var file in this.old)
                    if (!this.urls[file])
                        left = true;
                if (!left)
                    this.forget(this.old);
                return;
            }
            this.busy = true;
            var next = this.queue.shift();
            this.draw(next, function () {
                _this.busy = false;
                // leave the browser time for the game between two cards
                setTimeout(function () { _this.next(); }, 0);
            });
        };
        // The cards have no size of their own (width="100%"), and then Firefox draws nothing on a canvas and
        // Safari draws a small picture that it stretches. So the SVG gets the size of the bitmap first.
        CardImages.prototype.draw = function (file, done) {
            var _this = this;
            this.load(file, function (text) {
                if (text === null) {
                    done();
                    return;
                }
                _this.render(file, text, done);
            });
        };
        CardImages.prototype.load = function (file, then) {
            var _this = this;
            if (this.texts[file]) {
                then(this.texts[file]);
                return;
            }
            var xhr = new XMLHttpRequest();
            xhr.open('GET', this.svg(file));
            xhr.onload = function () {
                if (xhr.status != 200 && xhr.status != 0) {
                    then(null);
                    return;
                }
                _this.texts[file] = xhr.responseText;
                then(xhr.responseText);
            };
            xhr.onerror = function () { then(null); };
            xhr.send();
        };
        CardImages.prototype.render = function (file, text, done) {
            var _this = this;
            var generation = this.generation, width = this.width, height = this.height;
            var sized = text.replace(/<svg\b[^>]*>/, function (tag) {
                return tag.replace(/\s(width|height)="[^"]*"/g, '').replace('<svg', '<svg width="' + width + '" height="' + height + '" preserveAspectRatio="none"');
            });
            var source = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
            var img = new Image();
            var finish = function () { URL.revokeObjectURL(source); done(); };
            img.onload = function () {
                if (generation != _this.generation) {
                    finish();
                    return;
                }
                try {
                    var canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    var ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    canvas.toBlob(function (blob) {
                        if (!blob || generation != _this.generation) {
                            finish();
                            return;
                        }
                        _this.ready(file, URL.createObjectURL(blob), generation, finish);
                    }, 'image/png');
                }
                catch (e) {
                    // a browser that does not allow this keeps the SVG pictures
                    _this.broken = true;
                    finish();
                }
            };
            img.onerror = function () { finish(); };
            img.src = source;
        };
        // a bitmap is only used once it is decoded, and the picture is kept so that it stays decoded:
        // then a card that is drawn again (after every move) shows at once
        CardImages.prototype.ready = function (file, url, generation, done) {
            var _this = this;
            var picture = new Image();
            var used = false;
            var use = function () {
                if (used)
                    return;
                used = true;
                if (generation != _this.generation) {
                    URL.revokeObjectURL(url);
                    done();
                    return;
                }
                _this.urls[file] = url;
                _this.pictures[file] = picture;
                _this.swap(file, url);
                done();
            };
            picture.onload = function () {
                var p = picture.decode ? picture.decode() : null;
                if (p && p.then)
                    p.then(use, use);
                else
                    use();
                // a decode that does not finish must not stop the other cards
                setTimeout(use, 150);
            };
            picture.onerror = function () { URL.revokeObjectURL(url); done(); };
            picture.src = url;
        };
        // the pictures of this card that are on the table now
        CardImages.prototype.swap = function (file, url) {
            var imgs = document.querySelectorAll('img[data-card="' + file + '"]');
            for (var i = 0; i < imgs.length; i++) {
                var img = imgs[i];
                if (img.getAttribute('src') != url)
                    img.setAttribute('src', url);
            }
        };
        return CardImages;
    }());
    exports.CardImages = CardImages;
});
define("Rectangle", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Rectangle = void 0;
    var Rectangle = /** @class */ (function () {
        function Rectangle(x, y, w, h) {
            this.x = x;
            this.y = y;
            this.w = w;
            this.h = h;
        }
        return Rectangle;
    }());
    exports.Rectangle = Rectangle;
});
define("PlayingCard", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.PlayingCard = void 0;
    var PlayingCard = /** @class */ (function () {
        function PlayingCard(color, suit, rank, open) {
            // the order in which the game made the card: the same card has the same serial in every
            // replay of a deal (undo and redo replay the moves), also with two decks of equal cards
            this.serial = 0;
            this.color = color;
            this.suit = suit;
            this.rank = rank;
            this.open = open;
        }
        PlayingCard.prototype.onClick = function () {
            if (!this.open) {
                this.open = true;
                return true;
            }
            return false;
        };
        return PlayingCard;
    }());
    exports.PlayingCard = PlayingCard;
});
// Generated from lang/*.json by scripts/rules.mjs, do not edit.
define("Translations", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Translations = void 0;
    var Translations = /** @class */ (function () {
        function Translations() {
        }
        // the texts of the game by language, by their English text
        Translations.strings = { "de": { "OK": "OK", "Cancel": "Abbrechen", "Put a card on every empty column before you deal": "Lege eine Karte auf jeden leeren Stapel, bevor du gibst", "New Game": "Neues Spiel", "There is nothing to play in this position.": "In dieser Stellung gibt es keinen Zug.", "No moves found": "Keine Züge gefunden", "There are no more moves. Do you want to undo the last move?": "Es gibt keine Züge mehr. Möchtest du den letzten Zug rückgängig machen?", "No more moves": "Keine Züge mehr", "Undo": "Rückgängig", "The demo found no more moves.": "Die Demo hat keine Züge mehr gefunden.", "Demo": "Demo", "{0} moves": "{0} Züge", "Moves: {0}": "Züge: {0}", "Time: {0}": "Zeit: {0}", "Automatic moves are off.": "Automatische Züge sind aus.", "Automatic moves are on.": "Automatische Züge sind an.", "Paused": "Pause", "The clock is stopped. The cards are hidden until you continue.": "Die Uhr ist angehalten. Die Karten bleiben verdeckt, bis du weiterspielst.", "Continue": "Weiter", "Turn Cards Automatically": "Karten automatisch aufdecken", "Card Animations": "Kartenanimationen", "Winning Animation": "Gewinnanimation", "Sounds": "Töne", "Show Status Bar": "Statusleiste anzeigen", "Ask Before Restart and Exit": "Vor Neustart und Beenden fragen", "No Automatic Moves": "Keine automatischen Züge", "Automatic Moves When Safe": "Automatische Züge, wenn sicher", "Always Automatic Moves": "Immer automatische Züge", "Blue Card Back": "Blaue Kartenrückseite", "Red Card Back": "Rote Kartenrückseite", "Language...": "Sprache...", "Full Screen": "Vollbild", "Game": "Spiel", "Restart Game": "Spiel neu starten", "Select Game...": "Spiel auswählen...", "Game Number...": "Spielnummer...", "Game of the Day...": "Spiel des Tages...", "Ctrl": "Strg", "Redo": "Wiederholen", "Hint": "Tipp", "Pause": "Pause", "Statistics...": "Statistik...", "Exit": "Beenden", "Options": "Optionen", "Help": "Hilfe", "Rules...": "Regeln...", "Keys...": "Tasten...", "About...": "Info...", "Menu": "Menü", "Close menu": "Menü schließen", "Game {0}": "Spiel {0}", "Cards go to the foundations when it is safe.": "Karten gehen auf die Ablagestapel, wenn es sicher ist.", "Cards always go to the foundations.": "Karten gehen immer auf die Ablagestapel.", "The winning animation is on.": "Die Gewinnanimation ist an.", "The winning animation is off.": "Die Gewinnanimation ist aus.", "Restart and exit ask first.": "Neustart und Beenden fragen vorher nach.", "Restart and exit no longer ask.": "Neustart und Beenden fragen nicht mehr nach.", "Turning cards automatically is on.": "Automatisches Aufdecken ist an.", "Turning cards automatically is off.": "Automatisches Aufdecken ist aus.", "Animations are on.": "Animationen sind an.", "Animations are off.": "Animationen sind aus.", "Sounds are on.": "Töne sind an.", "Sounds are off.": "Töne sind aus.", "New game": "Neues Spiel", "Restart game": "Spiel neu starten", "Select game": "Spiel auswählen", "Statistics": "Statistik", "Undo / redo": "Rückgängig / Wiederholen", "Hint (again for the next)": "Tipp (nochmal für den nächsten)", "Space": "Leertaste", "Deal from the stock": "Vom Talon geben", "Automatic moves on or off": "Automatische Züge an oder aus", "Keys": "Tasten", "Double click (or tap on a touch screen) to put a card away.": "Doppelklicke (oder tippe auf einem Touchscreen), um eine Karte abzulegen.", "Close": "Schließen", "{0} plays now.": "{0} spielt jetzt.", "Every number deals the same {0} game each time.": "Jede Nummer gibt jedes Mal dasselbe Spiel {0}.", "Game number": "Spielnummer", "Deal this game again from the start?": "Dieses Spiel noch einmal von vorne geben?", "Restart": "Neu starten", "Do you want to stop playing? A game you started counts as lost.": "Möchtest du aufhören? Ein begonnenes Spiel zählt als verloren.", "Playing": "Aktiv", "About {0}% of the games can be won": "Etwa {0} % der Spiele sind zu gewinnen", "Win chance": "Gewinnchance", "Select a game": "Wähle ein Spiel", "Won": "Gewonnen", "Played, not won yet": "Gespielt, noch nicht gewonnen", "Not played yet": "Noch nicht gespielt", "Previous month": "Voriger Monat", "Next month": "Nächster Monat", "Today": "Heute", "(today)": "(heute)", "{0}, game {1}": "{0}, Spiel {1}", "Play": "Spielen", "Game of the Day": "Spiel des Tages", "{0} rules": "Regeln für {0}", "Chosen": "Gewählt", "Language of the browser": "Sprache des Browsers", "Language": "Sprache", "Thirteen classic solitaire card games in the browser.": "Dreizehn klassische Solitär-Kartenspiele im Browser.", "author: {0}": "Autor: {0}", "Released under the MIT License.": "Veröffentlicht unter der MIT-Lizenz.", "About AceCardGames": "Über AceCardGames", "Played": "Gespielt", "Win %": "Gewinn %", "Streak": "Serie", "Best streak": "Beste Serie", "Best": "Beste", "Best time": "Bestzeit", "Time": "Zeit", "Fewest moves": "Wenigste Züge", "Moves": "Züge", "Reset": "Zurücksetzen", "Set the statistics of all games back to zero?": "Die Statistik aller Spiele auf null zurücksetzen?", "Reset statistics": "Statistik zurücksetzen", "You won game {0} of {1} in {2}, with {3} moves.": "Du hast Spiel {0} von {1} in {2} mit {3} Zügen gewonnen.", "You won game {0} of {1}.": "Du hast Spiel {0} von {1} gewonnen.", "{0} of {1}": "{0} von {1}", "Games won": "Spiele gewonnen", "Won in a row": "In Folge gewonnen", "The demo played, so this game does not count.": "Die Demo hat gespielt, deshalb zählt dieses Spiel nicht.", "This game was not counted.": "Dieses Spiel wurde nicht gezählt.", "Deal a new game?": "Ein neues Spiel geben?", "You won!": "Gewonnen!", "Not now": "Jetzt nicht", "Player {0}": "Spieler {0}", "Play {0}": "{0} spielen", "Easy": "Leicht", "Medium": "Mittel", "Hard": "Schwer", "Very hard": "Sehr schwer", "{0} games": "{0}-Spiele", "Free, in the browser, on desktop, tablet and phone, with mouse or touch": "Kostenlos, im Browser, auf Computer, Tablet und Handy, mit Maus oder Touch", "Hints, undo, redo and a demo that plays the game for you": "Tipps, Rückgängig, Wiederholen und eine Demo, die das Spiel für dich spielt", "Statistics per game: played, won, streaks, best time and fewest moves": "Statistik pro Spiel: gespielt, gewonnen, Serien, Bestzeit und wenigste Züge", "A Game of the Day, and a number for every deal so you can replay or share it": "Ein Spiel des Tages und eine Nummer für jedes Spiel, damit du es wiederholen oder teilen kannst", "Works offline, also when installed as an app": "Funktioniert offline, auch als installierte App", "No account and no tracking: nothing leaves your browser": "Kein Konto und kein Tracking: nichts verlässt deinen Browser", "All games": "Alle Spiele", "AceCardGames: {0} classic solitaire card games, online since 2003.": "AceCardGames: {0} klassische Solitär-Kartenspiele, online seit 2003.", "Free and <a href=\"{0}\">open source</a>.": "Kostenlos und <a href=\"{0}\">Open Source</a>.", "Embed a game on your website": "Ein Spiel auf deiner Website einbinden", "Play {0} free online, no download.": "Spiele {0} kostenlos online, ohne Download.", "A new game of {0}": "Ein neues Spiel {0}", "Family": "Familie", "Decks": "Karten", "One deck, 52 cards": "Ein Blatt, 52 Karten", "Two decks, 104 cards": "Zwei Blätter, 104 Karten", "Difficulty": "Schwierigkeit", "About {0}": "Etwa {0}", "How to play {0}": "So spielst du {0}", "The win chance is a rough estimate for a good player. The same rules are in the game under Help, Rules.": "Die Gewinnchance ist eine grobe Schätzung für einen guten Spieler. Dieselben Regeln findest du im Spiel unter Hilfe, Regeln.", "Play now": "Jetzt spielen", "Playing on AceCardGames": "Spielen auf AceCardGames", "Other solitaire games": "Andere Solitär-Spiele", "Solitaire": "Solitär", "Card game": "Kartenspiel", "Solitaire games": "Solitär-Spiele", "{0}: rules and free online game": "{0}: Regeln und kostenloses Onlinespiel", "Play {0} classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.": "Spiele {0} klassische Solitär-Kartenspiele kostenlos online: Klondike, FreeCell, Spider, Yukon, Golf und mehr. Ohne Download, ohne Konto.", "Free solitaire card games": "Kostenlose Solitär-Kartenspiele", "{0} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.": "{0} klassische Solitär-Kartenspiele, die du in deinem Browser spielen kannst, online seit 2003. Wähle ein Spiel, um die Regeln zu lesen, oder fang sofort an zu spielen.", "Play Solitaire": "Solitär spielen", "Solitaire card games": "Solitär-Kartenspiele", "Free solitaire card games: Klondike, FreeCell, Spider and more": "Kostenlose Solitär-Kartenspiele: Klondike, FreeCell, Spider und mehr", "{0} from {1}": "{0} von {1}", "{0} by {1} pixels": "{0} mal {1} Pixel", "Fits the width of the page": "Passt sich der Breite der Seite an", "Embed {0} solitaire card games on your website for free: copy the code of Klondike, FreeCell, Spider and more. No account and no tracking.": "Binde {0} Solitär-Kartenspiele kostenlos auf deiner Website ein: kopiere den Code von Klondike, FreeCell, Spider und mehr. Kein Konto und kein Tracking.", "Put any of the {0} games on your own website or blog, for free. Pick a game and a size, copy the code and paste it into your page.": "Stelle jedes der {0} Spiele kostenlos auf deine eigene Website oder deinen Blog. Wähle ein Spiel und eine Größe, kopiere den Code und füge ihn in deine Seite ein.", "Size": "Größe", "Copy code": "Code kopieren", "Preview": "Vorschau", "Good to know": "Gut zu wissen", "The game plays in a frame with everything it has: hints, undo, the demo, statistics and the Game of the Day.": "Das Spiel läuft in einem Rahmen mit allem, was es kann: Tipps, Rückgängig, die Demo, die Statistik und das Spiel des Tages.", "It speaks the language of the browser of your visitor, and keeps the statistics in that browser. Nothing is sent to us or to you.": "Es spricht die Sprache des Browsers deiner Besucher und speichert die Statistik in diesem Browser. Nichts wird an uns oder an dich gesendet.", "Embedding is free, also on commercial websites. The line under the game links back to us; you may remove it, but we would like you to keep it.": "Das Einbinden ist kostenlos, auch auf kommerziellen Websites. Die Zeile unter dem Spiel verlinkt auf uns; du darfst sie entfernen, aber wir freuen uns, wenn du sie stehen lässt.", "Copied": "Kopiert", "Klondike Draw Three": "Klondike Drei Karten", "Klondike Draw One": "Klondike Eine Karte", "FreeCell": "FreeCell", "Baker's Dozen": "Baker's Dozen", "Yukon": "Yukon", "Carpet": "Teppich", "Pas Seul": "Pas Seul", "Golf": "Golf", "Eight Off": "Eight Off", "Fortress": "Festung", "Spider Four Suits": "Spider Vier Farben", "Spider Two Suits": "Spider Zwei Farben", "Spider One Suit": "Spider Eine Farbe", "Klondike Solitaire (Draw Three)": "Klondike Solitär (Drei Karten)", "Klondike Solitaire (Draw One)": "Klondike Solitär (Eine Karte)", "FreeCell Solitaire": "FreeCell Solitär", "Baker's Dozen Solitaire": "Baker's Dozen Solitär", "Yukon Solitaire": "Yukon Solitär", "Carpet Solitaire": "Teppich Solitär", "Pas Seul Solitaire": "Pas Seul Solitär", "Golf Solitaire": "Golf Solitär", "Eight Off Solitaire": "Eight Off Solitär", "Fortress Solitaire": "Festung Solitär", "Spider Solitaire (Four Suits)": "Spider Solitär (Vier Farben)", "Spider Solitaire (Two Suits)": "Spider Solitär (Zwei Farben)", "Spider Solitaire (One Suit)": "Spider Solitär (Eine Farbe)", "Klondike": "Klondike", "Open games": "Offene Spiele", "Spider": "Spider", "More games": "Weitere Spiele" }, "es": { "OK": "Aceptar", "Cancel": "Cancelar", "Put a card on every empty column before you deal": "Pon una carta en cada columna vacía antes de repartir", "New Game": "Nueva partida", "There is nothing to play in this position.": "No hay ningún movimiento posible en esta posición.", "No moves found": "No hay movimientos", "There are no more moves. Do you want to undo the last move?": "No quedan movimientos. ¿Quieres deshacer el último movimiento?", "No more moves": "Sin movimientos", "Undo": "Deshacer", "The demo found no more moves.": "La demostración no encontró más movimientos.", "Demo": "Demostración", "{0} moves": "{0} movimientos", "Moves: {0}": "Movimientos: {0}", "Time: {0}": "Tiempo: {0}", "Automatic moves are off.": "Los movimientos automáticos están desactivados.", "Automatic moves are on.": "Los movimientos automáticos están activados.", "Paused": "En pausa", "The clock is stopped. The cards are hidden until you continue.": "El reloj está parado. Las cartas quedan ocultas hasta que continúes.", "Continue": "Continuar", "Turn Cards Automatically": "Voltear cartas automáticamente", "Card Animations": "Animaciones de cartas", "Winning Animation": "Animación de victoria", "Sounds": "Sonidos", "Show Status Bar": "Mostrar barra de estado", "Ask Before Restart and Exit": "Preguntar antes de reiniciar y salir", "No Automatic Moves": "Sin movimientos automáticos", "Automatic Moves When Safe": "Movimientos automáticos seguros", "Always Automatic Moves": "Movimientos automáticos siempre", "Blue Card Back": "Reverso azul", "Red Card Back": "Reverso rojo", "Language...": "Idioma...", "Full Screen": "Pantalla completa", "Game": "Juego", "Restart Game": "Reiniciar partida", "Select Game...": "Elegir juego...", "Game Number...": "Número de partida...", "Game of the Day...": "Partida del día...", "Ctrl": "Ctrl", "Redo": "Rehacer", "Hint": "Pista", "Pause": "Pausa", "Statistics...": "Estadísticas...", "Exit": "Salir", "Options": "Opciones", "Help": "Ayuda", "Rules...": "Reglas...", "Keys...": "Teclas...", "About...": "Acerca de...", "Menu": "Menú", "Close menu": "Cerrar menú", "Game {0}": "Partida {0}", "Cards go to the foundations when it is safe.": "Las cartas van a las fundaciones cuando es seguro.", "Cards always go to the foundations.": "Las cartas siempre van a las fundaciones.", "The winning animation is on.": "La animación de victoria está activada.", "The winning animation is off.": "La animación de victoria está desactivada.", "Restart and exit ask first.": "Reiniciar y salir piden confirmación.", "Restart and exit no longer ask.": "Reiniciar y salir ya no piden confirmación.", "Turning cards automatically is on.": "Voltear cartas automáticamente está activado.", "Turning cards automatically is off.": "Voltear cartas automáticamente está desactivado.", "Animations are on.": "Las animaciones están activadas.", "Animations are off.": "Las animaciones están desactivadas.", "Sounds are on.": "Los sonidos están activados.", "Sounds are off.": "Los sonidos están desactivados.", "New game": "Nueva partida", "Restart game": "Reiniciar partida", "Select game": "Elegir juego", "Statistics": "Estadísticas", "Undo / redo": "Deshacer / rehacer", "Hint (again for the next)": "Pista (otra vez para la siguiente)", "Space": "Espacio", "Deal from the stock": "Repartir del mazo", "Automatic moves on or off": "Activar o desactivar movimientos automáticos", "Keys": "Teclas", "Double click (or tap on a touch screen) to put a card away.": "Haz doble clic (o toca en una pantalla táctil) para mandar una carta a su sitio.", "Close": "Cerrar", "{0} plays now.": "Ahora juega {0}.", "Every number deals the same {0} game each time.": "Cada número reparte siempre la misma partida de {0}.", "Game number": "Número de partida", "Deal this game again from the start?": "¿Repartir esta partida otra vez desde el principio?", "Restart": "Reiniciar", "Do you want to stop playing? A game you started counts as lost.": "¿Quieres dejar de jugar? Una partida empezada cuenta como perdida.", "Playing": "Jugando", "About {0}% of the games can be won": "Se puede ganar aproximadamente el {0}% de las partidas", "Win chance": "Probabilidad de ganar", "Select a game": "Elige un juego", "Won": "Ganadas", "Played, not won yet": "Jugada, aún no ganada", "Not played yet": "Aún no jugada", "Previous month": "Mes anterior", "Next month": "Mes siguiente", "Today": "Hoy", "(today)": "(hoy)", "{0}, game {1}": "{0}, partida {1}", "Play": "Jugar", "Game of the Day": "Partida del día", "{0} rules": "Reglas de {0}", "Chosen": "Elegido", "Language of the browser": "Idioma del navegador", "Language": "Idioma", "Thirteen classic solitaire card games in the browser.": "Trece solitarios clásicos de cartas en el navegador.", "author: {0}": "autor: {0}", "Released under the MIT License.": "Publicado bajo la licencia MIT.", "About AceCardGames": "Acerca de AceCardGames", "Played": "Jugadas", "Win %": "% ganadas", "Streak": "Racha", "Best streak": "Mejor racha", "Best": "Mejor", "Best time": "Mejor tiempo", "Time": "Tiempo", "Fewest moves": "Menos movimientos", "Moves": "Mov.", "Reset": "Restablecer", "Set the statistics of all games back to zero?": "¿Poner a cero las estadísticas de todos los juegos?", "Reset statistics": "Restablecer estadísticas", "You won game {0} of {1} in {2}, with {3} moves.": "Has ganado la partida {0} de {1} en {2}, con {3} movimientos.", "You won game {0} of {1}.": "Has ganado la partida {0} de {1}.", "{0} of {1}": "{0} de {1}", "Games won": "Partidas ganadas", "Won in a row": "Ganadas seguidas", "The demo played, so this game does not count.": "Ha jugado la demostración, así que esta partida no cuenta.", "This game was not counted.": "Esta partida no se ha contado.", "Deal a new game?": "¿Repartir una nueva partida?", "You won!": "¡Has ganado!", "Not now": "Ahora no", "Player {0}": "Jugador {0}", "Play {0}": "Jugar a {0}", "Easy": "Fácil", "Medium": "Media", "Hard": "Difícil", "Very hard": "Muy difícil", "{0} games": "Juegos de {0}", "Free, in the browser, on desktop, tablet and phone, with mouse or touch": "Gratis, en el navegador, en ordenador, tableta y móvil, con ratón o pantalla táctil", "Hints, undo, redo and a demo that plays the game for you": "Pistas, deshacer, rehacer y una demostración que juega por ti", "Statistics per game: played, won, streaks, best time and fewest moves": "Estadísticas por juego: jugadas, ganadas, rachas, mejor tiempo y menos movimientos", "A Game of the Day, and a number for every deal so you can replay or share it": "Una partida del día y un número para cada reparto, para que puedas repetirlo o compartirlo", "Works offline, also when installed as an app": "Funciona sin conexión, también instalado como aplicación", "No account and no tracking: nothing leaves your browser": "Sin cuenta y sin rastreo: nada sale de tu navegador", "All games": "Todos los juegos", "AceCardGames: {0} classic solitaire card games, online since 2003.": "AceCardGames: {0} solitarios clásicos de cartas, en línea desde 2003.", "Free and <a href=\"{0}\">open source</a>.": "Gratis y de <a href=\"{0}\">código abierto</a>.", "Embed a game on your website": "Inserta un juego en tu web", "Play {0} free online, no download.": "Juega a {0} gratis en línea, sin descargas.", "A new game of {0}": "Una nueva partida de {0}", "Family": "Familia", "Decks": "Barajas", "One deck, 52 cards": "Una baraja, 52 cartas", "Two decks, 104 cards": "Dos barajas, 104 cartas", "Difficulty": "Dificultad", "About {0}": "Sobre {0}", "How to play {0}": "Cómo jugar a {0}", "The win chance is a rough estimate for a good player. The same rules are in the game under Help, Rules.": "La probabilidad de ganar es una estimación aproximada para un buen jugador. Encontrarás las mismas reglas en el juego, en Ayuda, Reglas.", "Play now": "Jugar ahora", "Playing on AceCardGames": "Jugar en AceCardGames", "Other solitaire games": "Otros solitarios", "Solitaire": "Solitario", "Card game": "Juego de cartas", "Solitaire games": "Solitarios", "{0}: rules and free online game": "{0}: reglas y juego gratis en línea", "Play {0} classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.": "Juega gratis en línea a {0} solitarios clásicos de cartas: Klondike, FreeCell, Spider, Yukon, Golf y más. Sin descargas y sin cuenta.", "Free solitaire card games": "Solitarios de cartas gratis", "{0} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.": "{0} solitarios clásicos de cartas que puedes jugar en tu navegador, en línea desde 2003. Elige un juego para leer las reglas o empieza a jugar ya.", "Play Solitaire": "Jugar al solitario", "Solitaire card games": "Solitarios de cartas", "Free solitaire card games: Klondike, FreeCell, Spider and more": "Solitarios de cartas gratis: Klondike, FreeCell, Spider y más", "{0} from {1}": "{0} de {1}", "{0} by {1} pixels": "{0} por {1} píxeles", "Fits the width of the page": "Se ajusta al ancho de la página", "Embed {0} solitaire card games on your website for free: copy the code of Klondike, FreeCell, Spider and more. No account and no tracking.": "Inserta {0} solitarios de cartas gratis en tu web: copia el código de Klondike, FreeCell, Spider y más. Sin cuenta y sin rastreo.", "Put any of the {0} games on your own website or blog, for free. Pick a game and a size, copy the code and paste it into your page.": "Pon cualquiera de los {0} juegos en tu propia web o blog, gratis. Elige un juego y un tamaño, copia el código y pégalo en tu página.", "Size": "Tamaño", "Copy code": "Copiar el código", "Preview": "Vista previa", "Good to know": "Bueno saber", "The game plays in a frame with everything it has: hints, undo, the demo, statistics and the Game of the Day.": "El juego funciona en un marco con todo lo que tiene: pistas, deshacer, la demostración, las estadísticas y la partida del día.", "It speaks the language of the browser of your visitor, and keeps the statistics in that browser. Nothing is sent to us or to you.": "Habla el idioma del navegador de tu visitante y guarda las estadísticas en ese navegador. No se envía nada, ni a nosotros ni a ti.", "Embedding is free, also on commercial websites. The line under the game links back to us; you may remove it, but we would like you to keep it.": "Insertarlo es gratis, también en webs comerciales. La línea bajo el juego enlaza con nosotros; puedes quitarla, pero nos gustaría que la dejaras.", "Copied": "Copiado", "Klondike Draw Three": "Klondike de tres cartas", "Klondike Draw One": "Klondike de una carta", "FreeCell": "FreeCell", "Baker's Dozen": "Baker's Dozen", "Yukon": "Yukon", "Carpet": "Carpet", "Pas Seul": "Pas Seul", "Golf": "Golf", "Eight Off": "Eight Off", "Fortress": "Fortress", "Spider Four Suits": "Spider de cuatro palos", "Spider Two Suits": "Spider de dos palos", "Spider One Suit": "Spider de un palo", "Klondike Solitaire (Draw Three)": "Solitario Klondike (de tres cartas)", "Klondike Solitaire (Draw One)": "Solitario Klondike (de una carta)", "FreeCell Solitaire": "Solitario FreeCell", "Baker's Dozen Solitaire": "Solitario Baker's Dozen", "Yukon Solitaire": "Solitario Yukon", "Carpet Solitaire": "Solitario Carpet", "Pas Seul Solitaire": "Solitario Pas Seul", "Golf Solitaire": "Solitario Golf", "Eight Off Solitaire": "Solitario Eight Off", "Fortress Solitaire": "Solitario Fortress", "Spider Solitaire (Four Suits)": "Solitario Spider (cuatro palos)", "Spider Solitaire (Two Suits)": "Solitario Spider (dos palos)", "Spider Solitaire (One Suit)": "Solitario Spider (un palo)", "Klondike": "Klondike", "Open games": "Juegos abiertos", "Spider": "Spider", "More games": "Más juegos" }, "fr": { "OK": "OK", "Cancel": "Annuler", "Put a card on every empty column before you deal": "Placez une carte sur chaque colonne vide avant de distribuer", "New Game": "Nouvelle partie", "There is nothing to play in this position.": "Aucun coup possible dans cette position.", "No moves found": "Aucun coup trouvé", "There are no more moves. Do you want to undo the last move?": "Il n'y a plus de coups possibles. Voulez-vous annuler le dernier coup ?", "No more moves": "Plus de coups possibles", "Undo": "Annuler", "The demo found no more moves.": "La démo ne trouve plus de coups possibles.", "Demo": "Démo", "{0} moves": "{0} coups", "Moves: {0}": "Coups : {0}", "Time: {0}": "Temps : {0}", "Automatic moves are off.": "Les coups automatiques sont désactivés.", "Automatic moves are on.": "Les coups automatiques sont activés.", "Paused": "En pause", "The clock is stopped. The cards are hidden until you continue.": "Le chronomètre est arrêté. Les cartes restent cachées jusqu'à ce que vous repreniez.", "Continue": "Reprendre", "Turn Cards Automatically": "Retourner les cartes automatiquement", "Card Animations": "Animation des cartes", "Winning Animation": "Animation de victoire", "Sounds": "Sons", "Show Status Bar": "Afficher la barre d'état", "Ask Before Restart and Exit": "Confirmer avant de recommencer et de quitter", "No Automatic Moves": "Pas de coups automatiques", "Automatic Moves When Safe": "Coups automatiques sans risque", "Always Automatic Moves": "Toujours des coups automatiques", "Blue Card Back": "Dos des cartes bleu", "Red Card Back": "Dos des cartes rouge", "Language...": "Langue...", "Full Screen": "Plein écran", "Game": "Partie", "Restart Game": "Recommencer la partie", "Select Game...": "Choisir un jeu...", "Game Number...": "Numéro de partie...", "Game of the Day...": "Partie du jour...", "Ctrl": "Ctrl", "Redo": "Rétablir", "Hint": "Indice", "Pause": "Pause", "Statistics...": "Statistiques...", "Exit": "Quitter", "Options": "Options", "Help": "Aide", "Rules...": "Règles...", "Keys...": "Touches...", "About...": "À propos...", "Menu": "Menu", "Close menu": "Fermer le menu", "Game {0}": "Partie {0}", "Cards go to the foundations when it is safe.": "Les cartes vont sur les fondations quand c'est sans risque.", "Cards always go to the foundations.": "Les cartes vont toujours sur les fondations.", "The winning animation is on.": "L'animation de victoire est activée.", "The winning animation is off.": "L'animation de victoire est désactivée.", "Restart and exit ask first.": "Recommencer et quitter demandent confirmation.", "Restart and exit no longer ask.": "Recommencer et quitter ne demandent plus confirmation.", "Turning cards automatically is on.": "Le retournement automatique des cartes est activé.", "Turning cards automatically is off.": "Le retournement automatique des cartes est désactivé.", "Animations are on.": "Les animations sont activées.", "Animations are off.": "Les animations sont désactivées.", "Sounds are on.": "Les sons sont activés.", "Sounds are off.": "Les sons sont désactivés.", "New game": "Nouvelle partie", "Restart game": "Recommencer la partie", "Select game": "Choisir un jeu", "Statistics": "Statistiques", "Undo / redo": "Annuler / rétablir", "Hint (again for the next)": "Indice (encore pour le suivant)", "Space": "Espace", "Deal from the stock": "Distribuer depuis le talon", "Automatic moves on or off": "Activer ou désactiver les coups automatiques", "Keys": "Touches", "Double click (or tap on a touch screen) to put a card away.": "Double-cliquez (ou touchez sur un écran tactile) pour ranger une carte.", "Close": "Fermer", "{0} plays now.": "{0} joue maintenant.", "Every number deals the same {0} game each time.": "Chaque numéro distribue toujours la même partie de {0}.", "Game number": "Numéro de partie", "Deal this game again from the start?": "Redistribuer cette partie depuis le début ?", "Restart": "Recommencer", "Do you want to stop playing? A game you started counts as lost.": "Voulez-vous arrêter de jouer ? Une partie commencée compte comme perdue.", "Playing": "En cours", "About {0}% of the games can be won": "Environ {0} % des parties peuvent être gagnées", "Win chance": "Chances de gain", "Select a game": "Choisissez un jeu", "Won": "Gagnées", "Played, not won yet": "Jouée, pas encore gagnée", "Not played yet": "Pas encore jouée", "Previous month": "Mois précédent", "Next month": "Mois suivant", "Today": "Aujourd'hui", "(today)": "(aujourd'hui)", "{0}, game {1}": "{0}, partie {1}", "Play": "Jouer", "Game of the Day": "Partie du jour", "{0} rules": "Règles de {0}", "Chosen": "Choisie", "Language of the browser": "Langue du navigateur", "Language": "Langue", "Thirteen classic solitaire card games in the browser.": "Treize jeux de solitaire classiques dans votre navigateur.", "author: {0}": "auteur : {0}", "Released under the MIT License.": "Publié sous licence MIT.", "About AceCardGames": "À propos d'AceCardGames", "Played": "Jouées", "Win %": "% gagnées", "Streak": "Série", "Best streak": "Meilleure série", "Best": "Record", "Best time": "Meilleur temps", "Time": "Temps", "Fewest moves": "Moins de coups", "Moves": "Coups", "Reset": "Remettre à zéro", "Set the statistics of all games back to zero?": "Remettre à zéro les statistiques de tous les jeux ?", "Reset statistics": "Remettre à zéro les statistiques", "You won game {0} of {1} in {2}, with {3} moves.": "Vous avez gagné la partie {0} de {1} en {2}, avec {3} coups.", "You won game {0} of {1}.": "Vous avez gagné la partie {0} de {1}.", "{0} of {1}": "{0} sur {1}", "Games won": "Parties gagnées", "Won in a row": "Gagnées d'affilée", "The demo played, so this game does not count.": "La démo a joué, cette partie ne compte donc pas.", "This game was not counted.": "Cette partie n'a pas été comptée.", "Deal a new game?": "Distribuer une nouvelle partie ?", "You won!": "Vous avez gagné !", "Not now": "Pas maintenant", "Player {0}": "Joueur {0}", "Play {0}": "Jouer à {0}", "Easy": "Facile", "Medium": "Moyen", "Hard": "Difficile", "Very hard": "Très difficile", "{0} games": "Jeux {0}", "Free, in the browser, on desktop, tablet and phone, with mouse or touch": "Gratuit, dans le navigateur, sur ordinateur, tablette et téléphone, à la souris ou au toucher", "Hints, undo, redo and a demo that plays the game for you": "Indices, annuler, rétablir et une démo qui joue la partie pour vous", "Statistics per game: played, won, streaks, best time and fewest moves": "Statistiques par jeu : parties jouées et gagnées, séries, meilleur temps et moins de coups", "A Game of the Day, and a number for every deal so you can replay or share it": "Une partie du jour, et un numéro pour chaque donne afin de la rejouer ou de la partager", "Works offline, also when installed as an app": "Fonctionne hors ligne, même installé comme application", "No account and no tracking: nothing leaves your browser": "Pas de compte ni de pistage : rien ne quitte votre navigateur", "All games": "Tous les jeux", "AceCardGames: {0} classic solitaire card games, online since 2003.": "AceCardGames : {0} jeux de solitaire classiques, en ligne depuis 2003.", "Free and <a href=\"{0}\">open source</a>.": "Gratuit et <a href=\"{0}\">open source</a>.", "Embed a game on your website": "Intégrer un jeu sur votre site", "Play {0} free online, no download.": "Jouez au {0} gratuitement en ligne, sans téléchargement.", "A new game of {0}": "Une nouvelle partie de {0}", "Family": "Famille", "Decks": "Jeux de cartes", "One deck, 52 cards": "Un jeu, 52 cartes", "Two decks, 104 cards": "Deux jeux, 104 cartes", "Difficulty": "Difficulté", "About {0}": "Environ {0}", "How to play {0}": "Comment jouer à {0}", "The win chance is a rough estimate for a good player. The same rules are in the game under Help, Rules.": "Les chances de gain sont une estimation approximative pour un bon joueur. Vous trouverez les mêmes règles dans le jeu, sous Aide, Règles.", "Play now": "Jouer maintenant", "Playing on AceCardGames": "Jouer sur AceCardGames", "Other solitaire games": "Autres jeux de solitaire", "Solitaire": "Solitaire", "Card game": "Jeu de cartes", "Solitaire games": "Jeux de solitaire", "{0}: rules and free online game": "{0} : règles et jeu gratuit en ligne", "Play {0} classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.": "Jouez gratuitement en ligne à {0} jeux de solitaire classiques : Klondike, FreeCell, Spider, Yukon, Golf et bien d'autres. Sans téléchargement, sans compte.", "Free solitaire card games": "Jeux de solitaire gratuits", "{0} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.": "{0} jeux de solitaire classiques à jouer dans votre navigateur, en ligne depuis 2003. Choisissez un jeu pour lire les règles, ou commencez à jouer tout de suite.", "Play Solitaire": "Jouer au solitaire", "Solitaire card games": "Jeux de solitaire", "Free solitaire card games: Klondike, FreeCell, Spider and more": "Jeux de solitaire gratuits : Klondike, FreeCell, Spider et bien d'autres", "{0} from {1}": "{0} sur {1}", "{0} by {1} pixels": "{0} sur {1} pixels", "Fits the width of the page": "S’adapte à la largeur de la page", "Embed {0} solitaire card games on your website for free: copy the code of Klondike, FreeCell, Spider and more. No account and no tracking.": "Intégrez {0} jeux de solitaire gratuitement sur votre site : copiez le code de Klondike, FreeCell, Spider et d’autres. Sans compte et sans pistage.", "Put any of the {0} games on your own website or blog, for free. Pick a game and a size, copy the code and paste it into your page.": "Mettez n’importe lequel des {0} jeux sur votre site ou votre blog, gratuitement. Choisissez un jeu et une taille, copiez le code et collez-le dans votre page.", "Size": "Taille", "Copy code": "Copier le code", "Preview": "Aperçu", "Good to know": "Bon à savoir", "The game plays in a frame with everything it has: hints, undo, the demo, statistics and the Game of the Day.": "Le jeu tourne dans un cadre avec tout ce qu’il propose : indices, annulation, la démo, les statistiques et la partie du jour.", "It speaks the language of the browser of your visitor, and keeps the statistics in that browser. Nothing is sent to us or to you.": "Il parle la langue du navigateur de votre visiteur et garde les statistiques dans ce navigateur. Rien n’est envoyé, ni à nous ni à vous.", "Embedding is free, also on commercial websites. The line under the game links back to us; you may remove it, but we would like you to keep it.": "L’intégration est gratuite, même sur un site commercial. La ligne sous le jeu renvoie vers nous ; vous pouvez la retirer, mais nous aimerions que vous la gardiez.", "Copied": "Copié", "Klondike Draw Three": "Klondike 3 cartes", "Klondike Draw One": "Klondike 1 carte", "FreeCell": "FreeCell", "Baker's Dozen": "Baker's Dozen", "Yukon": "Yukon", "Carpet": "Carpet", "Pas Seul": "Pas Seul", "Golf": "Golf", "Eight Off": "Eight Off", "Fortress": "Forteresse", "Spider Four Suits": "Spider 4 couleurs", "Spider Two Suits": "Spider 2 couleurs", "Spider One Suit": "Spider 1 couleur", "Klondike Solitaire (Draw Three)": "Solitaire Klondike (3 cartes)", "Klondike Solitaire (Draw One)": "Solitaire Klondike (1 carte)", "FreeCell Solitaire": "Solitaire FreeCell", "Baker's Dozen Solitaire": "Solitaire Baker's Dozen", "Yukon Solitaire": "Solitaire Yukon", "Carpet Solitaire": "Solitaire Carpet", "Pas Seul Solitaire": "Solitaire Pas Seul", "Golf Solitaire": "Solitaire Golf", "Eight Off Solitaire": "Solitaire Eight Off", "Fortress Solitaire": "Solitaire Forteresse", "Spider Solitaire (Four Suits)": "Spider Solitaire (4 couleurs)", "Spider Solitaire (Two Suits)": "Spider Solitaire (2 couleurs)", "Spider Solitaire (One Suit)": "Spider Solitaire (1 couleur)", "Klondike": "Klondike", "Open games": "Jeux à découvert", "Spider": "Spider", "More games": "Autres jeux" }, "it": { "OK": "OK", "Cancel": "Annulla", "Put a card on every empty column before you deal": "Metti una carta su ogni colonna vuota prima di distribuire", "New Game": "Nuova partita", "There is nothing to play in this position.": "Non ci sono mosse possibili in questa posizione.", "No moves found": "Nessuna mossa trovata", "There are no more moves. Do you want to undo the last move?": "Non ci sono più mosse. Vuoi annullare l'ultima mossa?", "No more moves": "Nessuna mossa possibile", "Undo": "Annulla mossa", "The demo found no more moves.": "La demo non ha trovato altre mosse.", "Demo": "Demo", "{0} moves": "{0} mosse", "Moves: {0}": "Mosse: {0}", "Time: {0}": "Tempo: {0}", "Automatic moves are off.": "Le mosse automatiche sono disattivate.", "Automatic moves are on.": "Le mosse automatiche sono attive.", "Paused": "In pausa", "The clock is stopped. The cards are hidden until you continue.": "Il tempo è fermo. Le carte restano nascoste finché non continui.", "Continue": "Continua", "Turn Cards Automatically": "Scopri le carte automaticamente", "Card Animations": "Animazioni delle carte", "Winning Animation": "Animazione di vittoria", "Sounds": "Suoni", "Show Status Bar": "Mostra barra di stato", "Ask Before Restart and Exit": "Chiedi prima di ricominciare e uscire", "No Automatic Moves": "Nessuna mossa automatica", "Automatic Moves When Safe": "Mosse automatiche se sicure", "Always Automatic Moves": "Sempre mosse automatiche", "Blue Card Back": "Dorso blu", "Red Card Back": "Dorso rosso", "Language...": "Lingua...", "Full Screen": "Schermo intero", "Game": "Partita", "Restart Game": "Ricomincia partita", "Select Game...": "Scegli gioco...", "Game Number...": "Numero partita...", "Game of the Day...": "Partita del giorno...", "Ctrl": "Ctrl", "Redo": "Ripeti", "Hint": "Suggerimento", "Pause": "Pausa", "Statistics...": "Statistiche...", "Exit": "Esci", "Options": "Opzioni", "Help": "Aiuto", "Rules...": "Regole...", "Keys...": "Tasti...", "About...": "Informazioni...", "Menu": "Menu", "Close menu": "Chiudi menu", "Game {0}": "Partita {0}", "Cards go to the foundations when it is safe.": "Le carte vanno sulle fondazioni quando è sicuro.", "Cards always go to the foundations.": "Le carte vanno sempre sulle fondazioni.", "The winning animation is on.": "L'animazione di vittoria è attiva.", "The winning animation is off.": "L'animazione di vittoria è disattivata.", "Restart and exit ask first.": "Prima di ricominciare e uscire viene chiesta conferma.", "Restart and exit no longer ask.": "Ricominciare e uscire non chiedono più conferma.", "Turning cards automatically is on.": "Le carte vengono scoperte automaticamente.", "Turning cards automatically is off.": "Le carte non vengono più scoperte automaticamente.", "Animations are on.": "Le animazioni sono attive.", "Animations are off.": "Le animazioni sono disattivate.", "Sounds are on.": "I suoni sono attivi.", "Sounds are off.": "I suoni sono disattivati.", "New game": "Nuova partita", "Restart game": "Ricomincia partita", "Select game": "Scegli gioco", "Statistics": "Statistiche", "Undo / redo": "Annulla / ripeti", "Hint (again for the next)": "Suggerimento (di nuovo per il successivo)", "Space": "Spazio", "Deal from the stock": "Distribuisci dal mazzo", "Automatic moves on or off": "Mosse automatiche sì o no", "Keys": "Tasti", "Double click (or tap on a touch screen) to put a card away.": "Fai doppio clic (o tocca sul touch screen) per mettere via una carta.", "Close": "Chiudi", "{0} plays now.": "Ora gioca {0}.", "Every number deals the same {0} game each time.": "Ogni numero distribuisce sempre la stessa partita di {0}.", "Game number": "Numero partita", "Deal this game again from the start?": "Vuoi ricominciare questa partita dall'inizio?", "Restart": "Ricomincia", "Do you want to stop playing? A game you started counts as lost.": "Vuoi smettere di giocare? Una partita iniziata conta come persa.", "Playing": "In corso", "About {0}% of the games can be won": "Circa il {0}% delle partite si può vincere", "Win chance": "Probabilità di vittoria", "Select a game": "Scegli un gioco", "Won": "Vinte", "Played, not won yet": "Giocata, non ancora vinta", "Not played yet": "Non ancora giocata", "Previous month": "Mese precedente", "Next month": "Mese successivo", "Today": "Oggi", "(today)": "(oggi)", "{0}, game {1}": "{0}, partita {1}", "Play": "Gioca", "Game of the Day": "Partita del giorno", "{0} rules": "Regole di {0}", "Chosen": "Scelta", "Language of the browser": "Lingua del browser", "Language": "Lingua", "Thirteen classic solitaire card games in the browser.": "Tredici solitari classici con le carte nel browser.", "author: {0}": "autore: {0}", "Released under the MIT License.": "Rilasciato con licenza MIT.", "About AceCardGames": "Informazioni su AceCardGames", "Played": "Giocate", "Win %": "% vinte", "Streak": "Serie", "Best streak": "Serie migliore", "Best": "Record", "Best time": "Tempo migliore", "Time": "Tempo", "Fewest moves": "Meno mosse", "Moves": "Mosse", "Reset": "Azzera", "Set the statistics of all games back to zero?": "Vuoi azzerare le statistiche di tutti i giochi?", "Reset statistics": "Azzera statistiche", "You won game {0} of {1} in {2}, with {3} moves.": "Hai vinto la partita {0} di {1} in {2}, con {3} mosse.", "You won game {0} of {1}.": "Hai vinto la partita {0} di {1}.", "{0} of {1}": "{0} su {1}", "Games won": "Partite vinte", "Won in a row": "Vinte di fila", "The demo played, so this game does not count.": "Ha giocato la demo, quindi questa partita non conta.", "This game was not counted.": "Questa partita non è stata contata.", "Deal a new game?": "Vuoi iniziare una nuova partita?", "You won!": "Hai vinto!", "Not now": "Non ora", "Player {0}": "Giocatore {0}", "Play {0}": "Gioca a {0}", "Easy": "Facile", "Medium": "Medio", "Hard": "Difficile", "Very hard": "Molto difficile", "{0} games": "Giochi {0}", "Free, in the browser, on desktop, tablet and phone, with mouse or touch": "Gratis, nel browser, su computer, tablet e telefono, con il mouse o il touch", "Hints, undo, redo and a demo that plays the game for you": "Suggerimenti, annulla, ripeti e una demo che gioca al posto tuo", "Statistics per game: played, won, streaks, best time and fewest moves": "Statistiche per gioco: partite giocate, vinte, serie, tempo migliore e meno mosse", "A Game of the Day, and a number for every deal so you can replay or share it": "Una partita del giorno e un numero per ogni distribuzione, così puoi rigiocarla o condividerla", "Works offline, also when installed as an app": "Funziona offline, anche se installato come app", "No account and no tracking: nothing leaves your browser": "Nessun account e nessun tracciamento: niente esce dal tuo browser", "All games": "Tutti i giochi", "AceCardGames: {0} classic solitaire card games, online since 2003.": "AceCardGames: {0} solitari classici con le carte, online dal 2003.", "Free and <a href=\"{0}\">open source</a>.": "Gratis e <a href=\"{0}\">open source</a>.", "Embed a game on your website": "Inserisci un gioco nel tuo sito", "Play {0} free online, no download.": "Gioca a {0} gratis online, senza download.", "A new game of {0}": "Una nuova partita di {0}", "Family": "Famiglia", "Decks": "Mazzi", "One deck, 52 cards": "Un mazzo, 52 carte", "Two decks, 104 cards": "Due mazzi, 104 carte", "Difficulty": "Difficoltà", "About {0}": "Informazioni su {0}", "How to play {0}": "Come si gioca a {0}", "The win chance is a rough estimate for a good player. The same rules are in the game under Help, Rules.": "La probabilità di vittoria è una stima approssimativa per un buon giocatore. Le stesse regole si trovano nel gioco sotto Aiuto, Regole.", "Play now": "Gioca ora", "Playing on AceCardGames": "Giocare su AceCardGames", "Other solitaire games": "Altri solitari", "Solitaire": "Solitario", "Card game": "Gioco di carte", "Solitaire games": "Solitari", "{0}: rules and free online game": "{0}: regole e gioco online gratis", "Play {0} classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.": "Gioca gratis online a {0} solitari classici con le carte: Klondike, FreeCell, Spider, Yukon, Golf e altri. Senza download, senza account.", "Free solitaire card games": "Solitari con le carte gratis", "{0} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.": "{0} solitari classici con le carte da giocare nel browser, online dal 2003. Scegli un gioco per leggere le regole, oppure inizia subito a giocare.", "Play Solitaire": "Gioca a solitario", "Solitaire card games": "Solitari con le carte", "Free solitaire card games: Klondike, FreeCell, Spider and more": "Solitari con le carte gratis: Klondike, FreeCell, Spider e altri", "{0} from {1}": "{0} da {1}", "{0} by {1} pixels": "{0} per {1} pixel", "Fits the width of the page": "Si adatta alla larghezza della pagina", "Embed {0} solitaire card games on your website for free: copy the code of Klondike, FreeCell, Spider and more. No account and no tracking.": "Inserisci {0} solitari con le carte gratis nel tuo sito: copia il codice di Klondike, FreeCell, Spider e altri. Nessun account e nessun tracciamento.", "Put any of the {0} games on your own website or blog, for free. Pick a game and a size, copy the code and paste it into your page.": "Metti uno qualsiasi dei {0} giochi sul tuo sito o blog, gratis. Scegli un gioco e una dimensione, copia il codice e incollalo nella tua pagina.", "Size": "Dimensione", "Copy code": "Copia il codice", "Preview": "Anteprima", "Good to know": "Buono a sapersi", "The game plays in a frame with everything it has: hints, undo, the demo, statistics and the Game of the Day.": "Il gioco funziona in un riquadro con tutto ciò che offre: suggerimenti, annulla mossa, la demo, le statistiche e la partita del giorno.", "It speaks the language of the browser of your visitor, and keeps the statistics in that browser. Nothing is sent to us or to you.": "Parla la lingua del browser del tuo visitatore e conserva le statistiche in quel browser. Non viene inviato nulla, né a noi né a te.", "Embedding is free, also on commercial websites. The line under the game links back to us; you may remove it, but we would like you to keep it.": "L’inserimento è gratuito, anche su siti commerciali. La riga sotto il gioco rimanda a noi; puoi toglierla, ma ci farebbe piacere se la lasciassi.", "Copied": "Copiato", "Klondike Draw Three": "Klondike tre carte", "Klondike Draw One": "Klondike una carta", "FreeCell": "FreeCell", "Baker's Dozen": "Baker's Dozen", "Yukon": "Yukon", "Carpet": "Carpet", "Pas Seul": "Pas Seul", "Golf": "Golf", "Eight Off": "Eight Off", "Fortress": "Fortress", "Spider Four Suits": "Spider quattro semi", "Spider Two Suits": "Spider due semi", "Spider One Suit": "Spider un seme", "Klondike Solitaire (Draw Three)": "Solitario Klondike (tre carte)", "Klondike Solitaire (Draw One)": "Solitario Klondike (una carta)", "FreeCell Solitaire": "Solitario FreeCell", "Baker's Dozen Solitaire": "Solitario Baker's Dozen", "Yukon Solitaire": "Solitario Yukon", "Carpet Solitaire": "Solitario Carpet", "Pas Seul Solitaire": "Solitario Pas Seul", "Golf Solitaire": "Solitario Golf", "Eight Off Solitaire": "Solitario Eight Off", "Fortress Solitaire": "Solitario Fortress", "Spider Solitaire (Four Suits)": "Solitario Spider (quattro semi)", "Spider Solitaire (Two Suits)": "Solitario Spider (due semi)", "Spider Solitaire (One Suit)": "Solitario Spider (un seme)", "Klondike": "Klondike", "Open games": "Solitari scoperti", "Spider": "Spider", "More games": "Altri giochi" }, "nl": { "OK": "OK", "Cancel": "Annuleren", "Put a card on every empty column before you deal": "Leg op elke lege stapel een kaart voordat je deelt", "New Game": "Nieuw spel", "There is nothing to play in this position.": "Er is in deze stand niets te spelen.", "No moves found": "Geen zetten gevonden", "There are no more moves. Do you want to undo the last move?": "Er zijn geen zetten meer. Wil je de laatste zet ongedaan maken?", "No more moves": "Geen zetten meer", "Undo": "Ongedaan maken", "The demo found no more moves.": "De demo vond geen zetten meer.", "Demo": "Demo", "{0} moves": "{0} zetten", "Moves: {0}": "Zetten: {0}", "Time: {0}": "Tijd: {0}", "Automatic moves are off.": "Automatische zetten staan uit.", "Automatic moves are on.": "Automatische zetten staan aan.", "Paused": "Gepauzeerd", "The clock is stopped. The cards are hidden until you continue.": "De klok staat stil. De kaarten zijn verborgen tot je verdergaat.", "Continue": "Doorgaan", "Turn Cards Automatically": "Kaarten automatisch omdraaien", "Card Animations": "Kaartanimaties", "Winning Animation": "Winnende animatie", "Sounds": "Geluiden", "Show Status Bar": "Statusbalk tonen", "Ask Before Restart and Exit": "Vragen voor opnieuw beginnen en afsluiten", "No Automatic Moves": "Geen automatische zetten", "Automatic Moves When Safe": "Automatische zetten als het veilig is", "Always Automatic Moves": "Altijd automatische zetten", "Blue Card Back": "Blauwe achterkant", "Red Card Back": "Rode achterkant", "Language...": "Taal...", "Full Screen": "Volledig scherm", "Game": "Spel", "Restart Game": "Spel opnieuw beginnen", "Select Game...": "Spel kiezen...", "Game Number...": "Spelnummer...", "Game of the Day...": "Spel van de dag...", "Ctrl": "Ctrl", "Redo": "Opnieuw uitvoeren", "Hint": "Hint", "Pause": "Pauze", "Statistics...": "Statistieken...", "Exit": "Afsluiten", "Options": "Opties", "Help": "Help", "Rules...": "Spelregels...", "Keys...": "Toetsen...", "About...": "Over...", "Menu": "Menu", "Close menu": "Menu sluiten", "Game {0}": "Spel {0}", "Cards go to the foundations when it is safe.": "Kaarten gaan naar de basisstapels als het veilig is.", "Cards always go to the foundations.": "Kaarten gaan altijd naar de basisstapels.", "The winning animation is on.": "De winnende animatie staat aan.", "The winning animation is off.": "De winnende animatie staat uit.", "Restart and exit ask first.": "Opnieuw beginnen en afsluiten vragen eerst.", "Restart and exit no longer ask.": "Opnieuw beginnen en afsluiten vragen niet meer.", "Turning cards automatically is on.": "Kaarten automatisch omdraaien staat aan.", "Turning cards automatically is off.": "Kaarten automatisch omdraaien staat uit.", "Animations are on.": "Animaties staan aan.", "Animations are off.": "Animaties staan uit.", "Sounds are on.": "Geluiden staan aan.", "Sounds are off.": "Geluiden staan uit.", "New game": "Nieuw spel", "Restart game": "Spel opnieuw beginnen", "Select game": "Spel kiezen", "Statistics": "Statistieken", "Undo / redo": "Ongedaan maken / opnieuw", "Hint (again for the next)": "Hint (nogmaals voor de volgende)", "Space": "Spatie", "Deal from the stock": "Delen uit de pot", "Automatic moves on or off": "Automatische zetten aan of uit", "Keys": "Toetsen", "Double click (or tap on a touch screen) to put a card away.": "Dubbelklik (of tik op een touchscreen) om een kaart weg te leggen.", "Close": "Sluiten", "{0} plays now.": "{0} speelt nu.", "Every number deals the same {0} game each time.": "Elk nummer deelt elke keer hetzelfde spel {0}.", "Game number": "Spelnummer", "Deal this game again from the start?": "Dit spel opnieuw vanaf het begin delen?", "Restart": "Opnieuw beginnen", "Do you want to stop playing? A game you started counts as lost.": "Wil je stoppen met spelen? Een begonnen spel telt als verloren.", "Playing": "Bezig", "About {0}% of the games can be won": "Ongeveer {0}% van de spellen is te winnen", "Win chance": "Winkans", "Select a game": "Kies een spel", "Won": "Gewonnen", "Played, not won yet": "Gespeeld, nog niet gewonnen", "Not played yet": "Nog niet gespeeld", "Previous month": "Vorige maand", "Next month": "Volgende maand", "Today": "Vandaag", "(today)": "(vandaag)", "{0}, game {1}": "{0}, spel {1}", "Play": "Spelen", "Game of the Day": "Spel van de dag", "{0} rules": "Spelregels {0}", "Chosen": "Gekozen", "Language of the browser": "Taal van de browser", "Language": "Taal", "Thirteen classic solitaire card games in the browser.": "Dertien klassieke patiencespellen in de browser.", "author: {0}": "auteur: {0}", "Released under the MIT License.": "Uitgebracht onder de MIT-licentie.", "About AceCardGames": "Over AceCardGames", "Played": "Gespeeld", "Win %": "Winst %", "Streak": "Reeks", "Best streak": "Beste reeks", "Best": "Beste", "Best time": "Beste tijd", "Time": "Tijd", "Fewest moves": "Minste zetten", "Moves": "Zetten", "Reset": "Wissen", "Set the statistics of all games back to zero?": "De statistieken van alle spellen op nul zetten?", "Reset statistics": "Statistieken wissen", "You won game {0} of {1} in {2}, with {3} moves.": "Je hebt spel {0} van {1} gewonnen in {2}, met {3} zetten.", "You won game {0} of {1}.": "Je hebt spel {0} van {1} gewonnen.", "{0} of {1}": "{0} van {1}", "Games won": "Spellen gewonnen", "Won in a row": "Op rij gewonnen", "The demo played, so this game does not count.": "De demo heeft gespeeld, dus dit spel telt niet mee.", "This game was not counted.": "Dit spel is niet meegeteld.", "Deal a new game?": "Een nieuw spel delen?", "You won!": "Je hebt gewonnen!", "Not now": "Niet nu", "Player {0}": "Speler {0}", "Play {0}": "Speel {0}", "Easy": "Makkelijk", "Medium": "Gemiddeld", "Hard": "Moeilijk", "Very hard": "Heel moeilijk", "{0} games": "{0}-spellen", "Free, in the browser, on desktop, tablet and phone, with mouse or touch": "Gratis, in de browser, op computer, tablet en telefoon, met muis of touchscreen", "Hints, undo, redo and a demo that plays the game for you": "Hints, ongedaan maken, opnieuw uitvoeren en een demo die het spel voor je speelt", "Statistics per game: played, won, streaks, best time and fewest moves": "Statistieken per spel: gespeeld, gewonnen, reeksen, beste tijd en minste zetten", "A Game of the Day, and a number for every deal so you can replay or share it": "Een Spel van de dag, en een nummer voor elk spel zodat je het opnieuw kunt spelen of kunt delen", "Works offline, also when installed as an app": "Werkt offline, ook als je het als app installeert", "No account and no tracking: nothing leaves your browser": "Geen account en geen tracking: niets verlaat je browser", "All games": "Alle spellen", "AceCardGames: {0} classic solitaire card games, online since 2003.": "AceCardGames: {0} klassieke patiencespellen, online sinds 2003.", "Free and <a href=\"{0}\">open source</a>.": "Gratis en <a href=\"{0}\">open source</a>.", "Embed a game on your website": "Zet een spel op je website", "Play {0} free online, no download.": "Speel {0} gratis online, zonder download.", "A new game of {0}": "Een nieuw spel {0}", "Family": "Familie", "Decks": "Kaartspellen", "One deck, 52 cards": "Eén spel, 52 kaarten", "Two decks, 104 cards": "Twee spellen, 104 kaarten", "Difficulty": "Moeilijkheid", "About {0}": "Over {0}", "How to play {0}": "Zo speel je {0}", "The win chance is a rough estimate for a good player. The same rules are in the game under Help, Rules.": "De winkans is een ruwe schatting voor een goede speler. Dezelfde spelregels staan in het spel onder Help, Spelregels.", "Play now": "Nu spelen", "Playing on AceCardGames": "Spelen op AceCardGames", "Other solitaire games": "Andere patiencespellen", "Solitaire": "Patience", "Card game": "Kaartspel", "Solitaire games": "Patiencespellen", "{0}: rules and free online game": "{0}: spelregels en gratis online spelen", "Play {0} classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.": "Speel {0} klassieke patiencespellen gratis online: Klondike, FreeCell, Spider, Yukon, Golf en meer. Geen download, geen account.", "Free solitaire card games": "Gratis patiencespellen", "{0} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.": "{0} klassieke patiencespellen die je in je browser speelt, online sinds 2003. Kies een spel om de spelregels te lezen, of begin meteen met spelen.", "Play Solitaire": "Patience spelen", "Solitaire card games": "Patiencespellen", "Free solitaire card games: Klondike, FreeCell, Spider and more": "Gratis patiencespellen: Klondike, FreeCell, Spider en meer", "{0} from {1}": "{0} van {1}", "{0} by {1} pixels": "{0} bij {1} pixels", "Fits the width of the page": "Past in de breedte van de pagina", "Embed {0} solitaire card games on your website for free: copy the code of Klondike, FreeCell, Spider and more. No account and no tracking.": "Zet {0} patiencespellen gratis op je website: kopieer de code van Klondike, FreeCell, Spider en meer. Geen account en geen tracking.", "Put any of the {0} games on your own website or blog, for free. Pick a game and a size, copy the code and paste it into your page.": "Zet elk van de {0} spellen gratis op je eigen website of blog. Kies een spel en een grootte, kopieer de code en plak hem in je pagina.", "Size": "Grootte", "Copy code": "Kopieer de code", "Preview": "Voorbeeld", "Good to know": "Goed om te weten", "The game plays in a frame with everything it has: hints, undo, the demo, statistics and the Game of the Day.": "Het spel speelt in een frame met alles erop en eraan: hints, ongedaan maken, de demo, statistieken en het spel van de dag.", "It speaks the language of the browser of your visitor, and keeps the statistics in that browser. Nothing is sent to us or to you.": "Het spreekt de taal van de browser van je bezoeker en bewaart de statistieken in die browser. Er wordt niets naar ons of naar jou gestuurd.", "Embedding is free, also on commercial websites. The line under the game links back to us; you may remove it, but we would like you to keep it.": "Insluiten is gratis, ook op commerciële websites. De regel onder het spel linkt naar ons; je mag hem weghalen, maar we zien hem graag staan.", "Copied": "Gekopieerd", "Klondike Draw Three": "Klondike Drie kaarten", "Klondike Draw One": "Klondike Eén kaart", "FreeCell": "FreeCell", "Baker's Dozen": "Baker's Dozen", "Yukon": "Yukon", "Carpet": "Carpet", "Pas Seul": "Pas Seul", "Golf": "Golf", "Eight Off": "Eight Off", "Fortress": "Fortress", "Spider Four Suits": "Spider Vier kleuren", "Spider Two Suits": "Spider Twee kleuren", "Spider One Suit": "Spider Eén kleur", "Klondike Solitaire (Draw Three)": "Klondike Patience (drie kaarten)", "Klondike Solitaire (Draw One)": "Klondike Patience (één kaart)", "FreeCell Solitaire": "FreeCell Patience", "Baker's Dozen Solitaire": "Baker's Dozen Patience", "Yukon Solitaire": "Yukon Patience", "Carpet Solitaire": "Carpet Patience", "Pas Seul Solitaire": "Pas Seul Patience", "Golf Solitaire": "Golf Patience", "Eight Off Solitaire": "Eight Off Patience", "Fortress Solitaire": "Fortress Patience", "Spider Solitaire (Four Suits)": "Spider Patience (vier kleuren)", "Spider Solitaire (Two Suits)": "Spider Patience (twee kleuren)", "Spider Solitaire (One Suit)": "Spider Patience (één kleur)", "Klondike": "Klondike", "Open games": "Open spellen", "Spider": "Spider", "More games": "Meer spellen" }, "pl": { "OK": "OK", "Cancel": "Anuluj", "Put a card on every empty column before you deal": "Zanim rozdasz karty, połóż kartę na każdej pustej kolumnie", "New Game": "Nowa gra", "There is nothing to play in this position.": "W tej sytuacji nie ma żadnego ruchu.", "No moves found": "Brak ruchów", "There are no more moves. Do you want to undo the last move?": "Nie ma już żadnych ruchów. Czy chcesz cofnąć ostatni ruch?", "No more moves": "Koniec ruchów", "Undo": "Cofnij", "The demo found no more moves.": "Demo nie znalazło więcej ruchów.", "Demo": "Demo", "{0} moves": "Ruchy: {0}", "Moves: {0}": "Ruchy: {0}", "Time: {0}": "Czas: {0}", "Automatic moves are off.": "Automatyczne ruchy są wyłączone.", "Automatic moves are on.": "Automatyczne ruchy są włączone.", "Paused": "Wstrzymano", "The clock is stopped. The cards are hidden until you continue.": "Zegar jest zatrzymany. Karty są ukryte, dopóki nie wznowisz gry.", "Continue": "Wznów", "Turn Cards Automatically": "Automatycznie odkrywaj karty", "Card Animations": "Animacje kart", "Winning Animation": "Animacja wygranej", "Sounds": "Dźwięki", "Show Status Bar": "Pokaż pasek stanu", "Ask Before Restart and Exit": "Pytaj przed ponownym rozpoczęciem i wyjściem", "No Automatic Moves": "Bez automatycznych ruchów", "Automatic Moves When Safe": "Automatyczne ruchy, gdy są bezpieczne", "Always Automatic Moves": "Zawsze automatyczne ruchy", "Blue Card Back": "Niebieski rewers kart", "Red Card Back": "Czerwony rewers kart", "Language...": "Język...", "Full Screen": "Pełny ekran", "Game": "Gra", "Restart Game": "Zacznij od nowa", "Select Game...": "Wybierz grę...", "Game Number...": "Numer gry...", "Game of the Day...": "Gra dnia...", "Ctrl": "Ctrl", "Redo": "Ponów", "Hint": "Podpowiedź", "Pause": "Pauza", "Statistics...": "Statystyki...", "Exit": "Zakończ", "Options": "Opcje", "Help": "Pomoc", "Rules...": "Zasady...", "Keys...": "Klawisze...", "About...": "O programie...", "Menu": "Menu", "Close menu": "Zamknij menu", "Game {0}": "Gra {0}", "Cards go to the foundations when it is safe.": "Karty trafiają na stosy docelowe, gdy jest to bezpieczne.", "Cards always go to the foundations.": "Karty zawsze trafiają na stosy docelowe.", "The winning animation is on.": "Animacja wygranej jest włączona.", "The winning animation is off.": "Animacja wygranej jest wyłączona.", "Restart and exit ask first.": "Przed ponownym rozpoczęciem i wyjściem pojawi się pytanie.", "Restart and exit no longer ask.": "Ponowne rozpoczęcie i wyjście nie wymagają już potwierdzenia.", "Turning cards automatically is on.": "Automatyczne odkrywanie kart jest włączone.", "Turning cards automatically is off.": "Automatyczne odkrywanie kart jest wyłączone.", "Animations are on.": "Animacje są włączone.", "Animations are off.": "Animacje są wyłączone.", "Sounds are on.": "Dźwięki są włączone.", "Sounds are off.": "Dźwięki są wyłączone.", "New game": "Nowa gra", "Restart game": "Zacznij od nowa", "Select game": "Wybierz grę", "Statistics": "Statystyki", "Undo / redo": "Cofnij / ponów", "Hint (again for the next)": "Podpowiedź (ponownie: następna)", "Space": "Spacja", "Deal from the stock": "Rozdaj z talii", "Automatic moves on or off": "Włącz lub wyłącz automatyczne ruchy", "Keys": "Klawisze", "Double click (or tap on a touch screen) to put a card away.": "Kliknij dwukrotnie (lub stuknij na ekranie dotykowym), aby odłożyć kartę.", "Close": "Zamknij", "{0} plays now.": "Teraz gra: {0}.", "Every number deals the same {0} game each time.": "Każdy numer za każdym razem rozdaje tę samą grę {0}.", "Game number": "Numer gry", "Deal this game again from the start?": "Rozdać tę grę ponownie od początku?", "Restart": "Od nowa", "Do you want to stop playing? A game you started counts as lost.": "Czy chcesz przestać grać? Rozpoczęta gra zostanie zaliczona jako przegrana.", "Playing": "W grze", "About {0}% of the games can be won": "Około {0}% gier można wygrać", "Win chance": "Szansa na wygraną", "Select a game": "Wybierz grę", "Won": "Wygrane", "Played, not won yet": "Rozegrana, jeszcze nie wygrana", "Not played yet": "Jeszcze nie rozegrana", "Previous month": "Poprzedni miesiąc", "Next month": "Następny miesiąc", "Today": "Dziś", "(today)": "(dziś)", "{0}, game {1}": "{0}, gra {1}", "Play": "Graj", "Game of the Day": "Gra dnia", "{0} rules": "Zasady: {0}", "Chosen": "Wybrany", "Language of the browser": "Język przeglądarki", "Language": "Język", "Thirteen classic solitaire card games in the browser.": "Trzynaście klasycznych pasjansów w przeglądarce.", "author: {0}": "autor: {0}", "Released under the MIT License.": "Udostępniono na licencji MIT.", "About AceCardGames": "O AceCardGames", "Played": "Rozegrane", "Win %": "% wygr.", "Streak": "Seria", "Best streak": "Najlepsza seria", "Best": "Rekord", "Best time": "Najlepszy czas", "Time": "Czas", "Fewest moves": "Najmniej ruchów", "Moves": "Ruchy", "Reset": "Wyzeruj", "Set the statistics of all games back to zero?": "Wyzerować statystyki wszystkich gier?", "Reset statistics": "Wyzeruj statystyki", "You won game {0} of {1} in {2}, with {3} moves.": "Wygrana! {1}, gra {0}. Czas: {2}, ruchy: {3}.", "You won game {0} of {1}.": "Wygrana! {1}, gra {0}.", "{0} of {1}": "{0} z {1}", "Games won": "Wygrane gry", "Won in a row": "Wygrane z rzędu", "The demo played, so this game does not count.": "Grało demo, więc ta gra się nie liczy.", "This game was not counted.": "Ta gra nie została policzona.", "Deal a new game?": "Rozdać nową grę?", "You won!": "Wygrana!", "Not now": "Nie teraz", "Player {0}": "Gracz {0}", "Play {0}": "Zagraj: {0}", "Easy": "Łatwy", "Medium": "Średni", "Hard": "Trudny", "Very hard": "Bardzo trudny", "{0} games": "Gry z rodziny {0}", "Free, in the browser, on desktop, tablet and phone, with mouse or touch": "Za darmo, w przeglądarce, na komputerze, tablecie i telefonie, myszą lub dotykiem", "Hints, undo, redo and a demo that plays the game for you": "Podpowiedzi, cofanie, ponawianie i demo, które zagra za ciebie", "Statistics per game: played, won, streaks, best time and fewest moves": "Statystyki każdej gry: rozegrane, wygrane, serie, najlepszy czas i najmniej ruchów", "A Game of the Day, and a number for every deal so you can replay or share it": "Gra dnia oraz numer każdego rozdania, aby można je było powtórzyć lub udostępnić", "Works offline, also when installed as an app": "Działa offline, także po zainstalowaniu jako aplikacja", "No account and no tracking: nothing leaves your browser": "Bez konta i bez śledzenia: nic nie opuszcza twojej przeglądarki", "All games": "Wszystkie gry", "AceCardGames: {0} classic solitaire card games, online since 2003.": "AceCardGames: klasyczne pasjanse ({0}), online od 2003 roku.", "Free and <a href=\"{0}\">open source</a>.": "Za darmo i z <a href=\"{0}\">otwartym kodem źródłowym</a>.", "Embed a game on your website": "Umieść grę na swojej stronie", "Play {0} free online, no download.": "Zagraj w {0} za darmo online, bez pobierania.", "A new game of {0}": "Nowa gra: {0}", "Family": "Rodzina", "Decks": "Talie", "One deck, 52 cards": "Jedna talia, 52 karty", "Two decks, 104 cards": "Dwie talie, 104 karty", "Difficulty": "Trudność", "About {0}": "Około {0}", "How to play {0}": "Jak grać: {0}", "The win chance is a rough estimate for a good player. The same rules are in the game under Help, Rules.": "Szansa na wygraną to przybliżone oszacowanie dla dobrego gracza. Te same zasady znajdziesz w grze w menu Pomoc, Zasady.", "Play now": "Zagraj teraz", "Playing on AceCardGames": "Gra na AceCardGames", "Other solitaire games": "Inne pasjanse", "Solitaire": "Pasjans", "Card game": "Gra karciana", "Solitaire games": "Pasjanse", "{0}: rules and free online game": "{0}: zasady i darmowa gra online", "Play {0} classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.": "Klasyczne pasjanse za darmo online, w sumie {0}: Klondike, FreeCell, Pająk, Yukon, Golf i inne. Bez pobierania, bez konta.", "Free solitaire card games": "Darmowe pasjanse", "{0} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.": "Klasyczne pasjanse w przeglądarce, w sumie {0}, online od 2003 roku. Wybierz grę, aby przeczytać zasady, albo od razu zacznij grać.", "Play Solitaire": "Graj w pasjansa", "Solitaire card games": "Pasjanse", "Free solitaire card games: Klondike, FreeCell, Spider and more": "Darmowe pasjanse: Klondike, FreeCell, Pająk i inne", "{0} from {1}": "{0} od {1}", "{0} by {1} pixels": "{0} na {1} pikseli", "Fits the width of the page": "Dopasowuje się do szerokości strony", "Embed {0} solitaire card games on your website for free: copy the code of Klondike, FreeCell, Spider and more. No account and no tracking.": "Umieść {0} pasjansów za darmo na swojej stronie: skopiuj kod Klondike, FreeCell, Spider i innych. Bez konta i bez śledzenia.", "Put any of the {0} games on your own website or blog, for free. Pick a game and a size, copy the code and paste it into your page.": "Umieść dowolną z {0} gier na swojej stronie lub blogu, za darmo. Wybierz grę i rozmiar, skopiuj kod i wklej go na swoją stronę.", "Size": "Rozmiar", "Copy code": "Skopiuj kod", "Preview": "Podgląd", "Good to know": "Warto wiedzieć", "The game plays in a frame with everything it has: hints, undo, the demo, statistics and the Game of the Day.": "Gra działa w ramce ze wszystkim, co ma: podpowiedziami, cofaniem, demo, statystykami i grą dnia.", "It speaks the language of the browser of your visitor, and keeps the statistics in that browser. Nothing is sent to us or to you.": "Mówi w języku przeglądarki odwiedzającego i trzyma statystyki w tej przeglądarce. Nic nie jest wysyłane ani do nas, ani do Ciebie.", "Embedding is free, also on commercial websites. The line under the game links back to us; you may remove it, but we would like you to keep it.": "Umieszczanie jest darmowe, także na stronach komercyjnych. Wiersz pod grą prowadzi do nas; możesz go usunąć, ale chcielibyśmy, żeby został.", "Copied": "Skopiowano", "Klondike Draw Three": "Klondike (po trzy karty)", "Klondike Draw One": "Klondike (po jednej karcie)", "FreeCell": "FreeCell", "Baker's Dozen": "Baker's Dozen", "Yukon": "Yukon", "Carpet": "Carpet", "Pas Seul": "Pas Seul", "Golf": "Golf", "Eight Off": "Eight Off", "Fortress": "Fortress", "Spider Four Suits": "Spider (cztery kolory)", "Spider Two Suits": "Spider (dwa kolory)", "Spider One Suit": "Spider (jeden kolor)", "Klondike Solitaire (Draw Three)": "Pasjans Klondike (po trzy karty)", "Klondike Solitaire (Draw One)": "Pasjans Klondike (po jednej karcie)", "FreeCell Solitaire": "Pasjans FreeCell", "Baker's Dozen Solitaire": "Pasjans Baker's Dozen", "Yukon Solitaire": "Pasjans Yukon", "Carpet Solitaire": "Pasjans Carpet", "Pas Seul Solitaire": "Pasjans Pas Seul", "Golf Solitaire": "Pasjans Golf", "Eight Off Solitaire": "Pasjans Eight Off", "Fortress Solitaire": "Pasjans Fortress", "Spider Solitaire (Four Suits)": "Pasjans Pająk (cztery kolory)", "Spider Solitaire (Two Suits)": "Pasjans Pająk (dwa kolory)", "Spider Solitaire (One Suit)": "Pasjans Pająk (jeden kolor)", "Klondike": "Klondike", "Open games": "Gry otwarte", "Spider": "Spider", "More games": "Inne gry" }, "pt": { "OK": "OK", "Cancel": "Cancelar", "Put a card on every empty column before you deal": "Coloque uma carta em cada coluna vazia antes de distribuir", "New Game": "Novo jogo", "There is nothing to play in this position.": "Não há nenhuma jogada possível nesta posição.", "No moves found": "Nenhuma jogada encontrada", "There are no more moves. Do you want to undo the last move?": "Não há mais jogadas. Deseja desfazer a última jogada?", "No more moves": "Sem mais jogadas", "Undo": "Desfazer", "The demo found no more moves.": "A demonstração não encontrou mais jogadas.", "Demo": "Demonstração", "{0} moves": "{0} jogadas", "Moves: {0}": "Jogadas: {0}", "Time: {0}": "Tempo: {0}", "Automatic moves are off.": "As jogadas automáticas estão desativadas.", "Automatic moves are on.": "As jogadas automáticas estão ativadas.", "Paused": "Em pausa", "The clock is stopped. The cards are hidden until you continue.": "O relógio está parado. As cartas ficam ocultas até você continuar.", "Continue": "Continuar", "Turn Cards Automatically": "Virar cartas automaticamente", "Card Animations": "Animações das cartas", "Winning Animation": "Animação de vitória", "Sounds": "Sons", "Show Status Bar": "Mostrar barra de status", "Ask Before Restart and Exit": "Perguntar antes de reiniciar e sair", "No Automatic Moves": "Sem jogadas automáticas", "Automatic Moves When Safe": "Jogadas automáticas quando seguro", "Always Automatic Moves": "Sempre jogadas automáticas", "Blue Card Back": "Verso azul", "Red Card Back": "Verso vermelho", "Language...": "Idioma...", "Full Screen": "Tela cheia", "Game": "Jogo", "Restart Game": "Reiniciar jogo", "Select Game...": "Escolher jogo...", "Game Number...": "Número do jogo...", "Game of the Day...": "Jogo do dia...", "Ctrl": "Ctrl", "Redo": "Refazer", "Hint": "Dica", "Pause": "Pausa", "Statistics...": "Estatísticas...", "Exit": "Sair", "Options": "Opções", "Help": "Ajuda", "Rules...": "Regras...", "Keys...": "Teclas...", "About...": "Sobre...", "Menu": "Menu", "Close menu": "Fechar menu", "Game {0}": "Jogo {0}", "Cards go to the foundations when it is safe.": "As cartas vão para as fundações quando for seguro.", "Cards always go to the foundations.": "As cartas vão sempre para as fundações.", "The winning animation is on.": "A animação de vitória está ativada.", "The winning animation is off.": "A animação de vitória está desativada.", "Restart and exit ask first.": "Reiniciar e sair pedem confirmação.", "Restart and exit no longer ask.": "Reiniciar e sair não pedem mais confirmação.", "Turning cards automatically is on.": "Virar cartas automaticamente está ativado.", "Turning cards automatically is off.": "Virar cartas automaticamente está desativado.", "Animations are on.": "As animações estão ativadas.", "Animations are off.": "As animações estão desativadas.", "Sounds are on.": "Os sons estão ativados.", "Sounds are off.": "Os sons estão desativados.", "New game": "Novo jogo", "Restart game": "Reiniciar jogo", "Select game": "Escolher jogo", "Statistics": "Estatísticas", "Undo / redo": "Desfazer / refazer", "Hint (again for the next)": "Dica (de novo para a próxima)", "Space": "Espaço", "Deal from the stock": "Distribuir do monte", "Automatic moves on or off": "Ativar ou desativar jogadas automáticas", "Keys": "Teclas", "Double click (or tap on a touch screen) to put a card away.": "Clique duas vezes (ou toque, numa tela sensível ao toque) para guardar uma carta.", "Close": "Fechar", "{0} plays now.": "{0} joga agora.", "Every number deals the same {0} game each time.": "Cada número distribui sempre o mesmo jogo de {0}.", "Game number": "Número do jogo", "Deal this game again from the start?": "Distribuir este jogo de novo desde o início?", "Restart": "Reiniciar", "Do you want to stop playing? A game you started counts as lost.": "Deseja parar de jogar? Um jogo iniciado conta como perdido.", "Playing": "Jogando", "About {0}% of the games can be won": "Cerca de {0}% dos jogos podem ser ganhos", "Win chance": "Chance de vitória", "Select a game": "Escolha um jogo", "Won": "Ganho", "Played, not won yet": "Jogado, ainda não ganho", "Not played yet": "Ainda não jogado", "Previous month": "Mês anterior", "Next month": "Próximo mês", "Today": "Hoje", "(today)": "(hoje)", "{0}, game {1}": "{0}, jogo {1}", "Play": "Jogar", "Game of the Day": "Jogo do dia", "{0} rules": "Regras de {0}", "Chosen": "Escolhido", "Language of the browser": "Idioma do navegador", "Language": "Idioma", "Thirteen classic solitaire card games in the browser.": "Treze jogos clássicos de paciência no navegador.", "author: {0}": "autor: {0}", "Released under the MIT License.": "Publicado sob a licença MIT.", "About AceCardGames": "Sobre o AceCardGames", "Played": "Jogados", "Win %": "% vitórias", "Streak": "Série", "Best streak": "Melhor série", "Best": "Melhor", "Best time": "Melhor tempo", "Time": "Tempo", "Fewest moves": "Menos jogadas", "Moves": "Jogadas", "Reset": "Zerar", "Set the statistics of all games back to zero?": "Zerar as estatísticas de todos os jogos?", "Reset statistics": "Zerar estatísticas", "You won game {0} of {1} in {2}, with {3} moves.": "Você ganhou o jogo {0} de {1} em {2}, com {3} jogadas.", "You won game {0} of {1}.": "Você ganhou o jogo {0} de {1}.", "{0} of {1}": "{0} de {1}", "Games won": "Jogos ganhos", "Won in a row": "Vitórias seguidas", "The demo played, so this game does not count.": "A demonstração jogou, por isso este jogo não conta.", "This game was not counted.": "Este jogo não foi contado.", "Deal a new game?": "Distribuir um novo jogo?", "You won!": "Você ganhou!", "Not now": "Agora não", "Player {0}": "Jogador {0}", "Play {0}": "Jogar {0}", "Easy": "Fácil", "Medium": "Médio", "Hard": "Difícil", "Very hard": "Muito difícil", "{0} games": "Jogos de {0}", "Free, in the browser, on desktop, tablet and phone, with mouse or touch": "Grátis, no navegador, no computador, tablet e celular, com mouse ou toque", "Hints, undo, redo and a demo that plays the game for you": "Dicas, desfazer, refazer e uma demonstração que joga por você", "Statistics per game: played, won, streaks, best time and fewest moves": "Estatísticas por jogo: jogados, ganhos, séries, melhor tempo e menos jogadas", "A Game of the Day, and a number for every deal so you can replay or share it": "Um jogo do dia, e um número para cada distribuição para você jogar de novo ou compartilhar", "Works offline, also when installed as an app": "Funciona offline, também quando instalado como app", "No account and no tracking: nothing leaves your browser": "Sem conta e sem rastreamento: nada sai do seu navegador", "All games": "Todos os jogos", "AceCardGames: {0} classic solitaire card games, online since 2003.": "AceCardGames: {0} jogos clássicos de paciência, online desde 2003.", "Free and <a href=\"{0}\">open source</a>.": "Grátis e de <a href=\"{0}\">código aberto</a>.", "Embed a game on your website": "Incorpore um jogo no seu site", "Play {0} free online, no download.": "Jogue {0} grátis online, sem download.", "A new game of {0}": "Um novo jogo de {0}", "Family": "Família", "Decks": "Baralhos", "One deck, 52 cards": "Um baralho, 52 cartas", "Two decks, 104 cards": "Dois baralhos, 104 cartas", "Difficulty": "Dificuldade", "About {0}": "Cerca de {0}", "How to play {0}": "Como jogar {0}", "The win chance is a rough estimate for a good player. The same rules are in the game under Help, Rules.": "A chance de vitória é uma estimativa aproximada para um bom jogador. As mesmas regras estão no jogo, em Ajuda, Regras.", "Play now": "Jogar agora", "Playing on AceCardGames": "Jogar no AceCardGames", "Other solitaire games": "Outros jogos de paciência", "Solitaire": "Paciência", "Card game": "Jogo de cartas", "Solitaire games": "Jogos de paciência", "{0}: rules and free online game": "{0}: regras e jogo online grátis", "Play {0} classic solitaire card games free online: Klondike, FreeCell, Spider, Yukon, Golf and more. No download, no account.": "Jogue {0} jogos clássicos de paciência grátis online: Klondike, FreeCell, Spider, Yukon, Golf e mais. Sem download, sem conta.", "Free solitaire card games": "Jogos de paciência grátis", "{0} classic solitaire card games that you can play in your browser, online since 2003. Pick a game to read the rules, or start playing right away.": "{0} jogos clássicos de paciência que você pode jogar no navegador, online desde 2003. Escolha um jogo para ler as regras, ou comece a jogar agora mesmo.", "Play Solitaire": "Jogar Paciência", "Solitaire card games": "Jogos de paciência", "Free solitaire card games: Klondike, FreeCell, Spider and more": "Jogos de paciência grátis: Klondike, FreeCell, Spider e mais", "{0} from {1}": "{0} de {1}", "{0} by {1} pixels": "{0} por {1} píxeis", "Fits the width of the page": "Ajusta-se à largura da página", "Embed {0} solitaire card games on your website for free: copy the code of Klondike, FreeCell, Spider and more. No account and no tracking.": "Incorpore {0} jogos de paciência grátis no seu site: copie o código de Klondike, FreeCell, Spider e mais. Sem conta e sem rastreio.", "Put any of the {0} games on your own website or blog, for free. Pick a game and a size, copy the code and paste it into your page.": "Coloque qualquer um dos {0} jogos no seu site ou blogue, grátis. Escolha um jogo e um tamanho, copie o código e cole-o na sua página.", "Size": "Tamanho", "Copy code": "Copiar o código", "Preview": "Pré-visualização", "Good to know": "Bom saber", "The game plays in a frame with everything it has: hints, undo, the demo, statistics and the Game of the Day.": "O jogo corre numa moldura com tudo o que tem: dicas, desfazer, a demonstração, as estatísticas e o jogo do dia.", "It speaks the language of the browser of your visitor, and keeps the statistics in that browser. Nothing is sent to us or to you.": "Fala a língua do navegador do seu visitante e guarda as estatísticas nesse navegador. Nada é enviado, nem para nós nem para si.", "Embedding is free, also on commercial websites. The line under the game links back to us; you may remove it, but we would like you to keep it.": "Incorporar é grátis, também em sites comerciais. A linha por baixo do jogo tem uma ligação para nós; pode removê-la, mas gostávamos que a mantivesse.", "Copied": "Copiado", "Klondike Draw Three": "Klondike Três Cartas", "Klondike Draw One": "Klondike Uma Carta", "FreeCell": "FreeCell", "Baker's Dozen": "Baker's Dozen", "Yukon": "Yukon", "Carpet": "Carpet", "Pas Seul": "Pas Seul", "Golf": "Golf", "Eight Off": "Eight Off", "Fortress": "Fortress", "Spider Four Suits": "Spider Quatro Naipes", "Spider Two Suits": "Spider Dois Naipes", "Spider One Suit": "Spider Um Naipe", "Klondike Solitaire (Draw Three)": "Paciência Klondike (Três Cartas)", "Klondike Solitaire (Draw One)": "Paciência Klondike (Uma Carta)", "FreeCell Solitaire": "Paciência FreeCell", "Baker's Dozen Solitaire": "Paciência Baker's Dozen", "Yukon Solitaire": "Paciência Yukon", "Carpet Solitaire": "Paciência Carpet", "Pas Seul Solitaire": "Paciência Pas Seul", "Golf Solitaire": "Paciência Golf", "Eight Off Solitaire": "Paciência Eight Off", "Fortress Solitaire": "Paciência Fortress", "Spider Solitaire (Four Suits)": "Paciência Spider (Quatro Naipes)", "Spider Solitaire (Two Suits)": "Paciência Spider (Dois Naipes)", "Spider Solitaire (One Suit)": "Paciência Spider (Um Naipe)", "Klondike": "Klondike", "Open games": "Jogos abertos", "Spider": "Spider", "More games": "Mais jogos" } };
        // the rules as HTML by language, by the English title of the game ("intro" for the introduction)
        Translations.rules = { "de": { "intro": "<p>In den meisten Spielen legst du auf den <b>Ablagestapeln</b> (den leeren Stapeln mit einem Kreis) die Karten einer Farbe vom Ass bis zum König ab.</p>", "Klondike Draw One": "<p>Dasselbe Spiel wie Klondike Drei Karten, aber die Karten werden einzeln vom Talon genommen. Dadurch ist es viel leichter zu gewinnen.</p><p>Klicke auf den verdeckten Talon oben links, um eine Karte zu nehmen und offen auf den Abwurfstapel zu legen. Ist der Talon leer, klicke darauf, um den Abwurfstapel umzudrehen und den Talon erneut durchzugehen, so oft du willst. Nur die oberste Karte des Abwurfstapels darf gezogen werden. Auf den sieben Spielstapeln legst du absteigend in wechselnden Farben an. Eine oberste Karte kann auf einen Ablagestapel gezogen werden, oder eine oder mehrere Karten können von einem Spielstapel auf einen anderen gezogen werden. Auf einen leeren Spielstapel darf nur ein König gelegt werden. Eine Karte darf auch von einem Ablagestapel zurück auf einen Spielstapel gelegt werden.</p>", "Klondike Draw Three": "<p>Die meisten Leute nennen Klondike einfach \"Solitär\", weil es unter diesem Namen in Microsoft Windows enthalten ist.</p><p>Klicke auf den verdeckten Talon oben links, um drei Karten zu nehmen und offen auf den Abwurfstapel zu legen. Nur die oberste Karte des Abwurfstapels darf gezogen werden. Auf den sieben Spielstapeln legst du absteigend in wechselnden Farben an. Eine oberste Karte kann auf einen Ablagestapel gezogen werden, oder eine oder mehrere Karten können von einem Spielstapel auf einen anderen gezogen werden. Auf einen leeren Spielstapel darf nur ein König gelegt werden. Eine Karte darf auch von einem Ablagestapel zurück auf einen Spielstapel gelegt werden.</p>", "Pas Seul": "<p>Eine Klondike-Variante, bei der du den Talon nur einmal durchgehen darfst. Der Name bezeichnet einen Solotanz im Ballett.</p><p>Klicke auf den verdeckten Talon oben links, um eine Karte zu nehmen und offen auf den Abwurfstapel zu legen. Nur die oberste Karte des Abwurfstapels darf gezogen werden, auf einen Ablagestapel oder auf einen der sechs Spielstapel. Auf den Spielstapeln legst du absteigend in wechselnden Farben an. Eine oberste Karte kann auf einen Ablagestapel gezogen werden, oder eine oder mehrere Karten können von einem Spielstapel auf einen anderen gezogen werden. Auf einen leeren Spielstapel darf jede Karte gelegt werden.</p>", "Yukon": "<p>Yukon sieht aus wie Klondike, aber alle Karten werden zu Beginn ausgeteilt und es gibt keinen Talon.</p><p>Auf den sieben Spielstapeln legst du absteigend in wechselnden Farben an. Eine oberste Karte kann auf einen Ablagestapel gezogen werden. Jede offene Karte kann zusammen mit allen Karten darüber auf einen anderen Spielstapel gezogen werden, auch wenn diese nicht in der richtigen Reihenfolge liegen. Auf einen leeren Spielstapel darf nur ein König gelegt werden.</p>", "FreeCell": "<p>FreeCell ist (wie Klondike) in Microsoft Windows enthalten. Berühmt ist es für Spiel Nr. 11982, das noch nie gelöst wurde.</p><p>Auf den acht Spielstapeln legst du absteigend in wechselnden Farben an. Nur die oberste Karte eines Stapels kann gezogen werden: auf einen anderen Stapel, auf einen Ablagestapel oder in eine der vier freien Zellen oben links. Eine freie Zelle fasst immer nur eine Karte. Auf einen leeren Spielstapel darf jede Karte gelegt werden. Du kannst mehrere Karten auf einmal ziehen, wenn genug freie Zellen verfügbar sind.</p>", "Eight Off": "<p>Eight Off ähnelt Baker's Dozen, ist nach dem Mathematiker C.L. Baker benannt und ein Vorläufer des bekannteren FreeCell.</p><p>Auf den acht Spielstapeln legst du absteigend in derselben Farbe an. Nur die oberste Karte eines Stapels kann gezogen werden: auf einen anderen Stapel, auf einen Ablagestapel oder in eine der acht freien Zellen links und rechts. Eine freie Zelle fasst immer nur eine Karte. Auf einen leeren Spielstapel darf jede Karte gelegt werden. Du kannst mehrere Karten auf einmal ziehen, wenn genug freie Zellen verfügbar sind.</p>", "Baker's Dozen": "<p>Baker's Dozen ist ein einfaches, aber strategisches offenes Solitär: Alle Karten sind von Anfang an sichtbar.</p><p>Auf den dreizehn Spielstapeln legst du absteigend an, unabhängig von der Farbe. Nur die oberste Karte eines Stapels kann gezogen werden, auf einen Ablagestapel oder auf einen anderen Spielstapel. Auf einen leeren Spielstapel darf keine Karte gelegt werden.</p>", "Fortress": "<p>Festung ist eine Patience mit einem Blatt, sehr ähnlich wie Belagerte Burg.</p><p>Auf den zehn Spielstapeln legst du aufsteigend oder absteigend an, unabhängig von der Farbe. Nur eine oberste Karte kann gezogen werden, auf einen Ablagestapel oder auf einen anderen Spielstapel. Auf einen leeren Spielstapel darf nur ein König gelegt werden.</p>", "Spider One Suit": "<p>Spider ist ein klassisches Spiel mit zwei Blättern und gehört zu den beliebtesten Solitär-Spielen. Mit einer Farbe lernst du es am leichtesten.</p><p>Lege auf den zehn Spielstapeln vom König bis zum Ass an und verschiebe vollständige Reihen von dreizehn Karten auf die Ablagestapel oben. Alle absteigend geordneten Karten können zusammen gezogen werden, auf einen anderen Spielstapel oder als vollständige Reihe (König bis Ass) auf einen Ablagestapel. Auf einen leeren Spielstapel darf jede Karte gelegt werden. Wenn du nicht weiterkommst, klicke auf den Talon oben links, um auf jeden Spielstapel eine offene Karte zu legen.</p>", "Spider Two Suits": "<p>Spider mit zwei Farben ist ein Geschicklichkeitsspiel, das ein guter Spieler ab und zu gewinnt.</p><p>Lege auf den zehn Spielstapeln vom König bis zum Ass an und verschiebe vollständige Reihen von dreizehn Karten in einer Farbe auf die Ablagestapel oben. Du kannst unabhängig von der Farbe absteigend anlegen, aber nur Karten in derselben Farbe und in absteigender Reihenfolge können zusammen gezogen werden. Eine vollständige Reihe (König bis Ass in einer Farbe) kann auf einen Ablagestapel. Auf einen leeren Spielstapel darf jede Karte gelegt werden. Wenn du nicht weiterkommst, klicke auf den Talon oben links, um auf jeden Spielstapel eine offene Karte zu legen.</p>", "Spider Four Suits": "<p>Spider mit vier Farben ist ein schweres Geschicklichkeitsspiel und die echte Prüfung für Spider-Spieler.</p><p>Die Regeln sind dieselben wie bei Spider Zwei Farben, aber mit allen vier Farben im Spiel ist es viel schwerer, vollständige Reihen in einer Farbe zu bilden.</p>", "Carpet": "<p>Bei Teppich liegen die Asse schon auf den Ablagestapeln. Ziel ist es, alle anderen Karten darauf abzulegen.</p><p>Klicke auf den verdeckten Talon oben links, um eine Karte zu nehmen und offen auf den Abwurfstapel zu legen. Nur die oberste Karte des Abwurfstapels darf gezogen werden, auf einen Ablagestapel oder in eine der zwanzig freien Zellen (den Teppich) in der Mitte. Eine freie Zelle fasst immer nur eine Karte. Der Talon wird nicht erneut durchgegangen. Versuche, so viele freie Zellen wie möglich zu leeren, indem du ihre Karten auf die Ablagestapel legst.</p>", "Golf": "<p>Golf ist eines der klassischen und bekanntesten Solitär-Spiele. Ursprünglich hieß es One Foundation (ein Ablagestapel), weil alle Karten auf einen einzigen Stapel gespielt werden.</p><p>Lege alle Karten auf den Abwurfstapel neben dem Talon. Lege jeweils eine Karte von einem der Spielstapel auf den Abwurfstapel, die einen Wert höher oder niedriger ist als seine oberste Karte, unabhängig von der Farbe. Auf den Spielstapeln kannst du nicht anlegen. Klicke auf den Talon, wenn du nicht ziehen kannst. Der Talon wird nicht erneut durchgegangen.</p>" }, "es": { "intro": "<p>En la mayoría de los juegos construyes del As al Rey por palos en las <b>fundaciones</b>: los montones vacíos con un círculo.</p>", "Klondike Draw One": "<p>El mismo juego que Klondike de tres cartas, pero las cartas se sacan del mazo de una en una, lo que hace mucho más fácil ganar.</p><p>Haz clic en el mazo cerrado de la esquina superior izquierda para sacar una carta y ponerla boca arriba en la pila de descarte. Cuando el mazo se acabe, haz clic en él para dar la vuelta a la pila de descarte y recorrer el mazo otra vez, tantas veces como quieras. Solo se puede arrastrar la carta superior de la pila de descarte. En las siete columnas construyes en orden descendente alternando colores. Puedes arrastrar una carta superior a una fundación, o una o más cartas de una columna a otra. En una columna vacía solo se pueden poner Reyes. También puedes devolver una carta de una fundación a una columna.</p>", "Klondike Draw Three": "<p>Mucha gente llama a Klondike simplemente \"Solitario\", porque con ese nombre se incluyó en Microsoft Windows.</p><p>Haz clic en el mazo cerrado de la esquina superior izquierda para sacar tres cartas y ponerlas boca arriba en la pila de descarte. Solo se puede arrastrar la carta superior de la pila de descarte. En las siete columnas construyes en orden descendente alternando colores. Puedes arrastrar una carta superior a una fundación, o una o más cartas de una columna a otra. En una columna vacía solo se pueden poner Reyes. También puedes devolver una carta de una fundación a una columna.</p>", "Pas Seul": "<p>Una variante de Klondike en la que solo se puede recorrer el mazo una vez. El nombre se refiere a una secuencia de baile para una sola persona.</p><p>Haz clic en el mazo cerrado de la esquina superior izquierda para sacar una carta y ponerla boca arriba en la pila de descarte. Solo se puede arrastrar la carta superior de la pila de descarte, a una fundación o a una de las seis columnas. En las columnas construyes en orden descendente alternando colores. Puedes arrastrar una carta superior a una fundación, o una o más cartas de una columna a otra. En una columna vacía se puede poner cualquier carta.</p>", "Yukon": "<p>Yukon se parece a Klondike, pero todas las cartas se reparten al principio y no hay mazo.</p><p>En las siete columnas construyes en orden descendente alternando colores. Puedes arrastrar una carta superior a una fundación. Cualquier carta boca arriba se puede arrastrar a otra columna junto con todas las cartas que tiene encima, aunque no estén en orden. En una columna vacía solo se pueden poner Reyes.</p>", "FreeCell": "<p>FreeCell se incluyó (igual que Klondike) en Microsoft Windows. Es famoso por la partida n.º 11982, que nunca se ha resuelto.</p><p>En las ocho columnas construyes en orden descendente alternando colores. Solo se puede arrastrar la carta superior de una columna: a otra columna, a una fundación o a una de las cuatro celdas libres de la esquina superior izquierda. Cada celda libre admite una sola carta. En una columna vacía se puede poner cualquier carta. Puedes arrastrar varias cartas a la vez si hay suficientes celdas libres disponibles.</p>", "Eight Off": "<p>Eight Off se parece a Baker's Dozen, lleva el nombre del matemático C.L. Baker y es un precursor del más popular FreeCell.</p><p>En las ocho columnas construyes en orden descendente del mismo palo. Solo se puede arrastrar la carta superior de una columna: a otra columna, a una fundación o a una de las ocho celdas libres de la izquierda y la derecha. Cada celda libre admite una sola carta. En una columna vacía se puede poner cualquier carta. Puedes arrastrar varias cartas a la vez si hay suficientes celdas libres disponibles.</p>", "Baker's Dozen": "<p>Baker's Dozen es un solitario abierto, sencillo pero estratégico: todas las cartas están a la vista desde el principio.</p><p>En las trece columnas construyes en orden descendente sin importar el palo. Solo se puede arrastrar la carta superior de una columna, a una fundación o a otra columna. En una columna vacía no se puede poner ninguna carta.</p>", "Fortress": "<p>Fortress es un solitario de una baraja, muy parecido a Beleaguered Castle.</p><p>En las diez columnas construyes en orden ascendente o descendente sin importar el palo. Solo se puede arrastrar una carta superior, a una fundación o a otra columna. En una columna vacía solo se pueden poner Reyes.</p>", "Spider One Suit": "<p>Spider es un clásico de dos barajas y uno de los solitarios más populares. Con un solo palo es la forma más fácil de aprenderlo.</p><p>Construye del Rey al As en las diez columnas y mueve series completas de trece cartas a las fundaciones de arriba. Todas las cartas en orden descendente se pueden arrastrar a la vez, a otra columna, o como serie completa (del Rey al As) a una fundación. En una columna vacía se puede poner cualquier carta. Cuando no puedas seguir, haz clic en el mazo de la esquina superior izquierda para poner una carta boca arriba encima de cada columna.</p>", "Spider Two Suits": "<p>Spider de dos palos es un juego de habilidad que un buen jugador gana de vez en cuando.</p><p>Construye del Rey al As en las diez columnas y mueve series completas de trece cartas del mismo palo a las fundaciones de arriba. Puedes construir en orden descendente sin importar el palo, pero solo se pueden arrastrar juntas las cartas del mismo palo en orden descendente. Una serie completa (del Rey al As del mismo palo) puede ir a una fundación. En una columna vacía se puede poner cualquier carta. Cuando no puedas seguir, haz clic en el mazo de la esquina superior izquierda para poner una carta boca arriba encima de cada columna.</p>", "Spider Four Suits": "<p>Spider de cuatro palos es un juego de habilidad difícil y la verdadera prueba para los jugadores de Spider.</p><p>Las reglas son las mismas que en Spider de dos palos, pero con los cuatro palos en juego es mucho más difícil formar series completas del mismo palo.</p>", "Carpet": "<p>En Carpet los Ases ya están repartidos en las fundaciones. El objetivo es poner encima todas las demás cartas.</p><p>Haz clic en el mazo cerrado de la esquina superior izquierda para sacar una carta y ponerla boca arriba en la pila de descarte. Solo se puede arrastrar la carta superior de la pila de descarte, a una fundación o a una de las veinte celdas libres (la alfombra) del centro. Cada celda libre admite una sola carta. No se puede volver a repartir. Intenta vaciar tantas celdas libres como puedas moviendo sus cartas a las fundaciones.</p>", "Golf": "<p>Golf es uno de los solitarios clásicos más conocidos. Al principio se llamaba One Foundation (una fundación), porque el objetivo es llevar todas las cartas a un único montón.</p><p>Mueve todas las cartas a la pila de descarte junto al mazo. Mueve las cartas de una en una desde una de las columnas a la pila de descarte, una más alta o una más baja que su carta superior, sin importar el palo. No se puede construir en las columnas. Haz clic en el mazo cuando no puedas mover. No se puede volver a repartir.</p>" }, "fr": { "intro": "<p>Dans la plupart des jeux, vous montez les cartes de l'As au Roi, par couleur, sur les <b>fondations</b> : les piles vides marquées d'un cercle.</p>", "Klondike Draw One": "<p>Le même jeu que Klondike 3 cartes, mais les cartes sont tirées du talon une par une, ce qui rend la victoire beaucoup plus facile.</p><p>Cliquez sur le talon fermé en haut à gauche pour prendre une carte et la poser face visible sur la défausse. Quand le talon est vide, cliquez dessus pour retourner la défausse et parcourir à nouveau le talon, autant de fois que vous le voulez. Seule la carte du dessus de la défausse peut être déplacée. Sur les sept colonnes, vous descendez en alternant les couleurs rouge et noire. Une carte du dessus peut être déplacée vers une fondation, et une ou plusieurs cartes peuvent être déplacées d'une colonne à une autre. Seul un Roi peut être placé sur une colonne vide. Une carte peut aussi être ramenée d'une fondation vers une colonne.</p>", "Klondike Draw Three": "<p>La plupart des gens appellent le Klondike « Solitaire », car il est inclus sous ce nom dans Microsoft Windows.</p><p>Cliquez sur le talon fermé en haut à gauche pour prendre trois cartes et les poser face visible sur la défausse. Seule la carte du dessus de la défausse peut être déplacée. Sur les sept colonnes, vous descendez en alternant les couleurs rouge et noire. Une carte du dessus peut être déplacée vers une fondation, et une ou plusieurs cartes peuvent être déplacées d'une colonne à une autre. Seul un Roi peut être placé sur une colonne vide. Une carte peut aussi être ramenée d'une fondation vers une colonne.</p>", "Pas Seul": "<p>Une variante du Klondike qui ne permet de parcourir le talon qu'une seule fois. Le nom désigne une danse exécutée par une seule personne.</p><p>Cliquez sur le talon fermé en haut à gauche pour prendre une carte et la poser face visible sur la défausse. Seule la carte du dessus de la défausse peut être déplacée, vers une fondation ou vers l'une des six colonnes. Sur les colonnes, vous descendez en alternant les couleurs rouge et noire. Une carte du dessus peut être déplacée vers une fondation, et une ou plusieurs cartes peuvent être déplacées d'une colonne à une autre. N'importe quelle carte peut être placée sur une colonne vide.</p>", "Yukon": "<p>Le Yukon ressemble au Klondike, mais toutes les cartes sont distribuées dès le départ et il n'y a pas de talon.</p><p>Sur les sept colonnes, vous descendez en alternant les couleurs rouge et noire. Une carte du dessus peut être déplacée vers une fondation. N'importe quelle carte visible peut être déplacée vers une autre colonne, avec toutes les cartes posées dessus, même si elles ne sont pas dans l'ordre. Seul un Roi peut être placé sur une colonne vide.</p>", "FreeCell": "<p>Le FreeCell a (comme le Klondike) été inclus dans Microsoft Windows. Il est célèbre pour la partie n° 11982, qui n'a jamais été résolue.</p><p>Sur les huit colonnes, vous descendez en alternant les couleurs rouge et noire. Seule la carte du dessus d'une colonne peut être déplacée : vers une autre colonne, vers une fondation ou vers l'une des quatre cellules libres en haut à gauche. Une cellule libre ne contient qu'une carte à la fois. N'importe quelle carte peut être placée sur une colonne vide. Vous pouvez déplacer plusieurs cartes à la fois si suffisamment de cellules libres sont disponibles.</p>", "Eight Off": "<p>Eight Off ressemble à Baker's Dozen, porte le nom du mathématicien C.L. Baker et est un précurseur du FreeCell, plus populaire.</p><p>Sur les huit colonnes, vous descendez dans la même couleur. Seule la carte du dessus d'une colonne peut être déplacée : vers une autre colonne, vers une fondation ou vers l'une des huit cellules libres à gauche et à droite. Une cellule libre ne contient qu'une carte à la fois. N'importe quelle carte peut être placée sur une colonne vide. Vous pouvez déplacer plusieurs cartes à la fois si suffisamment de cellules libres sont disponibles.</p>", "Baker's Dozen": "<p>Baker's Dozen est un jeu de solitaire à découvert, simple mais stratégique : toutes les cartes sont visibles dès le départ.</p><p>Sur les treize colonnes, vous descendez sans tenir compte de la couleur. Seule la carte du dessus d'une colonne peut être déplacée, vers une fondation ou vers une autre colonne. Aucune carte ne peut être placée sur une colonne vide.</p>", "Fortress": "<p>Forteresse est une réussite à un seul jeu de cartes, très proche du Château assiégé.</p><p>Sur les dix colonnes, vous montez ou descendez sans tenir compte de la couleur. Seule une carte du dessus peut être déplacée, vers une fondation ou vers une autre colonne. Seul un Roi peut être placé sur une colonne vide.</p>", "Spider One Suit": "<p>Le Spider est un jeu classique à deux jeux de cartes, parmi les solitaires les plus populaires. Avec une seule couleur, c'est la façon la plus facile de l'apprendre.</p><p>Construisez des suites du Roi à l'As sur les dix colonnes et déplacez les suites complètes de treize cartes vers les fondations en haut. Toutes les cartes qui se suivent en ordre décroissant peuvent être déplacées ensemble, vers une autre colonne, ou en suite complète (du Roi à l'As) vers une fondation. N'importe quelle carte peut être placée sur une colonne vide. Quand vous êtes bloqué, cliquez sur le talon en haut à gauche pour ajouter une carte visible sur chaque colonne.</p>", "Spider Two Suits": "<p>Le Spider à deux couleurs est un jeu d'adresse qu'un bon joueur gagne de temps en temps.</p><p>Construisez des suites du Roi à l'As sur les dix colonnes et déplacez les suites complètes de treize cartes de la même couleur vers les fondations en haut. Vous pouvez descendre sans tenir compte de la couleur, mais seules les cartes de la même couleur qui se suivent en ordre décroissant peuvent être déplacées ensemble. Une suite complète (du Roi à l'As dans la même couleur) peut aller sur une fondation. N'importe quelle carte peut être placée sur une colonne vide. Quand vous êtes bloqué, cliquez sur le talon en haut à gauche pour ajouter une carte visible sur chaque colonne.</p>", "Spider Four Suits": "<p>Le Spider à quatre couleurs est un jeu d'adresse difficile, la véritable épreuve pour les joueurs de Spider.</p><p>Les règles sont les mêmes que pour Spider 2 couleurs, mais avec les quatre couleurs en jeu, il est beaucoup plus difficile de former des suites complètes dans la même couleur.</p>", "Carpet": "<p>Dans Carpet, les As sont déjà distribués sur les fondations. Le but est d'y placer toutes les autres cartes.</p><p>Cliquez sur le talon fermé en haut à gauche pour prendre une carte et la poser face visible sur la défausse. Seule la carte du dessus de la défausse peut être déplacée, vers une fondation ou vers l'une des vingt cellules libres (le tapis) au centre. Une cellule libre ne contient qu'une carte à la fois. Il n'y a pas de redistribution. Essayez de vider le plus de cellules libres possible en déplaçant leurs cartes vers les fondations.</p>", "Golf": "<p>Le Golf est l'un des solitaires classiques les plus connus. Il s'appelait à l'origine One Foundation (une fondation), car le but est de placer toutes les cartes sur une seule pile.</p><p>Placez toutes les cartes sur la défausse à côté du talon. Déplacez une carte à la fois d'une des colonnes vers la défausse, d'une valeur supérieure ou inférieure à la carte du dessus, sans tenir compte de la couleur. Vous ne pouvez pas construire sur les colonnes. Cliquez sur le talon quand vous ne pouvez plus jouer. Il n'y a pas de redistribution.</p>" }, "it": { "intro": "<p>Nella maggior parte dei giochi costruisci dall'Asso al Re dello stesso seme sulle <b>fondazioni</b>: le pile vuote con un cerchio.</p>", "Klondike Draw One": "<p>Lo stesso gioco di Klondike tre carte, ma le carte si prendono dal mazzo una alla volta, e così vincere è molto più facile.</p><p>Fai clic sul mazzo coperto in alto a sinistra per prendere una carta e metterla scoperta sugli scarti. Quando il mazzo è vuoto, fai clic su di esso per girare gli scarti e ripassare il mazzo, tutte le volte che vuoi. Si può trascinare solo la carta in cima agli scarti. Sulle sette colonne costruisci in ordine decrescente alternando i colori. Una carta in cima si può trascinare su una fondazione, oppure si possono spostare una o più carte da una colonna all'altra. Su una colonna vuota si possono mettere solo i Re. Una carta si può anche riportare da una fondazione a una colonna.</p>", "Klondike Draw Three": "<p>Molti chiamano Klondike semplicemente \"Solitario\", perché con questo nome è incluso in Microsoft Windows.</p><p>Fai clic sul mazzo coperto in alto a sinistra per prendere tre carte e metterle scoperte sugli scarti. Si può trascinare solo la carta in cima agli scarti. Sulle sette colonne costruisci in ordine decrescente alternando i colori. Una carta in cima si può trascinare su una fondazione, oppure si possono spostare una o più carte da una colonna all'altra. Su una colonna vuota si possono mettere solo i Re. Una carta si può anche riportare da una fondazione a una colonna.</p>", "Pas Seul": "<p>Una variante di Klondike in cui puoi passare il mazzo una sola volta. Il nome indica un passo di danza per una sola persona.</p><p>Fai clic sul mazzo coperto in alto a sinistra per prendere una carta e metterla scoperta sugli scarti. Si può trascinare solo la carta in cima agli scarti, su una fondazione o su una delle sei colonne. Sulle colonne costruisci in ordine decrescente alternando i colori. Una carta in cima si può trascinare su una fondazione, oppure si possono spostare una o più carte da una colonna all'altra. Su una colonna vuota si può mettere qualsiasi carta.</p>", "Yukon": "<p>Yukon assomiglia a Klondike, ma tutte le carte vengono distribuite all'inizio e non c'è il mazzo.</p><p>Sulle sette colonne costruisci in ordine decrescente alternando i colori. Una carta in cima si può trascinare su una fondazione. Qualsiasi carta scoperta si può trascinare su un'altra colonna, insieme a tutte le carte che ha sopra, anche se non sono in ordine. Su una colonna vuota si possono mettere solo i Re.</p>", "FreeCell": "<p>FreeCell è stato incluso (come Klondike) in Microsoft Windows. È famoso per la partita n. 11982, che non è mai stata risolta.</p><p>Sulle otto colonne costruisci in ordine decrescente alternando i colori. Si può trascinare solo la carta in cima a una colonna: su un'altra colonna, su una fondazione o su una delle quattro celle libere in alto a sinistra. Una cella libera contiene una sola carta alla volta. Su una colonna vuota si può mettere qualsiasi carta. Puoi trascinare più carte insieme se ci sono abbastanza celle libere.</p>", "Eight Off": "<p>Eight Off è simile a Baker's Dozen, che prende il nome dal matematico C.L. Baker, ed è un precursore del più popolare FreeCell.</p><p>Sulle otto colonne costruisci in ordine decrescente nello stesso seme. Si può trascinare solo la carta in cima a una colonna: su un'altra colonna, su una fondazione o su una delle otto celle libere a sinistra e a destra. Una cella libera contiene una sola carta alla volta. Su una colonna vuota si può mettere qualsiasi carta. Puoi trascinare più carte insieme se ci sono abbastanza celle libere.</p>", "Baker's Dozen": "<p>Baker's Dozen è un solitario scoperto semplice ma strategico: tutte le carte sono visibili fin dall'inizio.</p><p>Sulle tredici colonne costruisci in ordine decrescente senza badare al seme. Si può trascinare solo la carta in cima a una colonna, su una fondazione o su un'altra colonna. Sulle colonne vuote non si può mettere nessuna carta.</p>", "Fortress": "<p>Fortress è un solitario con un solo mazzo, molto simile a Beleaguered Castle.</p><p>Sulle dieci colonne costruisci in ordine crescente o decrescente senza badare al seme. Si può trascinare solo una carta in cima, su una fondazione o su un'altra colonna. Su una colonna vuota si possono mettere solo i Re.</p>", "Spider One Suit": "<p>Spider è un classico gioco con due mazzi ed è tra i solitari più popolari. Con un solo seme è il modo più facile per impararlo.</p><p>Costruisci dal Re all'Asso sulle dieci colonne e sposta serie complete di tredici carte sulle fondazioni in alto. Tutte le carte in ordine decrescente si possono trascinare insieme, su un'altra colonna, oppure come serie completa (dal Re all'Asso) su una fondazione. Su una colonna vuota si può mettere qualsiasi carta. Quando sei bloccato, fai clic sul mazzo in alto a sinistra per aggiungere una carta scoperta in cima a ogni colonna.</p>", "Spider Two Suits": "<p>Spider con due semi è un gioco di abilità che un buon giocatore vince ogni tanto.</p><p>Costruisci dal Re all'Asso sulle dieci colonne e sposta serie complete di tredici carte dello stesso seme sulle fondazioni in alto. Puoi costruire in ordine decrescente senza badare al seme, ma si possono trascinare insieme solo carte dello stesso seme in ordine decrescente. Una serie completa (dal Re all'Asso dello stesso seme) può andare su una fondazione. Su una colonna vuota si può mettere qualsiasi carta. Quando sei bloccato, fai clic sul mazzo in alto a sinistra per aggiungere una carta scoperta in cima a ogni colonna.</p>", "Spider Four Suits": "<p>Spider con quattro semi è un gioco di abilità difficile, la vera prova per i giocatori di Spider.</p><p>Le regole sono le stesse di Spider due semi, ma con tutti e quattro i semi in gioco è molto più difficile completare serie dello stesso seme.</p>", "Carpet": "<p>In Carpet gli Assi sono già sulle fondazioni. Lo scopo è giocarci sopra tutte le altre carte.</p><p>Fai clic sul mazzo coperto in alto a sinistra per prendere una carta e metterla scoperta sugli scarti. Si può trascinare solo la carta in cima agli scarti, su una fondazione o su una delle venti celle libere (il tappeto) al centro. Una cella libera contiene una sola carta alla volta. Il mazzo non si può ripassare. Cerca di svuotare più celle libere che puoi spostando le loro carte sulle fondazioni.</p>", "Golf": "<p>Golf è uno dei solitari classici più conosciuti. In origine si chiamava One Foundation, perché lo scopo è giocare tutte le carte su un'unica pila.</p><p>Sposta tutte le carte sugli scarti accanto al mazzo. Sposta una carta alla volta da una delle colonne agli scarti, di un valore più alto o più basso della carta in cima, senza badare al seme. Non puoi costruire sulle colonne. Fai clic sul mazzo quando non puoi muovere. Il mazzo non si può ripassare.</p>" }, "nl": { "intro": "<p>In de meeste spellen bouw je op de <b>basisstapels</b> van aas tot heer in dezelfde kleur: de lege stapels met een cirkel.</p>", "Klondike Draw One": "<p>Hetzelfde spel als Klondike Drie kaarten, maar de kaarten worden één voor één van de pot genomen. Daardoor is het een stuk makkelijker om te winnen.</p><p>Klik op de gesloten pot linksboven om een kaart te pakken en open op de aflegstapel te leggen. Is de pot leeg, klik er dan op om de aflegstapel om te draaien en de pot opnieuw door te lopen, zo vaak als je wilt. Alleen de bovenste kaart van de aflegstapel mag worden versleept. Op de zeven speelstapels bouw je aflopend, afwisselend rood en zwart. Een bovenste kaart kan naar een basisstapel worden gesleept, of een of meer kaarten kunnen van de ene speelstapel naar een andere worden gesleept. Op een lege speelstapel mag alleen een heer worden gelegd. Een kaart mag ook van een basisstapel terug naar een speelstapel.</p>", "Klondike Draw Three": "<p>De meeste mensen noemen Klondike gewoon \"Solitaire\", omdat het onder die naam in Microsoft Windows zat.</p><p>Klik op de gesloten pot linksboven om drie kaarten te pakken en open op de aflegstapel te leggen. Alleen de bovenste kaart van de aflegstapel mag worden versleept. Op de zeven speelstapels bouw je aflopend, afwisselend rood en zwart. Een bovenste kaart kan naar een basisstapel worden gesleept, of een of meer kaarten kunnen van de ene speelstapel naar een andere worden gesleept. Op een lege speelstapel mag alleen een heer worden gelegd. Een kaart mag ook van een basisstapel terug naar een speelstapel.</p>", "Pas Seul": "<p>Een variant van Klondike waarin je de pot maar één keer mag doorlopen. De naam verwijst naar een danspassage voor één persoon.</p><p>Klik op de gesloten pot linksboven om een kaart te pakken en open op de aflegstapel te leggen. Alleen de bovenste kaart van de aflegstapel mag worden versleept, naar een basisstapel of naar een van de zes speelstapels. Op de speelstapels bouw je aflopend, afwisselend rood en zwart. Een bovenste kaart kan naar een basisstapel worden gesleept, of een of meer kaarten kunnen van de ene speelstapel naar een andere worden gesleept. Op een lege speelstapel mag elke kaart worden gelegd.</p>", "Yukon": "<p>Yukon lijkt op Klondike, maar alle kaarten worden aan het begin gedeeld en er is geen pot.</p><p>Op de zeven speelstapels bouw je aflopend, afwisselend rood en zwart. Een bovenste kaart kan naar een basisstapel worden gesleept. Elke open kaart kan naar een andere speelstapel worden gesleept, samen met alle kaarten die erop liggen, ook als die niet op volgorde liggen. Op een lege speelstapel mag alleen een heer worden gelegd.</p>", "FreeCell": "<p>FreeCell zat (net als Klondike) in Microsoft Windows. Het is bekend om spel #11982, dat nog nooit is opgelost.</p><p>Op de acht speelstapels bouw je aflopend, afwisselend rood en zwart. Alleen de bovenste kaart van een stapel kan worden versleept: naar een andere stapel, naar een basisstapel of naar een van de vier vrije cellen linksboven. In een vrije cel past één kaart tegelijk. Op een lege speelstapel mag elke kaart worden gelegd. Je kunt meer dan één kaart tegelijk slepen als er genoeg vrije cellen beschikbaar zijn.</p>", "Eight Off": "<p>Eight Off lijkt op Baker's Dozen, genoemd naar de wiskundige C.L. Baker, en is een voorloper van het bekendere FreeCell.</p><p>Op de acht speelstapels bouw je aflopend in dezelfde kleur. Alleen de bovenste kaart van een stapel kan worden versleept: naar een andere stapel, naar een basisstapel of naar een van de acht vrije cellen links en rechts. In een vrije cel past één kaart tegelijk. Op een lege speelstapel mag elke kaart worden gelegd. Je kunt meer dan één kaart tegelijk slepen als er genoeg vrije cellen beschikbaar zijn.</p>", "Baker's Dozen": "<p>Baker's Dozen is een eenvoudig maar strategisch open patiencespel: alle kaarten zijn vanaf het begin zichtbaar.</p><p>Op de dertien speelstapels bouw je aflopend, ongeacht de kleur. Alleen de bovenste kaart van een stapel kan worden versleept, naar een basisstapel of naar een andere speelstapel. Op een lege speelstapel mag geen kaart worden gelegd.</p>", "Fortress": "<p>Fortress is een patience met één kaartspel, die veel lijkt op Beleaguered Castle.</p><p>Op de tien speelstapels bouw je oplopend of aflopend, ongeacht de kleur. Alleen een bovenste kaart kan worden versleept, naar een basisstapel of naar een andere speelstapel. Op een lege speelstapel mag alleen een heer worden gelegd.</p>", "Spider One Suit": "<p>Spider is een klassiek spel met twee kaartspellen en een van de populairste patiencespellen. Met één kleur leer je het het makkelijkst.</p><p>Bouw van heer tot aas op de tien speelstapels en verplaats complete reeksen van dertien kaarten naar de basisstapels bovenaan. Alle kaarten die aflopend op volgorde liggen kunnen in één keer worden versleept, naar een andere speelstapel, of als complete reeks (heer tot aas) naar een basisstapel. Op een lege speelstapel mag elke kaart worden gelegd. Zit je vast, klik dan op de pot linksboven om op elke speelstapel een open kaart te leggen.</p>", "Spider Two Suits": "<p>Spider met twee kleuren is een denkspel dat een goede speler af en toe wint.</p><p>Bouw van heer tot aas op de tien speelstapels en verplaats complete reeksen van dertien kaarten in dezelfde kleur naar de basisstapels bovenaan. Je mag aflopend bouwen ongeacht de kleur, maar alleen kaarten die in dezelfde kleur aflopend op volgorde liggen kunnen samen worden versleept. Een complete reeks (heer tot aas in dezelfde kleur) mag naar een basisstapel. Op een lege speelstapel mag elke kaart worden gelegd. Zit je vast, klik dan op de pot linksboven om op elke speelstapel een open kaart te leggen.</p>", "Spider Four Suits": "<p>Spider met vier kleuren is een moeilijk denkspel, en de echte test voor Spider-spelers.</p><p>De regels zijn hetzelfde als bij Spider Twee kleuren, maar met alle vier de kleuren in het spel is het veel moeilijker om complete reeksen in dezelfde kleur te maken.</p>", "Carpet": "<p>Bij Carpet liggen de azen al op de basisstapels. Het doel is om alle andere kaarten daarop te spelen.</p><p>Klik op de gesloten pot linksboven om een kaart te pakken en open op de aflegstapel te leggen. Alleen de bovenste kaart van de aflegstapel mag worden versleept, naar een basisstapel of naar een van de twintig vrije cellen (het tapijt) in het midden. In een vrije cel past één kaart tegelijk. Je mag de pot niet opnieuw doorlopen. Probeer zoveel mogelijk vrije cellen leeg te maken door hun kaarten naar de basisstapels te verplaatsen.</p>", "Golf": "<p>Golf is een van de klassieke en bekendste patiencespellen. Het heette oorspronkelijk One Foundation, omdat het doel is om alle kaarten op één stapel te spelen.</p><p>Verplaats alle kaarten naar de aflegstapel naast de pot. Verplaats steeds één kaart van een van de speelstapels naar de aflegstapel, één hoger of één lager dan de bovenste kaart daarvan, ongeacht de kleur. Op de speelstapels kun je niet bouwen. Klik op de pot als je niet verder kunt. Je mag de pot niet opnieuw doorlopen.</p>" }, "pl": { "intro": "<p>W większości gier układasz karty od asa do króla w tym samym kolorze na <b>stosach docelowych</b>: pustych miejscach oznaczonych kółkiem.</p>", "Klondike Draw One": "<p>To ta sama gra co Klondike (po trzy karty), ale karty dobiera się z talii pojedynczo, dzięki czemu znacznie łatwiej wygrać.</p><p>Kliknij zakrytą talię w lewym górnym rogu, aby wziąć kartę i położyć ją odkrytą na stosie odrzuconych kart. Gdy talia się skończy, kliknij ją, aby odwrócić stos odrzuconych kart i przejść przez talię ponownie, tyle razy, ile chcesz. Przeciągać można tylko wierzchnią kartę ze stosu odrzuconych kart. Na siedmiu kolumnach układasz karty malejąco, na przemian w kolorach czerwonym i czarnym. Wierzchnią kartę można przeciągnąć na stos docelowy, a jedną lub więcej kart można przenieść z jednej kolumny na drugą. Na pustej kolumnie można położyć tylko króla. Kartę można też przenieść ze stosu docelowego z powrotem na kolumnę.</p>", "Klondike Draw Three": "<p>Większość osób nazywa Klondike po prostu „Pasjansem”, bo pod tą nazwą był dołączany do systemu Microsoft Windows.</p><p>Kliknij zakrytą talię w lewym górnym rogu, aby wziąć trzy karty i położyć je odkryte na stosie odrzuconych kart. Przeciągać można tylko wierzchnią kartę ze stosu odrzuconych kart. Na siedmiu kolumnach układasz karty malejąco, na przemian w kolorach czerwonym i czarnym. Wierzchnią kartę można przeciągnąć na stos docelowy, a jedną lub więcej kart można przenieść z jednej kolumny na drugą. Na pustej kolumnie można położyć tylko króla. Kartę można też przenieść ze stosu docelowego z powrotem na kolumnę.</p>", "Pas Seul": "<p>Odmiana Klondike, w której przez talię można przejść tylko raz. Nazwa pochodzi od tanecznego solo, czyli układu dla jednej osoby.</p><p>Kliknij zakrytą talię w lewym górnym rogu, aby wziąć kartę i położyć ją odkrytą na stosie odrzuconych kart. Przeciągać można tylko wierzchnią kartę ze stosu odrzuconych kart, na stos docelowy lub na jedną z sześciu kolumn. Na kolumnach układasz karty malejąco, na przemian w kolorach czerwonym i czarnym. Wierzchnią kartę można przeciągnąć na stos docelowy, a jedną lub więcej kart można przenieść z jednej kolumny na drugą. Na pustej kolumnie można położyć dowolną kartę.</p>", "Yukon": "<p>Yukon przypomina Klondike, ale wszystkie karty są rozdawane na początku i nie ma talii.</p><p>Na siedmiu kolumnach układasz karty malejąco, na przemian w kolorach czerwonym i czarnym. Wierzchnią kartę można przeciągnąć na stos docelowy. Każdą odkrytą kartę można przenieść na inną kolumnę razem ze wszystkimi kartami, które na niej leżą, nawet jeśli nie są ułożone po kolei. Na pustej kolumnie można położyć tylko króla.</p>", "FreeCell": "<p>FreeCell (podobnie jak Klondike) był dołączany do systemu Microsoft Windows. Słynie z gry nr 11982, której nikt nigdy nie rozwiązał.</p><p>Na ośmiu kolumnach układasz karty malejąco, na przemian w kolorach czerwonym i czarnym. Przeciągać można tylko wierzchnią kartę kolumny: na inną kolumnę, na stos docelowy lub do jednej z czterech wolnych komórek w lewym górnym rogu. Wolna komórka mieści jedną kartę naraz. Na pustej kolumnie można położyć dowolną kartę. Jeśli jest dość wolnych komórek, możesz przeciągnąć kilka kart jednocześnie.</p>", "Eight Off": "<p>Eight Off jest podobny do Baker's Dozen, nazwany na cześć matematyka C.L. Bakera, i jest poprzednikiem bardziej popularnego FreeCell.</p><p>Na ośmiu kolumnach układasz karty malejąco w tym samym kolorze. Przeciągać można tylko wierzchnią kartę kolumny: na inną kolumnę, na stos docelowy lub do jednej z ośmiu wolnych komórek po lewej i prawej stronie. Wolna komórka mieści jedną kartę naraz. Na pustej kolumnie można położyć dowolną kartę. Jeśli jest dość wolnych komórek, możesz przeciągnąć kilka kart jednocześnie.</p>", "Baker's Dozen": "<p>Baker's Dozen to prosty, ale wymagający strategii pasjans otwarty: wszystkie karty są widoczne od samego początku.</p><p>Na trzynastu kolumnach układasz karty malejąco, bez względu na kolor. Przeciągać można tylko wierzchnią kartę kolumny, na stos docelowy lub na inną kolumnę. Na pustej kolumnie nie można położyć żadnej karty.</p>", "Fortress": "<p>Fortress to pasjans na jedną talię, bardzo podobny do pasjansa Beleaguered Castle (Oblężony zamek).</p><p>Na dziesięciu kolumnach układasz karty rosnąco lub malejąco, bez względu na kolor. Przeciągać można tylko wierzchnią kartę, na stos docelowy lub na inną kolumnę. Na pustej kolumnie można położyć tylko króla.</p>", "Spider One Suit": "<p>Spider (Pająk) to klasyczny pasjans na dwie talie i jeden z najpopularniejszych pasjansów. Wersja z jednym kolorem to najłatwiejszy sposób, by się go nauczyć.</p><p>Układaj karty od króla do asa na dziesięciu kolumnach i przenoś całe sekwencje trzynastu kart na stosy docelowe u góry. Wszystkie karty ułożone malejąco można przeciągnąć naraz, na inną kolumnę lub jako pełną sekwencję (od króla do asa) na stos docelowy. Na pustej kolumnie można położyć dowolną kartę. Gdy utkniesz, kliknij talię w lewym górnym rogu, aby dołożyć odkrytą kartę na każdą kolumnę.</p>", "Spider Two Suits": "<p>Spider w dwóch kolorach to gra wymagająca umiejętności, którą dobry gracz od czasu do czasu wygrywa.</p><p>Układaj karty od króla do asa na dziesięciu kolumnach i przenoś całe sekwencje trzynastu kart w tym samym kolorze na stosy docelowe u góry. Możesz układać karty malejąco bez względu na kolor, ale razem można przeciągać tylko karty w tym samym kolorze, ułożone malejąco. Pełną sekwencję (od króla do asa w tym samym kolorze) można przenieść na stos docelowy. Na pustej kolumnie można położyć dowolną kartę. Gdy utkniesz, kliknij talię w lewym górnym rogu, aby dołożyć odkrytą kartę na każdą kolumnę.</p>", "Spider Four Suits": "<p>Spider w czterech kolorach to trudna gra wymagająca umiejętności i prawdziwy sprawdzian dla miłośników Pająka.</p><p>Zasady są takie same jak w grze Spider (dwa kolory), ale gdy w grze są wszystkie cztery kolory, znacznie trudniej ułożyć pełne sekwencje w tym samym kolorze.</p>", "Carpet": "<p>W pasjansie Carpet asy leżą już na stosach docelowych. Celem jest dołożenie na nie wszystkich pozostałych kart.</p><p>Kliknij zakrytą talię w lewym górnym rogu, aby wziąć kartę i położyć ją odkrytą na stosie odrzuconych kart. Przeciągać można tylko wierzchnią kartę ze stosu odrzuconych kart, na stos docelowy lub do jednej z dwudziestu wolnych komórek (dywanu) pośrodku. Wolna komórka mieści jedną kartę naraz. Talii nie można przejść ponownie. Staraj się opróżnić jak najwięcej wolnych komórek, przenosząc ich karty na stosy docelowe.</p>", "Golf": "<p>Golf to jeden z klasycznych i najbardziej znanych pasjansów. Pierwotnie nazywał się One Foundation (Jeden stos), bo celem jest przeniesienie wszystkich kart na jeden stos.</p><p>Przenieś wszystkie karty na stos odrzuconych kart obok talii. Przenoś po jednej karcie z kolumn na stos odrzuconych kart, o jeden wyższą lub o jeden niższą od jego wierzchniej karty, bez względu na kolor. Na kolumnach nie można niczego układać. Gdy nie masz ruchu, kliknij talię. Talii nie można przejść ponownie.</p>" }, "pt": { "intro": "<p>Na maioria dos jogos, você monta do Ás ao Rei, do mesmo naipe, nas <b>fundações</b>: as pilhas vazias com um círculo.</p>", "Klondike Draw One": "<p>O mesmo jogo que o Klondike Três Cartas, mas as cartas são tiradas do monte uma de cada vez, o que torna muito mais fácil ganhar.</p><p>Clique no monte fechado no canto superior esquerdo para tirar uma carta e colocá-la aberta no descarte. Quando o monte estiver vazio, clique nele para virar o descarte e percorrer o monte de novo, quantas vezes quiser. Só a carta de cima do descarte pode ser arrastada. Nas sete colunas, você monta em ordem decrescente, alternando as cores. Uma carta de cima pode ser arrastada para uma fundação, ou uma ou mais cartas podem ser arrastadas de uma coluna para outra. Só Reis podem ser colocados numa coluna vazia. Uma carta também pode voltar de uma fundação para uma coluna.</p>", "Klondike Draw Three": "<p>Muita gente chama o Klondike simplesmente de \"Paciência\", porque ele vem incluído no Microsoft Windows com esse nome.</p><p>Clique no monte fechado no canto superior esquerdo para tirar três cartas e colocá-las abertas no descarte. Só a carta de cima do descarte pode ser arrastada. Nas sete colunas, você monta em ordem decrescente, alternando as cores. Uma carta de cima pode ser arrastada para uma fundação, ou uma ou mais cartas podem ser arrastadas de uma coluna para outra. Só Reis podem ser colocados numa coluna vazia. Uma carta também pode voltar de uma fundação para uma coluna.</p>", "Pas Seul": "<p>Uma variante do Klondike que permite passar pelo monte só uma vez. O nome se refere a uma sequência de dança para uma só pessoa.</p><p>Clique no monte fechado no canto superior esquerdo para tirar uma carta e colocá-la aberta no descarte. Só a carta de cima do descarte pode ser arrastada, para uma fundação ou para uma das seis colunas. Nas colunas, você monta em ordem decrescente, alternando as cores. Uma carta de cima pode ser arrastada para uma fundação, ou uma ou mais cartas podem ser arrastadas de uma coluna para outra. Qualquer carta pode ser colocada numa coluna vazia.</p>", "Yukon": "<p>O Yukon parece o Klondike, mas todas as cartas são distribuídas no início e não há monte.</p><p>Nas sete colunas, você monta em ordem decrescente, alternando as cores. Uma carta de cima pode ser arrastada para uma fundação. Qualquer carta aberta pode ser arrastada para outra coluna, junto com todas as cartas que estão sobre ela, mesmo que não estejam em ordem. Só Reis podem ser colocados numa coluna vazia.</p>", "FreeCell": "<p>O FreeCell (como o Klondike) vem incluído no Microsoft Windows. Ele é famoso pelo jogo nº 11982, que nunca foi resolvido.</p><p>Nas oito colunas, você monta em ordem decrescente, alternando as cores. Só a carta de cima de uma coluna pode ser arrastada: para outra coluna, para uma fundação ou para uma das quatro células livres no canto superior esquerdo. Uma célula livre guarda uma carta de cada vez. Qualquer carta pode ser colocada numa coluna vazia. Você pode arrastar mais de uma carta de uma vez se houver células livres suficientes.</p>", "Eight Off": "<p>O Eight Off é parecido com o Baker's Dozen, recebeu o nome do matemático C.L. Baker e é um precursor do FreeCell, mais popular.</p><p>Nas oito colunas, você monta em ordem decrescente, no mesmo naipe. Só a carta de cima de uma coluna pode ser arrastada: para outra coluna, para uma fundação ou para uma das oito células livres à esquerda e à direita. Uma célula livre guarda uma carta de cada vez. Qualquer carta pode ser colocada numa coluna vazia. Você pode arrastar mais de uma carta de uma vez se houver células livres suficientes.</p>", "Baker's Dozen": "<p>O Baker's Dozen é uma paciência aberta simples, mas estratégica: todas as cartas estão visíveis desde o início.</p><p>Nas treze colunas, você monta em ordem decrescente, sem importar o naipe. Só a carta de cima de uma coluna pode ser arrastada, para uma fundação ou para outra coluna. Nenhuma carta pode ser colocada numa coluna vazia.</p>", "Fortress": "<p>O Fortress é uma paciência com um só baralho, muito parecida com o Beleaguered Castle.</p><p>Nas dez colunas, você monta em ordem crescente ou decrescente, sem importar o naipe. Só uma carta de cima pode ser arrastada, para uma fundação ou para outra coluna. Só Reis podem ser colocados numa coluna vazia.</p>", "Spider One Suit": "<p>O Spider é um jogo clássico com dois baralhos e está entre as paciências mais populares. Com um só naipe, é a forma mais fácil de aprender.</p><p>Monte do Rei ao Ás nas dez colunas e mova sequências completas de treze cartas para as fundações no topo. Todas as cartas em ordem decrescente podem ser arrastadas de uma vez, para outra coluna, ou como sequência completa (do Rei ao Ás) para uma fundação. Qualquer carta pode ser colocada numa coluna vazia. Quando ficar sem jogadas, clique no monte no canto superior esquerdo para colocar uma carta aberta em cima de cada coluna.</p>", "Spider Two Suits": "<p>O Spider com dois naipes é um jogo de habilidade que um bom jogador ganha de vez em quando.</p><p>Monte do Rei ao Ás nas dez colunas e mova sequências completas de treze cartas do mesmo naipe para as fundações no topo. Você pode montar em ordem decrescente sem importar o naipe, mas só cartas do mesmo naipe e em ordem decrescente podem ser arrastadas juntas. Uma sequência completa (do Rei ao Ás no mesmo naipe) pode ir para uma fundação. Qualquer carta pode ser colocada numa coluna vazia. Quando ficar sem jogadas, clique no monte no canto superior esquerdo para colocar uma carta aberta em cima de cada coluna.</p>", "Spider Four Suits": "<p>O Spider com quatro naipes é um jogo de habilidade difícil e o verdadeiro teste para os jogadores de Spider.</p><p>As regras são as mesmas do Spider Dois Naipes, mas com os quatro naipes em jogo é muito mais difícil formar sequências completas do mesmo naipe.</p>", "Carpet": "<p>No Carpet, os Ases já são distribuídos nas fundações. O objetivo é jogar todas as outras cartas sobre eles.</p><p>Clique no monte fechado no canto superior esquerdo para tirar uma carta e colocá-la aberta no descarte. Só a carta de cima do descarte pode ser arrastada, para uma fundação ou para uma das vinte células livres (o tapete, ou \"carpet\") no centro. Uma célula livre guarda uma carta de cada vez. Não é possível passar pelo monte de novo. Tente esvaziar o máximo de células livres que conseguir, movendo as cartas delas para as fundações.</p>", "Golf": "<p>O Golf é uma das paciências clássicas e mais conhecidas. Originalmente se chamava One Foundation (uma fundação), porque o objetivo é jogar todas as cartas numa única pilha.</p><p>Mova todas as cartas para o descarte ao lado do monte. Mova uma carta de cada vez de uma das colunas para o descarte, uma acima ou uma abaixo da carta de cima, sem importar o naipe. Não é possível montar nas colunas. Clique no monte quando não puder jogar. Não é possível passar pelo monte de novo.</p>" } };
        return Translations;
    }());
    exports.Translations = Translations;
});
define("I18n", ["require", "exports", "Translations"], function (require, exports, Translations_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.t = exports.I18n = void 0;
    // The texts of the game in the language of the player. The English text is the key: t('New Game')
    // gives the text in the chosen language, or the English text when there is no translation.
    // {0}, {1} and so on in a text are replaced by the values given after it. The translations come
    // from lang/<code>.json, compiled into Translations.ts by scripts/rules.mjs.
    var I18n = /** @class */ (function () {
        function I18n() {
        }
        // the chosen language, or with none chosen ('') the first language of the browser that we have
        I18n.use = function (choice) {
            var code = 'en';
            if (choice && I18n.languages[choice]) {
                code = choice;
            }
            else {
                var wanted = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
                for (var i = 0; i < wanted.length; i++) {
                    var c = (wanted[i] || '').toLowerCase().split('-')[0];
                    if (I18n.languages[c]) {
                        code = c;
                        break;
                    }
                }
            }
            I18n.lang = code;
            document.documentElement.lang = code;
        };
        I18n.t = function (text) {
            var values = [];
            for (var _i = 1; _i < arguments.length; _i++) {
                values[_i - 1] = arguments[_i];
            }
            var table = Translations_js_1.Translations.strings[I18n.lang];
            var s = (table && table[text]) || text;
            for (var i = 0; i < values.length; i++)
                s = s.split('{' + i + '}').join('' + values[i]);
            return s;
        };
        // the rules of a game (by its English title) as HTML, and the introduction shown with every game
        I18n.rules = function (title) {
            var table = Translations_js_1.Translations.rules[I18n.lang];
            return (table && table[title]) || '';
        };
        // the languages, by their code, with their own names
        I18n.languages = {
            en: 'English', nl: 'Nederlands', de: 'Deutsch', fr: 'Français', es: 'Español',
            it: 'Italiano', pt: 'Português', pl: 'Polski',
        };
        I18n.lang = 'en';
        return I18n;
    }());
    exports.I18n = I18n;
    exports.t = I18n.t;
});
define("Dialogs/AlertDialog", ["require", "exports", "I18n", "Dialog"], function (require, exports, I18n_js_1, Dialog_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.AlertDialog = void 0;
    var AlertDialog = /** @class */ (function (_super) {
        __extends(AlertDialog, _super);
        function AlertDialog(parent, message, then, title, okLabel) {
            if (title === void 0) { title = ''; }
            if (okLabel === void 0) { okLabel = (0, I18n_js_1.t)('OK'); }
            var _this_1 = this;
            var body = $('<div></div>').html(message);
            var ok = Dialog_js_1.Dialog.makeButton(okLabel, true);
            _this_1 = _super.call(this, parent, title, body, [ok], then, true) || this;
            var _this = _this_1;
            ok.on(Dialog_js_1.Dialog.click, function () { _this.close(then, true); return false; });
            return _this_1;
        }
        return AlertDialog;
    }(Dialog_js_1.Dialog));
    exports.AlertDialog = AlertDialog;
});
define("Dialogs/PromptDialog", ["require", "exports", "I18n", "Dialog"], function (require, exports, I18n_js_2, Dialog_js_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.PromptDialog = void 0;
    var PromptDialog = /** @class */ (function (_super) {
        __extends(PromptDialog, _super);
        function PromptDialog(parent, message, value, then, title) {
            if (title === void 0) { title = ''; }
            var _this_1 = this;
            var input = $('<input class="dlg-input" type="text" inputmode="numeric" autocomplete="off">').val(value);
            var form = $('<form></form>').append($('<label class="dlg-label"></label>').html(message)).append(input);
            var ok = Dialog_js_2.Dialog.makeButton((0, I18n_js_2.t)('OK'), true);
            var cancel = Dialog_js_2.Dialog.makeButton((0, I18n_js_2.t)('Cancel'), false);
            _this_1 = _super.call(this, parent, title, form, [ok, cancel], then, '') || this;
            var _this = _this_1;
            _this_1.input = input;
            ok.on(Dialog_js_2.Dialog.click, function () { _this.onOk(then); return false; });
            cancel.on(Dialog_js_2.Dialog.click, function () { _this.close(then, ''); return false; });
            form.on('submit', function () { _this.onOk(then); return false; });
            return _this_1;
        }
        PromptDialog.prototype.onOk = function (then) {
            this.close(then, this.input.val());
        };
        return PromptDialog;
    }(Dialog_js_2.Dialog));
    exports.PromptDialog = PromptDialog;
});
define("Dialogs/ConfirmDialog", ["require", "exports", "Dialog", "I18n"], function (require, exports, Dialog_js_3, I18n_js_3) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ConfirmDialog = void 0;
    var ConfirmDialog = /** @class */ (function (_super) {
        __extends(ConfirmDialog, _super);
        function ConfirmDialog(parent, message, then, title, okLabel, cancelLabel) {
            if (title === void 0) { title = ''; }
            if (okLabel === void 0) { okLabel = (0, I18n_js_3.t)('OK'); }
            if (cancelLabel === void 0) { cancelLabel = (0, I18n_js_3.t)('Cancel'); }
            var _this_1 = this;
            var body = $('<div></div>').html(message);
            var ok = Dialog_js_3.Dialog.makeButton(okLabel, true);
            var cancel = Dialog_js_3.Dialog.makeButton(cancelLabel, false);
            _this_1 = _super.call(this, parent, title, body, [ok, cancel], then, false) || this;
            var _this = _this_1;
            ok.on(Dialog_js_3.Dialog.click, function () { _this.close(then, true); return false; });
            cancel.on(Dialog_js_3.Dialog.click, function () { _this.close(then, false); return false; });
            return _this_1;
        }
        return ConfirmDialog;
    }(Dialog_js_3.Dialog));
    exports.ConfirmDialog = ConfirmDialog;
});
define("Dialogs/PanelDialog", ["require", "exports", "Dialog"], function (require, exports, Dialog_js_4) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.PanelDialog = void 0;
    // A dialog with a title, any html and buttons. Elements with a data-action attribute
    // call the matching handler; a handler that returns true keeps the dialog open.
    // The buttons in a <div class="dlg-actions"> of the html go to the bar at the bottom right,
    // like the buttons of every other dialog.
    var PanelDialog = /** @class */ (function (_super) {
        __extends(PanelDialog, _super);
        function PanelDialog(parent, title, html, handlers, then, wide) {
            if (then === void 0) { then = function () { }; }
            if (wide === void 0) { wide = true; }
            var _this_1 = this;
            var body = $('<div><div class="panel-content"></div></div>');
            var foot = $('<div class="dlg-actions"></div>');
            _this_1 = _super.call(this, parent, title, body, [foot], then, false, wide) || this;
            _this_1.body = body;
            _this_1.foot = foot;
            _this_1.then = then;
            _this_1.setContent(html);
            var _this = _this_1;
            _this_1.box.on(Dialog_js_4.Dialog.click, '[data-action]', function (e) {
                var el = $(e.currentTarget);
                var action = el.attr('data-action');
                if (action == 'close') {
                    _this.dismiss();
                    return false;
                }
                var handler = handlers[action];
                if (handler && !handler(el))
                    _this.dismiss();
                return false;
            });
            return _this_1;
        }
        // replace the content; its action buttons move to the bar at the bottom
        PanelDialog.prototype.setContent = function (html) {
            var content = this.body.find('.panel-content');
            content.html(html);
            var actions = content.find('.dlg-actions');
            this.foot.empty().append(actions.children());
            actions.remove();
            this.foot.parent().toggle(this.foot.children().length > 0);
        };
        PanelDialog.prototype.dismiss = function () {
            this.close(this.then, false);
        };
        PanelDialog.button = function (label, action, value, title) {
            if (value === void 0) { value = ''; }
            if (title === void 0) { title = ''; }
            return '<a href="#" class="dlg-button" data-action="' + action + '" data-value="' + value + '" title="' + title + '">' + label + '</a>';
        };
        // the main button of a dialog
        PanelDialog.primary = function (label, action, value) {
            if (value === void 0) { value = ''; }
            return '<a href="#" class="dlg-button on" data-action="' + action + '" data-value="' + value + '">' + label + '</a>';
        };
        PanelDialog.actions = function (buttons) {
            return '<div class="dlg-actions">' + buttons + '</div>';
        };
        return PanelDialog;
    }(Dialog_js_4.Dialog));
    exports.PanelDialog = PanelDialog;
});
define("SolitaireMove", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitaireMove = void 0;
    var SolitaireMove = /** @class */ (function () {
        function SolitaireMove(action, stack, source, amount, target, auto) {
            if (stack === void 0) { stack = 0; }
            if (source === void 0) { source = 0; }
            if (amount === void 0) { amount = 0; }
            if (target === void 0) { target = 0; }
            if (auto === void 0) { auto = false; }
            this.action = action;
            this.stack = stack;
            this.source = source;
            this.amount = amount;
            this.target = target;
            this.auto = auto;
        }
        SolitaireMove.fromString = function (str) {
            var s = '0123456789abcdefghijklmnopqrstuvwxyz';
            var action = 'move';
            var stack = 0;
            var source = 0;
            var amount = 0;
            var target = 0;
            var first = str.charAt(0);
            var auto = first != first.toLowerCase();
            switch (first.toLowerCase()) {
                case 'c':
                    action = 'click';
                    stack = s.indexOf(str.charAt(1));
                    break;
                case 'd':
                    action = 'doubleClick';
                    stack = s.indexOf(str.charAt(1));
                    break;
                case 'm':
                    action = 'move';
                    source = s.indexOf(str.charAt(2));
                    amount = s.indexOf(str.charAt(1));
                    target = s.indexOf(str.charAt(3));
                    break;
                default: throw "Unknown game move detected";
            }
            ;
            return new SolitaireMove(action, stack, source, amount, target, auto);
        };
        return SolitaireMove;
    }());
    exports.SolitaireMove = SolitaireMove;
});
define("Stack", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Stack = void 0;
    var Stack = /** @class */ (function () {
        function Stack(x, y, type) {
            this.x = x;
            this.y = y;
            this.openx = 0;
            this.openy = -1;
            this.closedx = 0;
            this.closedy = -1;
            this.maxdrag = 52;
            this.maxaccept = 52;
            this.foundation = false;
            this.bundle = 0;
            this.bundlex = 0;
            this.cards = [];
            this.type = type;
        }
        Stack.prototype.onClick = function () {
            if (!this.cards.length)
                return false;
            return this.cards[this.cards.length - 1].onClick();
        };
        Stack.prototype.empty = function () {
            return this.cards.length == 0;
        };
        Stack.prototype.height = function () {
            return this.cards.length;
        };
        Stack.prototype.accept = function (cards) {
            return false;
        };
        Stack.prototype.push = function (cards) {
            for (var i = 0; i < cards.length; i++) {
                if (cards[i])
                    this.cards.push(cards[i]);
            }
        };
        Stack.prototype.pop = function (amount) {
            if (amount === void 0) { amount = 1; }
            if (this.cards.length < amount)
                amount = this.cards.length;
            return this.cards.splice(this.cards.length - amount, amount);
        };
        Stack.prototype.top = function (amount) {
            if (amount === void 0) { amount = 1; }
            if (this.cards.length < amount)
                amount = this.cards.length;
            return this.cards.slice(this.cards.length - amount, this.cards.length);
        };
        Stack.prototype.shuffle = function (seed) {
            // magic constants
            var rand = function (max) {
                seed = (seed * 214013 + 2531011) & 0x7fffffff;
                return ((seed >> 16) & 0x7fff) % max;
            };
            var i = this.cards.length;
            while (--i) {
                var j = rand(i + 1);
                var tmp = this.cards[i];
                this.cards[i] = this.cards[j];
                this.cards[j] = tmp;
            }
        };
        return Stack;
    }());
    exports.Stack = Stack;
});
define("SolitaireGame", ["require", "exports", "PlayingCard"], function (require, exports, PlayingCard_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitaireGame = void 0;
    var SolitaireGame = /** @class */ (function () {
        function SolitaireGame(type, number, moves) {
            this.stacks = [];
            this.cardCount = 0;
            this.type = type;
            this.number = number;
            this.stacks = this.getStackLayout();
            this.indices = {};
            for (var i = 0; i < this.stacks.length; i++) {
                var stack = this.stacks[i];
                if (!this.indices[stack.type]) {
                    this.indices[stack.type] = [];
                }
                this.indices[stack.type].push(i);
            }
            this.decks = this.getDecks();
            this.suites = this.getSuites();
            this.moves = [];
            this.won = false;
            this.onStartup();
            this.onTurn();
            for (var i = 0; i < moves.length; i++) {
                this.move(moves[i]);
            }
        }
        // set before the cards are made, so subclasses override these instead of assigning the fields
        SolitaireGame.prototype.getDecks = function () {
            return 1;
        };
        SolitaireGame.prototype.getSuites = function () {
            return 4;
        };
        SolitaireGame.prototype.onTurn = function () {
            // do nothing
        };
        SolitaireGame.prototype.onClick = function (stack) {
            return this.stacks[stack].onClick();
        };
        // why a click on a stack does nothing, to tell the player (empty when there is nothing to say)
        SolitaireGame.prototype.refused = function (stack) {
            return '';
        };
        SolitaireGame.prototype.onDoubleClick = function (stack) {
            // implement later
            return false;
        };
        SolitaireGame.prototype.onMove = function (source, amount, target) {
            if (this.stacks[target].accept(this.stacks[source].top(amount))) {
                this.stacks[target].push(this.stacks[source].pop(amount));
                return true;
            }
            return false;
        };
        SolitaireGame.prototype.isWon = function () {
            var count = 0;
            for (var i = 0; i < this.stacks.length; i++) {
                if (this.stacks[i].foundation) {
                    count += this.stacks[i].cards.length;
                }
            }
            return count == this.decks * 52;
        };
        SolitaireGame.prototype.createCards = function (stack) {
            var cards = [];
            // with fewer suits the cards are spades, or spades and hearts (as in cards4win)
            var suits = this.suites == 1 ? ['spades'] : (this.suites == 2 ? ['spades', 'hearts'] : ['clubs', 'diamonds', 'hearts', 'spades']);
            for (var i = 0; i < 52; i++) {
                var suit = suits[i % suits.length];
                var color = (suit == 'diamonds' || suit == 'hearts') ? 'red' : 'black';
                var rank = Math.floor(i / 4) + 1;
                var open = false;
                cards[i] = new PlayingCard_js_1.PlayingCard(color, suit, rank, open);
                cards[i].serial = this.cardCount++;
            }
            this.stacks[stack].push(cards);
        };
        SolitaireGame.prototype.getTitle = function () {
            var humanize = function (s) {
                var w = s.split('-');
                for (var i = 0; i < w.length; i++) {
                    w[i] = w[i].charAt(0).toUpperCase() + w[i].slice(1);
                }
                return w.join(' ');
            };
            return humanize(this.type);
        };
        SolitaireGame.prototype.getStacks = function () {
            return this.stacks;
        };
        SolitaireGame.prototype.move = function (move) {
            var hasChanged = false;
            switch (move.action) {
                case 'click':
                    hasChanged = this.onClick(move.stack);
                    break;
                case 'doubleClick':
                    hasChanged = this.onDoubleClick(move.stack);
                    break;
                case 'move':
                    hasChanged = this.onMove(move.source, move.amount, move.target);
                    break;
            }
            if (hasChanged) {
                this.onTurn();
                this.moves.push(move);
                this.won = this.isWon();
            }
            return hasChanged;
        };
        SolitaireGame.prototype.toHashString = function () {
            var s = '0123456789abcdefghijklmnopqrstuvwxyz';
            var str = this.type + '_' + this.number;
            for (var i = 0; i < this.moves.length; i++) {
                str += (i == 0 ? ':' : ',');
                var data = this.moves[i];
                str += data.auto ? data.action.charAt(0).toUpperCase() : data.action.charAt(0);
                switch (data.action) {
                    case 'click':
                        str += s.charAt(data.stack);
                        break;
                    case 'doubleClick':
                        str += s.charAt(data.stack);
                        break;
                    case 'move':
                        str += s.charAt(data.amount) + s.charAt(data.source) + s.charAt(data.target);
                        break;
                }
            }
            return str;
        };
        return SolitaireGame;
    }());
    exports.SolitaireGame = SolitaireGame;
});
define("Stacks/AceStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.AceStack = void 0;
    var AceStack = /** @class */ (function (_super) {
        __extends(AceStack, _super);
        function AceStack(x, y) {
            var _this = _super.call(this, x, y, 'ace') || this;
            _this.maxdrag = -1;
            _this.foundation = true;
            return _this;
        }
        AceStack.prototype.accept = function (cards) {
            var top = this.top();
            for (var i = 0; i < cards.length; i++) {
                if (!cards[i].open)
                    return false;
                if (!top.length) {
                    if (cards[i].rank != 1)
                        return false;
                }
                else {
                    if (!top[0].open)
                        return false;
                    if (cards[i].rank != top[0].rank + 1 || cards[i].suit != top[0].suit)
                        return false;
                }
                top = [cards[i]];
            }
            return true;
        };
        return AceStack;
    }(Stack_js_1.Stack));
    exports.AceStack = AceStack;
});
define("Stacks/DeckStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.DeckStack = void 0;
    var DeckStack = /** @class */ (function (_super) {
        __extends(DeckStack, _super);
        function DeckStack(x, y) {
            var _this = _super.call(this, x, y, 'deck') || this;
            _this.maxdrag = 1;
            return _this;
        }
        return DeckStack;
    }(Stack_js_2.Stack));
    exports.DeckStack = DeckStack;
});
define("Stacks/KingStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_3) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.KingStack = void 0;
    var KingStack = /** @class */ (function (_super) {
        __extends(KingStack, _super);
        function KingStack(x, y) {
            var _this = _super.call(this, x, y, 'king') || this;
            _this.closedy = 10;
            _this.openy = 33;
            return _this;
        }
        KingStack.prototype.accept = function (cards) {
            var top = this.top();
            for (var i = 0; i < cards.length; i++) {
                if (!cards[i].open)
                    return false;
                if (!top.length) {
                    if (cards[i].rank != 13)
                        return false;
                }
                else {
                    if (!top[0].open)
                        return false;
                    if (cards[i].rank != top[0].rank - 1 || cards[i].color == top[0].color)
                        return false;
                }
                top = [cards[i]];
            }
            return true;
        };
        return KingStack;
    }(Stack_js_3.Stack));
    exports.KingStack = KingStack;
});
define("Stacks/WasteStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_4) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.WasteStack = void 0;
    var WasteStack = /** @class */ (function (_super) {
        __extends(WasteStack, _super);
        function WasteStack(x, y) {
            var _this = _super.call(this, x, y, 'waste') || this;
            _this.maxdrag = 1;
            return _this;
        }
        return WasteStack;
    }(Stack_js_4.Stack));
    exports.WasteStack = WasteStack;
});
define("Games/Klondike", ["require", "exports", "Stacks/AceStack", "Stacks/DeckStack", "Stacks/KingStack", "Stacks/WasteStack", "SolitaireGame"], function (require, exports, AceStack_js_1, DeckStack_js_1, KingStack_js_1, WasteStack_js_1, SolitaireGame_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Klondike = void 0;
    var Klondike = /** @class */ (function (_super) {
        __extends(Klondike, _super);
        function Klondike() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        Klondike.prototype.getStackLayout = function () {
            return [
                new DeckStack_js_1.DeckStack(0, 0),
                new WasteStack_js_1.WasteStack(1, 0),
                new AceStack_js_1.AceStack(3, 0),
                new AceStack_js_1.AceStack(4, 0),
                new AceStack_js_1.AceStack(5, 0),
                new AceStack_js_1.AceStack(6, 0),
                new KingStack_js_1.KingStack(0, 1),
                new KingStack_js_1.KingStack(1, 1),
                new KingStack_js_1.KingStack(2, 1),
                new KingStack_js_1.KingStack(3, 1),
                new KingStack_js_1.KingStack(4, 1),
                new KingStack_js_1.KingStack(5, 1),
                new KingStack_js_1.KingStack(6, 1),
            ];
        };
        Klondike.prototype.onStartup = function () {
            var deck = this.indices['deck'][0];
            var waste = this.indices['waste'][0];
            this.stacks[waste].openx = 27;
            var kings = this.indices['king'];
            // like cards4win (and Microsoft Solitaire) a card may come back from a foundation to the columns
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++)
                this.stacks[aces[i]].maxdrag = 1;
            this.createCards(deck);
            this.stacks[deck].shuffle(this.number);
            for (var i = 0; i < kings.length * 7; i++) {
                var stack = kings[i % kings.length];
                if (i % kings.length + 1 > i / kings.length) {
                    this.stacks[stack].push(this.stacks[deck].pop());
                }
            }
            for (var i = 0; i < kings.length; i++) {
                var stack = kings[i];
                this.stacks[stack].onClick();
            }
        };
        Klondike.prototype.onClick = function (stack) {
            var deck = this.indices['deck'][0];
            var waste = this.indices['waste'][0];
            if (stack == deck) {
                if (this.stacks[deck].empty()) {
                    var cards = this.stacks[waste].pop(52);
                    for (var i = 0; i < cards.length; i++)
                        cards[i].open = false;
                    this.stacks[deck].push(cards.reverse());
                    return true;
                }
                else {
                    var cards = this.stacks[deck].pop(3);
                    for (var i = 0; i < cards.length; i++)
                        cards[i].open = true;
                    if (cards) {
                        var old = this.stacks[waste].pop(3);
                        for (var i = 0; i < old.length; i++)
                            old[i].open = false;
                        this.stacks[waste].push(old);
                        this.stacks[waste].push(cards.reverse());
                    }
                    return true;
                }
            }
            else {
                return this.stacks[stack].onClick();
            }
        };
        Klondike.prototype.onDoubleClick = function (stack) {
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            return false;
        };
        return Klondike;
    }(SolitaireGame_js_1.SolitaireGame));
    exports.Klondike = Klondike;
});
define("Games/KlondikeDrawOne", ["require", "exports", "Games/Klondike"], function (require, exports, Klondike_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.KlondikeDrawOne = void 0;
    // Klondike that takes one card at a time from the deck instead of three
    var KlondikeDrawOne = /** @class */ (function (_super) {
        __extends(KlondikeDrawOne, _super);
        function KlondikeDrawOne() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        KlondikeDrawOne.prototype.onStartup = function () {
            _super.prototype.onStartup.call(this);
            this.stacks[this.indices['waste'][0]].openx = 0;
        };
        KlondikeDrawOne.prototype.onClick = function (stack) {
            var deck = this.indices['deck'][0];
            var waste = this.indices['waste'][0];
            if (stack == deck && !this.stacks[deck].empty()) {
                var cards = this.stacks[deck].pop();
                cards[0].open = true;
                this.stacks[waste].push(cards);
                return true;
            }
            return _super.prototype.onClick.call(this, stack);
        };
        return KlondikeDrawOne;
    }(Klondike_js_1.Klondike));
    exports.KlondikeDrawOne = KlondikeDrawOne;
});
define("Stacks/FreeKingStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_5) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.FreeKingStack = void 0;
    var FreeKingStack = /** @class */ (function (_super) {
        __extends(FreeKingStack, _super);
        function FreeKingStack(x, y) {
            var _this = _super.call(this, x, y, 'free-king') || this;
            _this.closedy = 10;
            _this.openy = 33;
            return _this;
        }
        FreeKingStack.prototype.accept = function (cards) {
            if (cards.length > this.maxaccept)
                return false;
            var top = this.top();
            for (var i = 0; i < cards.length; i++) {
                if (!cards[i].open)
                    return false;
                if (top.length) {
                    if (!top[0].open)
                        return false;
                    if (cards[i].rank != top[0].rank - 1 || cards[i].color == top[0].color)
                        return false;
                }
                top = [cards[i]];
            }
            return true;
        };
        return FreeKingStack;
    }(Stack_js_5.Stack));
    exports.FreeKingStack = FreeKingStack;
});
define("Stacks/FreeStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_6) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.FreeStack = void 0;
    var FreeStack = /** @class */ (function (_super) {
        __extends(FreeStack, _super);
        function FreeStack(x, y) {
            return _super.call(this, x, y, 'free') || this;
        }
        FreeStack.prototype.accept = function (cards) {
            var top = this.top();
            if (top.length)
                return false;
            if (cards.length > 1)
                return false;
            return true;
        };
        return FreeStack;
    }(Stack_js_6.Stack));
    exports.FreeStack = FreeStack;
});
define("Games/FreeCell", ["require", "exports", "Stacks/AceStack", "Stacks/FreeKingStack", "Stacks/FreeStack", "SolitaireGame"], function (require, exports, AceStack_js_2, FreeKingStack_js_1, FreeStack_js_1, SolitaireGame_js_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.FreeCell = void 0;
    var FreeCell = /** @class */ (function (_super) {
        __extends(FreeCell, _super);
        function FreeCell() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        FreeCell.prototype.getStackLayout = function () {
            return [
                new FreeStack_js_1.FreeStack(0, 0),
                new FreeStack_js_1.FreeStack(1, 0),
                new FreeStack_js_1.FreeStack(2, 0),
                new FreeStack_js_1.FreeStack(3, 0),
                new AceStack_js_2.AceStack(4, 0),
                new AceStack_js_2.AceStack(5, 0),
                new AceStack_js_2.AceStack(6, 0),
                new AceStack_js_2.AceStack(7, 0),
                new FreeKingStack_js_1.FreeKingStack(0, 1),
                new FreeKingStack_js_1.FreeKingStack(1, 1),
                new FreeKingStack_js_1.FreeKingStack(2, 1),
                new FreeKingStack_js_1.FreeKingStack(3, 1),
                new FreeKingStack_js_1.FreeKingStack(4, 1),
                new FreeKingStack_js_1.FreeKingStack(5, 1),
                new FreeKingStack_js_1.FreeKingStack(6, 1),
                new FreeKingStack_js_1.FreeKingStack(7, 1),
            ];
        };
        FreeCell.prototype.onStartup = function () {
            var deck = this.indices['free'][0];
            var kings = this.indices['free-king'];
            this.createCards(deck);
            this.stacks[deck].shuffle(this.number);
            for (var c = 0; c < 52; c++) {
                var stack = kings[c % kings.length];
                var card = this.stacks[deck].pop();
                card[0].open = true;
                this.stacks[stack].push(card);
            }
        };
        FreeCell.prototype.onTurn = function () {
            var frees = this.indices['free'];
            var kings = this.indices['free-king'];
            var freeStack = 0;
            for (var i = 0; i < frees.length; i++) {
                var stack = frees[i];
                if (this.stacks[stack].top().length == 0)
                    freeStack++;
            }
            var freeKingStack = 0;
            for (var i = 0; i < kings.length; i++) {
                var stack = kings[i];
                if (this.stacks[stack].top().length == 0)
                    freeKingStack++;
            }
            var calcFS = function (fk, fs) {
                if (fk <= 0)
                    return fs + 1;
                else
                    return fs + fk + calcFS(fk - 1, fs);
            };
            var maxdrag = calcFS(freeKingStack, freeStack);
            var maxaccept = calcFS(freeKingStack - 1, freeStack);
            for (var i = 0; i < kings.length; i++) {
                var stack = kings[i];
                if (this.stacks[stack].top().length == 0) {
                    this.stacks[stack].maxdrag = maxdrag;
                    this.stacks[stack].maxaccept = maxaccept;
                }
                else {
                    this.stacks[stack].maxdrag = maxdrag;
                    this.stacks[stack].maxaccept = maxdrag;
                }
                for (var j = 1; j <= maxdrag; j++) {
                    var cards = this.stacks[stack].pop(j);
                    var accept = this.stacks[stack].accept(cards);
                    this.stacks[stack].push(cards);
                    if (!accept) {
                        this.stacks[stack].maxdrag = j;
                        break;
                    }
                }
            }
        };
        FreeCell.prototype.onDoubleClick = function (stack) {
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            var frees = this.indices['free'];
            for (var i = 0; i < frees.length; i++) {
                var target = frees[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            return false;
        };
        return FreeCell;
    }(SolitaireGame_js_2.SolitaireGame));
    exports.FreeCell = FreeCell;
});
define("Stacks/BakersDozenStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_7) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.BakersDozenStack = void 0;
    var BakersDozenStack = /** @class */ (function (_super) {
        __extends(BakersDozenStack, _super);
        function BakersDozenStack(x, y) {
            var _this = _super.call(this, x, y, 'bakers-dozen') || this;
            _this.maxdrag = 1;
            _this.openy = 33;
            return _this;
        }
        BakersDozenStack.prototype.accept = function (cards) {
            var top = this.top();
            if (top.length < 1)
                return false;
            for (var i = 0; i < cards.length; i++) {
                if (cards[i].rank != top[0].rank - 1)
                    return false;
                top = [cards[i]];
            }
            return true;
        };
        return BakersDozenStack;
    }(Stack_js_7.Stack));
    exports.BakersDozenStack = BakersDozenStack;
});
define("Games/BakersDozen", ["require", "exports", "Stacks/AceStack", "Stacks/BakersDozenStack", "SolitaireGame"], function (require, exports, AceStack_js_3, BakersDozenStack_js_1, SolitaireGame_js_3) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.BakersDozen = void 0;
    var BakersDozen = /** @class */ (function (_super) {
        __extends(BakersDozen, _super);
        function BakersDozen() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        BakersDozen.prototype.getStackLayout = function () {
            return [
                new BakersDozenStack_js_1.BakersDozenStack(0, 0),
                new BakersDozenStack_js_1.BakersDozenStack(1, 0),
                new BakersDozenStack_js_1.BakersDozenStack(2, 0),
                new BakersDozenStack_js_1.BakersDozenStack(3, 0),
                new BakersDozenStack_js_1.BakersDozenStack(4, 0),
                new BakersDozenStack_js_1.BakersDozenStack(5, 0),
                new BakersDozenStack_js_1.BakersDozenStack(6, 0),
                new AceStack_js_3.AceStack(7, 0),
                new AceStack_js_3.AceStack(7, 1),
                new BakersDozenStack_js_1.BakersDozenStack(0, 2),
                new BakersDozenStack_js_1.BakersDozenStack(1, 2),
                new BakersDozenStack_js_1.BakersDozenStack(2, 2),
                new BakersDozenStack_js_1.BakersDozenStack(3, 2),
                new BakersDozenStack_js_1.BakersDozenStack(4, 2),
                new BakersDozenStack_js_1.BakersDozenStack(5, 2),
                new AceStack_js_3.AceStack(7, 2),
                new AceStack_js_3.AceStack(7, 3),
            ];
        };
        BakersDozen.prototype.onStartup = function () {
            var deck = this.indices['ace'][0];
            var dozen = this.indices['bakers-dozen'];
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                this.stacks[target].maxdrag = 1;
            }
            this.createCards(deck);
            for (var c = 0; c < 4; c++) {
                var stack = dozen[c];
                var card = this.stacks[deck].pop();
                card[0].open = true;
                this.stacks[stack].push(card);
            }
            this.stacks[deck].shuffle(this.number);
            for (var c = 4; c < 52; c++) {
                var stack = dozen[c % dozen.length];
                var card = this.stacks[deck].pop();
                card[0].open = true;
                this.stacks[stack].push(card);
            }
        };
        BakersDozen.prototype.onDoubleClick = function (stack) {
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            return false;
        };
        return BakersDozen;
    }(SolitaireGame_js_3.SolitaireGame));
    exports.BakersDozen = BakersDozen;
});
define("Stacks/YukonKingStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_8) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.YukonKingStack = void 0;
    var YukonKingStack = /** @class */ (function (_super) {
        __extends(YukonKingStack, _super);
        function YukonKingStack(x, y) {
            var _this = _super.call(this, x, y, 'yukon-king') || this;
            _this.closedy = 10;
            _this.openy = 33;
            return _this;
        }
        YukonKingStack.prototype.accept = function (cards) {
            var top = this.top();
            if (top.length == 0) {
                if (cards[0].rank != 13)
                    return false;
            }
            else {
                if (cards[0].rank != top[0].rank - 1)
                    return false;
                if (cards[0].color == top[0].color)
                    return false;
            }
            return true;
        };
        return YukonKingStack;
    }(Stack_js_8.Stack));
    exports.YukonKingStack = YukonKingStack;
});
define("Games/Yukon", ["require", "exports", "Stacks/AceStack", "Stacks/YukonKingStack", "SolitaireGame"], function (require, exports, AceStack_js_4, YukonKingStack_js_1, SolitaireGame_js_4) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Yukon = void 0;
    var Yukon = /** @class */ (function (_super) {
        __extends(Yukon, _super);
        function Yukon() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        Yukon.prototype.getStackLayout = function () {
            return [
                new AceStack_js_4.AceStack(1.5, 0),
                new AceStack_js_4.AceStack(2.5, 0),
                new AceStack_js_4.AceStack(3.5, 0),
                new AceStack_js_4.AceStack(4.5, 0),
                new YukonKingStack_js_1.YukonKingStack(0, 1),
                new YukonKingStack_js_1.YukonKingStack(1, 1),
                new YukonKingStack_js_1.YukonKingStack(2, 1),
                new YukonKingStack_js_1.YukonKingStack(3, 1),
                new YukonKingStack_js_1.YukonKingStack(4, 1),
                new YukonKingStack_js_1.YukonKingStack(5, 1),
                new YukonKingStack_js_1.YukonKingStack(6, 1),
            ];
        };
        Yukon.prototype.onStartup = function () {
            var deck = this.indices['ace'][0];
            var kings = this.indices['yukon-king'];
            this.createCards(deck);
            this.stacks[deck].shuffle(this.number);
            for (var i = 0; i < kings.length * 7; i++) {
                var stack = kings[i % kings.length];
                if (i % kings.length + 1 > i / kings.length) {
                    this.stacks[stack].push(this.stacks[deck].pop());
                }
            }
            for (var i = 0; i < kings.length; i++) {
                var stack = kings[i];
                this.stacks[stack].onClick();
            }
            for (var i = 1; i < kings.length; i++) {
                var stack = kings[i];
                for (var c = 0; c < 4; c++) {
                    this.stacks[stack].push(this.stacks[deck].pop());
                    this.stacks[stack].onClick();
                }
            }
        };
        Yukon.prototype.onDoubleClick = function (stack) {
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            return false;
        };
        return Yukon;
    }(SolitaireGame_js_4.SolitaireGame));
    exports.Yukon = Yukon;
});
define("Games/Carpet", ["require", "exports", "Stacks/AceStack", "Stacks/DeckStack", "Stacks/FreeStack", "Stacks/WasteStack", "SolitaireGame"], function (require, exports, AceStack_js_5, DeckStack_js_2, FreeStack_js_2, WasteStack_js_2, SolitaireGame_js_5) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Carpet = void 0;
    var Carpet = /** @class */ (function (_super) {
        __extends(Carpet, _super);
        function Carpet() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        Carpet.prototype.getStackLayout = function () {
            return [
                new DeckStack_js_2.DeckStack(0, 1),
                new WasteStack_js_2.WasteStack(0, 2),
                new FreeStack_js_2.FreeStack(1.5, 0),
                new FreeStack_js_2.FreeStack(2.5, 0),
                new FreeStack_js_2.FreeStack(3.5, 0),
                new FreeStack_js_2.FreeStack(4.5, 0),
                new FreeStack_js_2.FreeStack(5.5, 0),
                new FreeStack_js_2.FreeStack(1.5, 1),
                new FreeStack_js_2.FreeStack(2.5, 1),
                new FreeStack_js_2.FreeStack(3.5, 1),
                new FreeStack_js_2.FreeStack(4.5, 1),
                new FreeStack_js_2.FreeStack(5.5, 1),
                new FreeStack_js_2.FreeStack(1.5, 2),
                new FreeStack_js_2.FreeStack(2.5, 2),
                new FreeStack_js_2.FreeStack(3.5, 2),
                new FreeStack_js_2.FreeStack(4.5, 2),
                new FreeStack_js_2.FreeStack(5.5, 2),
                new FreeStack_js_2.FreeStack(1.5, 3),
                new FreeStack_js_2.FreeStack(2.5, 3),
                new FreeStack_js_2.FreeStack(3.5, 3),
                new FreeStack_js_2.FreeStack(4.5, 3),
                new FreeStack_js_2.FreeStack(5.5, 3),
                new AceStack_js_5.AceStack(7, 0),
                new AceStack_js_5.AceStack(7, 1),
                new AceStack_js_5.AceStack(7, 2),
                new AceStack_js_5.AceStack(7, 3),
            ];
        };
        Carpet.prototype.onStartup = function () {
            var deck = this.indices['deck'][0];
            var free = this.indices['free'];
            this.createCards(deck);
            // the Aces start on the foundations
            var aces = this.indices['ace'];
            var cards = this.stacks[deck].cards;
            for (var i = cards.length - 1, a = 0; i >= 0; i--) {
                if (cards[i].rank != 1)
                    continue;
                var ace = cards.splice(i, 1)[0];
                ace.open = true;
                this.stacks[aces[a++]].push([ace]);
            }
            this.stacks[deck].shuffle(this.number);
            for (var i = 0; i < free.length; i++) {
                var stack = free[i];
                this.stacks[stack].push(this.stacks[deck].pop());
                this.stacks[stack].onClick();
            }
        };
        Carpet.prototype.onClick = function (stack) {
            var deck = this.indices['deck'][0];
            var waste = this.indices['waste'][0];
            if (stack == deck) {
                var cards = this.stacks[deck].pop();
                if (cards.length > 0) {
                    cards[0].open = true;
                    this.stacks[waste].push(cards);
                    return true;
                }
            }
            else {
                return this.stacks[stack].onClick();
            }
            return false;
        };
        Carpet.prototype.onDoubleClick = function (stack) {
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            var frees = this.indices['free'];
            for (var i = 0; i < frees.length; i++) {
                var target = frees[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            return false;
        };
        return Carpet;
    }(SolitaireGame_js_5.SolitaireGame));
    exports.Carpet = Carpet;
});
define("Games/PasSeul", ["require", "exports", "Stacks/AceStack", "Stacks/DeckStack", "Stacks/FreeKingStack", "Stacks/WasteStack", "SolitaireGame"], function (require, exports, AceStack_js_6, DeckStack_js_3, FreeKingStack_js_2, WasteStack_js_3, SolitaireGame_js_6) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.PasSeul = void 0;
    var PasSeul = /** @class */ (function (_super) {
        __extends(PasSeul, _super);
        function PasSeul() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        PasSeul.prototype.getStackLayout = function () {
            return [
                new DeckStack_js_3.DeckStack(0, 0),
                new WasteStack_js_3.WasteStack(1, 0),
                new AceStack_js_6.AceStack(3, 0),
                new AceStack_js_6.AceStack(4, 0),
                new AceStack_js_6.AceStack(5, 0),
                new AceStack_js_6.AceStack(6, 0),
                new FreeKingStack_js_2.FreeKingStack(0.5, 1),
                new FreeKingStack_js_2.FreeKingStack(1.5, 1),
                new FreeKingStack_js_2.FreeKingStack(2.5, 1),
                new FreeKingStack_js_2.FreeKingStack(3.5, 1),
                new FreeKingStack_js_2.FreeKingStack(4.5, 1),
                new FreeKingStack_js_2.FreeKingStack(5.5, 1),
            ];
        };
        PasSeul.prototype.onStartup = function () {
            var deck = this.indices['deck'][0];
            var waste = this.indices['waste'][0];
            this.stacks[waste].openx = 0;
            var kings = this.indices['free-king'];
            this.createCards(deck);
            this.stacks[deck].shuffle(this.number);
            for (var i = 0; i < kings.length; i++) {
                var stack = kings[i];
                this.stacks[stack].push(this.stacks[deck].pop());
                this.stacks[stack].onClick();
            }
        };
        PasSeul.prototype.onClick = function (stack) {
            var deck = this.indices['deck'][0];
            var waste = this.indices['waste'][0];
            if (stack == deck) {
                var cards = this.stacks[deck].pop();
                if (cards.length > 0) {
                    cards[0].open = true;
                    this.stacks[waste].push(cards);
                    return true;
                }
            }
            else {
                return this.stacks[stack].onClick();
            }
            return false;
        };
        PasSeul.prototype.onDoubleClick = function (stack) {
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            return false;
        };
        return PasSeul;
    }(SolitaireGame_js_6.SolitaireGame));
    exports.PasSeul = PasSeul;
});
define("Stacks/GolfStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_9) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.GolfStack = void 0;
    var GolfStack = /** @class */ (function (_super) {
        __extends(GolfStack, _super);
        function GolfStack(x, y) {
            var _this = _super.call(this, x, y, 'golf') || this;
            _this.openy = 33;
            _this.maxdrag = 1;
            return _this;
        }
        return GolfStack;
    }(Stack_js_9.Stack));
    exports.GolfStack = GolfStack;
});
define("Stacks/GolfWasteStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_10) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.GolfWasteStack = void 0;
    var GolfWasteStack = /** @class */ (function (_super) {
        __extends(GolfWasteStack, _super);
        function GolfWasteStack(x, y) {
            var _this = _super.call(this, x, y, 'golf-waste') || this;
            _this.maxdrag = 0;
            _this.foundation = true;
            return _this;
        }
        GolfWasteStack.prototype.accept = function (cards) {
            var top = this.top();
            if (top.length == 0) {
                return false;
            }
            else {
                if (cards[0].rank != top[0].rank - 1 && cards[0].rank != top[0].rank + 1)
                    return false;
            }
            return true;
        };
        return GolfWasteStack;
    }(Stack_js_10.Stack));
    exports.GolfWasteStack = GolfWasteStack;
});
define("Games/Golf", ["require", "exports", "Stacks/DeckStack", "Stacks/GolfStack", "Stacks/GolfWasteStack", "SolitaireGame"], function (require, exports, DeckStack_js_4, GolfStack_js_1, GolfWasteStack_js_1, SolitaireGame_js_7) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Golf = void 0;
    var Golf = /** @class */ (function (_super) {
        __extends(Golf, _super);
        function Golf() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        Golf.prototype.getStackLayout = function () {
            return [
                new DeckStack_js_4.DeckStack(2, 0),
                new GolfWasteStack_js_1.GolfWasteStack(3, 0),
                new GolfStack_js_1.GolfStack(0, 1),
                new GolfStack_js_1.GolfStack(1, 1),
                new GolfStack_js_1.GolfStack(2, 1),
                new GolfStack_js_1.GolfStack(3, 1),
                new GolfStack_js_1.GolfStack(4, 1),
                new GolfStack_js_1.GolfStack(5, 1),
            ];
        };
        Golf.prototype.onStartup = function () {
            var deck = this.indices['deck'][0];
            var golfs = this.indices['golf'];
            this.createCards(deck);
            this.stacks[deck].shuffle(this.number);
            for (var i = 0; i < golfs.length * 5; i++) {
                var stack = golfs[i % golfs.length];
                this.stacks[stack].push(this.stacks[deck].pop());
                this.stacks[stack].onClick();
            }
        };
        Golf.prototype.onClick = function (stack) {
            var deck = this.indices['deck'][0];
            var waste = this.indices['golf-waste'][0];
            if (stack == deck) {
                var cards = this.stacks[deck].pop();
                if (cards.length > 0) {
                    cards[0].open = true;
                    this.stacks[waste].push(cards);
                    return true;
                }
            }
            else {
                return this.stacks[stack].onClick();
            }
            return false;
        };
        Golf.prototype.onDoubleClick = function (stack) {
            var target = this.indices['golf-waste'][0];
            if (this.stacks[target].accept(this.stacks[stack].top())) {
                this.stacks[target].push(this.stacks[stack].pop());
                return true;
            }
            return false;
        };
        return Golf;
    }(SolitaireGame_js_7.SolitaireGame));
    exports.Golf = Golf;
});
define("Stacks/EightOffStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_11) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.EightOffStack = void 0;
    var EightOffStack = /** @class */ (function (_super) {
        __extends(EightOffStack, _super);
        function EightOffStack(x, y) {
            var _this = _super.call(this, x, y, 'eight-off') || this;
            _this.openy = 33;
            return _this;
        }
        EightOffStack.prototype.accept = function (cards) {
            var top = this.top();
            for (var i = 0; i < cards.length; i++) {
                if (!cards[i].open)
                    return false;
                if (top.length) {
                    if (!top[0].open)
                        return false;
                    if (cards[i].rank != top[0].rank - 1 || cards[i].suit != top[0].suit)
                        return false;
                }
                top = [cards[i]];
            }
            return true;
        };
        return EightOffStack;
    }(Stack_js_11.Stack));
    exports.EightOffStack = EightOffStack;
});
define("Games/EightOff", ["require", "exports", "Stacks/AceStack", "Stacks/EightOffStack", "Stacks/FreeStack", "SolitaireGame"], function (require, exports, AceStack_js_7, EightOffStack_js_1, FreeStack_js_3, SolitaireGame_js_8) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.EightOff = void 0;
    var EightOff = /** @class */ (function (_super) {
        __extends(EightOff, _super);
        function EightOff() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        EightOff.prototype.getStackLayout = function () {
            return [
                new AceStack_js_7.AceStack(3, 0),
                new AceStack_js_7.AceStack(4, 0),
                new AceStack_js_7.AceStack(5, 0),
                new AceStack_js_7.AceStack(6, 0),
                new FreeStack_js_3.FreeStack(0, 0),
                new FreeStack_js_3.FreeStack(0, 1),
                new FreeStack_js_3.FreeStack(0, 2),
                new FreeStack_js_3.FreeStack(0, 3),
                new FreeStack_js_3.FreeStack(9, 0),
                new FreeStack_js_3.FreeStack(9, 1),
                new FreeStack_js_3.FreeStack(9, 2),
                new FreeStack_js_3.FreeStack(9, 3),
                new EightOffStack_js_1.EightOffStack(1, 1),
                new EightOffStack_js_1.EightOffStack(2, 1),
                new EightOffStack_js_1.EightOffStack(3, 1),
                new EightOffStack_js_1.EightOffStack(4, 1),
                new EightOffStack_js_1.EightOffStack(5, 1),
                new EightOffStack_js_1.EightOffStack(6, 1),
                new EightOffStack_js_1.EightOffStack(7, 1),
                new EightOffStack_js_1.EightOffStack(8, 1),
            ];
        };
        EightOff.prototype.onStartup = function () {
            var free = this.indices['free'];
            var eight = this.indices['eight-off'];
            var deck = this.indices['ace'][0];
            this.createCards(deck);
            this.stacks[deck].shuffle(this.number);
            for (var i = 0; i < eight.length * 6; i++) {
                var stack = eight[i % eight.length];
                this.stacks[stack].push(this.stacks[deck].pop());
                this.stacks[stack].onClick();
            }
            for (var i = 0; i < free.length / 2; i++) {
                var stack = free[i > 1 ? i + 2 : i];
                this.stacks[stack].push(this.stacks[deck].pop());
                this.stacks[stack].onClick();
            }
        };
        EightOff.prototype.onTurn = function () {
            var frees = this.indices['free'];
            var eight = this.indices['eight-off'];
            var freeStack = 0;
            for (var i = 0; i < frees.length; i++) {
                var stack = frees[i];
                if (this.stacks[stack].top().length == 0)
                    freeStack++;
            }
            var maxdrag = freeStack + 1;
            for (var i = 0; i < eight.length; i++) {
                var stack = eight[i];
                this.stacks[stack].maxdrag = maxdrag;
                this.stacks[stack].maxaccept = maxdrag;
                for (var j = 1; j <= maxdrag; j++) {
                    var cards = this.stacks[stack].pop(j);
                    var accept = this.stacks[stack].accept(cards);
                    this.stacks[stack].push(cards);
                    if (!accept) {
                        this.stacks[stack].maxdrag = j;
                        break;
                    }
                }
            }
        };
        EightOff.prototype.onDoubleClick = function (stack) {
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            var frees = this.indices['free'];
            for (var i = 0; i < frees.length; i++) {
                var target = frees[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            return false;
        };
        return EightOff;
    }(SolitaireGame_js_8.SolitaireGame));
    exports.EightOff = EightOff;
});
define("Stacks/FortressStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_12) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.FortressStack = void 0;
    var FortressStack = /** @class */ (function (_super) {
        __extends(FortressStack, _super);
        function FortressStack(x, y) {
            var _this = _super.call(this, x, y, 'fortress') || this;
            _this.openy = 33;
            _this.maxdrag = 1;
            return _this;
        }
        FortressStack.prototype.accept = function (cards) {
            var top = this.top();
            for (var i = 0; i < cards.length; i++) {
                if (!cards[i].open)
                    return false;
                if (!top.length) {
                    if (cards[i].rank != 13)
                        return false;
                }
                else {
                    if (!top[0].open)
                        return false;
                    if (cards[i].rank != top[0].rank - 1 && cards[i].rank != top[0].rank + 1 /* || cards[i].suit != top[0].suit*/)
                        return false;
                }
                top = [cards[i]];
            }
            return true;
        };
        return FortressStack;
    }(Stack_js_12.Stack));
    exports.FortressStack = FortressStack;
});
define("Games/Fortress", ["require", "exports", "Stacks/AceStack", "Stacks/FortressStack", "SolitaireGame"], function (require, exports, AceStack_js_8, FortressStack_js_1, SolitaireGame_js_9) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Fortress = void 0;
    var Fortress = /** @class */ (function (_super) {
        __extends(Fortress, _super);
        function Fortress() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        Fortress.prototype.getStackLayout = function () {
            return [
                new AceStack_js_8.AceStack(3, 0),
                new AceStack_js_8.AceStack(4, 0),
                new AceStack_js_8.AceStack(5, 0),
                new AceStack_js_8.AceStack(6, 0),
                new FortressStack_js_1.FortressStack(0, 1),
                new FortressStack_js_1.FortressStack(1, 1),
                new FortressStack_js_1.FortressStack(2, 1),
                new FortressStack_js_1.FortressStack(3, 1),
                new FortressStack_js_1.FortressStack(4, 1),
                new FortressStack_js_1.FortressStack(5, 1),
                new FortressStack_js_1.FortressStack(6, 1),
                new FortressStack_js_1.FortressStack(7, 1),
                new FortressStack_js_1.FortressStack(8, 1),
                new FortressStack_js_1.FortressStack(9, 1),
            ];
        };
        Fortress.prototype.onStartup = function () {
            var deck = this.indices['ace'][0];
            var fortress = this.indices['fortress'];
            this.createCards(deck);
            this.stacks[deck].shuffle(this.number);
            for (var i = 0; i < fortress.length * 5 + 2; i++) {
                var stack = fortress[i == 51 ? 9 : i % fortress.length];
                var card = this.stacks[deck].pop();
                card[0].open = true;
                this.stacks[stack].push(card);
            }
        };
        Fortress.prototype.onDoubleClick = function (stack) {
            var aces = this.indices['ace'];
            for (var i = 0; i < aces.length; i++) {
                var target = aces[i];
                if (this.stacks[target].accept(this.stacks[stack].top())) {
                    this.stacks[target].push(this.stacks[stack].pop());
                    return true;
                }
            }
            return false;
        };
        return Fortress;
    }(SolitaireGame_js_9.SolitaireGame));
    exports.Fortress = Fortress;
});
define("Stacks/SpiderAceStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_13) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SpiderAceStack = void 0;
    var SpiderAceStack = /** @class */ (function (_super) {
        __extends(SpiderAceStack, _super);
        function SpiderAceStack(x, y) {
            var _this = _super.call(this, x, y, 'spider-ace') || this;
            _this.maxdrag = -1;
            _this.foundation = true;
            return _this;
        }
        SpiderAceStack.prototype.accept = function (cards) {
            if (cards.length != 13)
                return false;
            var top = this.top();
            for (var i = 0; i < cards.length; i++) {
                if (!cards[i].open)
                    return false;
                if (!top.length) {
                    if (cards[i].rank != 13)
                        return false;
                }
                else {
                    if (!top[0].open)
                        return false;
                    if (cards[i].rank != top[0].rank - 1 || cards[i].suit != cards[0].suit)
                        return false;
                }
                top = [cards[i]];
            }
            return true;
        };
        return SpiderAceStack;
    }(Stack_js_13.Stack));
    exports.SpiderAceStack = SpiderAceStack;
});
define("Stacks/SpiderStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_14) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SpiderStack = void 0;
    var SpiderStack = /** @class */ (function (_super) {
        __extends(SpiderStack, _super);
        function SpiderStack(x, y) {
            var _this = _super.call(this, x, y, 'spider') || this;
            _this.closedy = 10;
            _this.openy = 33;
            _this.maxdrag = 1;
            return _this;
        }
        SpiderStack.prototype.accept = function (cards) {
            var top = this.top();
            for (var i = 0; i < cards.length; i++) {
                if (!cards[i].open)
                    return false;
                if (top.length) {
                    if (!top[0].open)
                        return false;
                    if (cards[i].rank != top[0].rank - 1 || cards[i].suit != cards[0].suit)
                        return false;
                }
                top = [cards[i]];
            }
            return true;
        };
        return SpiderStack;
    }(Stack_js_14.Stack));
    exports.SpiderStack = SpiderStack;
});
define("Games/SpiderFourSuits", ["require", "exports", "I18n", "Stacks/DeckStack", "Stacks/SpiderAceStack", "Stacks/SpiderStack", "SolitaireGame"], function (require, exports, I18n_js_4, DeckStack_js_5, SpiderAceStack_js_1, SpiderStack_js_1, SolitaireGame_js_10) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SpiderFourSuits = void 0;
    var SpiderFourSuits = /** @class */ (function (_super) {
        __extends(SpiderFourSuits, _super);
        function SpiderFourSuits() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        SpiderFourSuits.prototype.getDecks = function () {
            return 2;
        };
        SpiderFourSuits.prototype.getStackLayout = function () {
            // like cards4win, the stock lies in a pile for every deal
            var deck = new DeckStack_js_5.DeckStack(0, 0);
            deck.bundle = 10;
            deck.bundlex = 21;
            return [
                deck,
                new SpiderAceStack_js_1.SpiderAceStack(2, 0),
                new SpiderAceStack_js_1.SpiderAceStack(3, 0),
                new SpiderAceStack_js_1.SpiderAceStack(4, 0),
                new SpiderAceStack_js_1.SpiderAceStack(5, 0),
                new SpiderAceStack_js_1.SpiderAceStack(6, 0),
                new SpiderAceStack_js_1.SpiderAceStack(7, 0),
                new SpiderAceStack_js_1.SpiderAceStack(8, 0),
                new SpiderAceStack_js_1.SpiderAceStack(9, 0),
                new SpiderStack_js_1.SpiderStack(0, 1),
                new SpiderStack_js_1.SpiderStack(1, 1),
                new SpiderStack_js_1.SpiderStack(2, 1),
                new SpiderStack_js_1.SpiderStack(3, 1),
                new SpiderStack_js_1.SpiderStack(4, 1),
                new SpiderStack_js_1.SpiderStack(5, 1),
                new SpiderStack_js_1.SpiderStack(6, 1),
                new SpiderStack_js_1.SpiderStack(7, 1),
                new SpiderStack_js_1.SpiderStack(8, 1),
                new SpiderStack_js_1.SpiderStack(9, 1),
            ];
        };
        SpiderFourSuits.prototype.onStartup = function () {
            var deck = this.indices['deck'][0];
            var spiders = this.indices['spider'];
            this.createCards(deck);
            this.createCards(deck);
            this.stacks[deck].shuffle(this.number);
            for (var i = 0; i < 54; i++) {
                var stack = spiders[i % spiders.length];
                this.stacks[stack].push(this.stacks[deck].pop());
            }
            for (var i = 0; i < spiders.length; i++) {
                var stack = spiders[i];
                this.stacks[stack].onClick();
            }
        };
        SpiderFourSuits.prototype.onTurn = function () {
            var spiders = this.indices['spider'];
            for (var i = 0; i < spiders.length; i++) {
                var stack = spiders[i];
                var maxdrag = this.stacks[stack].height();
                this.stacks[stack].maxdrag = maxdrag;
                var dummy = new SpiderStack_js_1.SpiderStack(0, 0);
                for (var j = 1; j <= maxdrag; j++) {
                    var cards = this.stacks[stack].pop(j);
                    var accept = dummy.accept(cards);
                    this.stacks[stack].push(cards);
                    if (!accept) {
                        this.stacks[stack].maxdrag = Math.max(1, j - 1);
                        break;
                    }
                }
            }
        };
        SpiderFourSuits.prototype.onClick = function (stack) {
            var deck = this.indices['deck'][0];
            var spiders = this.indices['spider'];
            if (stack == deck) {
                // a deal puts a card on every column, so no column may be empty
                if (this.stacks[deck].empty() || this.emptyColumns() > 0)
                    return false;
                for (var i = 0; i < spiders.length; i++) {
                    var cards = this.stacks[deck].pop();
                    cards[0].open = true;
                    this.stacks[spiders[i]].push(cards);
                }
                return true;
            }
            else {
                return this.stacks[stack].onClick();
            }
        };
        SpiderFourSuits.prototype.emptyColumns = function () {
            var spiders = this.indices['spider'];
            var n = 0;
            for (var i = 0; i < spiders.length; i++)
                if (this.stacks[spiders[i]].empty())
                    n++;
            return n;
        };
        SpiderFourSuits.prototype.refused = function (stack) {
            var deck = this.indices['deck'][0];
            if (stack == deck && !this.stacks[deck].empty() && this.emptyColumns() > 0) {
                return (0, I18n_js_4.t)('Put a card on every empty column before you deal');
            }
            return '';
        };
        SpiderFourSuits.prototype.onDoubleClick = function (stack) {
            return false;
        };
        return SpiderFourSuits;
    }(SolitaireGame_js_10.SolitaireGame));
    exports.SpiderFourSuits = SpiderFourSuits;
});
define("Games/SpiderTwoSuits", ["require", "exports", "Games/SpiderFourSuits"], function (require, exports, SpiderFourSuits_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SpiderTwoSuits = void 0;
    var SpiderTwoSuits = /** @class */ (function (_super) {
        __extends(SpiderTwoSuits, _super);
        function SpiderTwoSuits() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        SpiderTwoSuits.prototype.getSuites = function () {
            return 2;
        };
        return SpiderTwoSuits;
    }(SpiderFourSuits_js_1.SpiderFourSuits));
    exports.SpiderTwoSuits = SpiderTwoSuits;
});
define("Games/SpiderOneSuit", ["require", "exports", "Games/SpiderFourSuits"], function (require, exports, SpiderFourSuits_js_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SpiderOneSuit = void 0;
    var SpiderOneSuit = /** @class */ (function (_super) {
        __extends(SpiderOneSuit, _super);
        function SpiderOneSuit() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        SpiderOneSuit.prototype.getSuites = function () {
            return 1;
        };
        return SpiderOneSuit;
    }(SpiderFourSuits_js_2.SpiderFourSuits));
    exports.SpiderOneSuit = SpiderOneSuit;
});
define("GameCatalog", ["require", "exports", "Games/Klondike", "Games/KlondikeDrawOne", "Games/FreeCell", "Games/BakersDozen", "Games/Yukon", "Games/Carpet", "Games/PasSeul", "Games/Golf", "Games/EightOff", "Games/Fortress", "Games/SpiderFourSuits", "Games/SpiderTwoSuits", "Games/SpiderOneSuit"], function (require, exports, Klondike_js_2, KlondikeDrawOne_js_1, FreeCell_js_1, BakersDozen_js_1, Yukon_js_1, Carpet_js_1, PasSeul_js_1, Golf_js_1, EightOff_js_1, Fortress_js_1, SpiderFourSuits_js_3, SpiderTwoSuits_js_1, SpiderOneSuit_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.GameCatalog = void 0;
    var GameCatalog = /** @class */ (function () {
        function GameCatalog() {
        }
        GameCatalog.info = function (type) {
            for (var i = 0; i < this.games.length; i++) {
                if (this.games[i].type == type)
                    return this.games[i];
            }
            return { type: type, title: type, winRate: 0.1, group: 'More games' };
        };
        GameCatalog.exists = function (type) {
            for (var i = 0; i < this.games.length; i++) {
                if (this.games[i].type == type)
                    return true;
            }
            return false;
        };
        GameCatalog.create = function (type, number, moves) {
            switch (type) {
                case 'klondike': return new Klondike_js_2.Klondike(type, number, moves);
                case 'klondike-draw-one': return new KlondikeDrawOne_js_1.KlondikeDrawOne(type, number, moves);
                case 'free-cell': return new FreeCell_js_1.FreeCell(type, number, moves);
                case 'bakers-dozen': return new BakersDozen_js_1.BakersDozen(type, number, moves);
                case 'yukon': return new Yukon_js_1.Yukon(type, number, moves);
                case 'carpet': return new Carpet_js_1.Carpet(type, number, moves);
                case 'pas-seul': return new PasSeul_js_1.PasSeul(type, number, moves);
                case 'golf': return new Golf_js_1.Golf(type, number, moves);
                case 'eight-off': return new EightOff_js_1.EightOff(type, number, moves);
                case 'fortress': return new Fortress_js_1.Fortress(type, number, moves);
                case 'spider-four-suits': return new SpiderFourSuits_js_3.SpiderFourSuits(type, number, moves);
                case 'spider-two-suits': return new SpiderTwoSuits_js_1.SpiderTwoSuits(type, number, moves);
                case 'spider-one-suit': return new SpiderOneSuit_js_1.SpiderOneSuit(type, number, moves);
            }
            throw "Unknown solitaire game type: " + type;
        };
        GameCatalog.games = [
            { type: 'klondike', title: 'Klondike Draw Three', winRate: 0.2, group: 'Klondike' },
            { type: 'klondike-draw-one', title: 'Klondike Draw One', winRate: 0.33, group: 'Klondike' },
            { type: 'free-cell', title: 'FreeCell', winRate: 0.33, group: 'FreeCell' },
            { type: 'bakers-dozen', title: "Baker's Dozen", winRate: 0.2, group: 'Open games' },
            { type: 'yukon', title: 'Yukon', winRate: 0.04, group: 'Klondike' },
            { type: 'carpet', title: 'Carpet', winRate: 0.5, group: 'More games' },
            { type: 'pas-seul', title: 'Pas Seul', winRate: 0.1, group: 'Klondike' },
            { type: 'golf', title: 'Golf', winRate: 0.04, group: 'More games' },
            { type: 'eight-off', title: 'Eight Off', winRate: 0.33, group: 'FreeCell' },
            { type: 'fortress', title: 'Fortress', winRate: 0.01, group: 'Open games' },
            { type: 'spider-four-suits', title: 'Spider Four Suits', winRate: 0.05, group: 'Spider' },
            { type: 'spider-two-suits', title: 'Spider Two Suits', winRate: 0.2, group: 'Spider' },
            { type: 'spider-one-suit', title: 'Spider One Suit', winRate: 0.67, group: 'Spider' },
        ];
        // the groups in the list of games; within a group the games are listed easiest first
        GameCatalog.groups = ['Klondike', 'FreeCell', 'Open games', 'Spider', 'More games'];
        return GameCatalog;
    }());
    exports.GameCatalog = GameCatalog;
});
define("MoveFinder", ["require", "exports", "SolitaireMove", "GameCatalog"], function (require, exports, SolitaireMove_js_1, GameCatalog_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.MoveFinder = void 0;
    // Finds moves without changing the rules: a move is legal when the player could make it
    // with the mouse, so it uses the same checks as the drag and drop and the game itself.
    var MoveFinder = /** @class */ (function () {
        function MoveFinder() {
        }
        MoveFinder.copy = function (game, extra) {
            if (extra === void 0) { extra = []; }
            return GameCatalog_js_1.GameCatalog.create(game.type, game.number, game.moves.concat(extra));
        };
        MoveFinder.stateKey = function (game) {
            var stacks = game.getStacks();
            var parts = [];
            for (var i = 0; i < stacks.length; i++) {
                var s = '';
                for (var j = 0; j < stacks[i].cards.length; j++) {
                    var c = stacks[i].cards[j];
                    s += c.suit.charAt(0) + c.rank + (c.open ? '' : '_') + '.';
                }
                parts.push(s);
            }
            return parts.join('|');
        };
        MoveFinder.canMove = function (stacks, source, amount, target) {
            if (source == target)
                return false;
            var src = stacks[source];
            var dst = stacks[target];
            if (amount < 1 || amount > src.cards.length || amount > src.maxdrag)
                return false;
            var cards = src.top(amount);
            for (var i = 0; i < cards.length; i++) {
                if (!cards[i].open)
                    return false;
            }
            // you can only drop on an empty stack or on an open top card
            if (dst.cards.length > 0 && !dst.cards[dst.cards.length - 1].open)
                return false;
            return dst.accept(cards);
        };
        MoveFinder.dragMoves = function (game) {
            var stacks = game.getStacks();
            var moves = [];
            for (var s = 0; s < stacks.length; s++) {
                var max = Math.min(stacks[s].maxdrag, stacks[s].cards.length);
                for (var amount = 1; amount <= max; amount++) {
                    for (var t = 0; t < stacks.length; t++) {
                        if (this.canMove(stacks, s, amount, t)) {
                            moves.push(new SolitaireMove_js_1.SolitaireMove('move', 0, s, amount, t));
                        }
                    }
                }
            }
            return moves;
        };
        MoveFinder.isFoundation = function (stack) {
            return stack.foundation && (stack.type == 'ace' || stack.type == 'spider-ace');
        };
        // stacks with a face down card on top that is turned by clicking it
        MoveFinder.flipMoves = function (game) {
            var stacks = game.getStacks();
            var moves = [];
            for (var i = 0; i < stacks.length; i++) {
                var cards = stacks[i].cards;
                if (stacks[i].type == 'deck' || !cards.length || cards[cards.length - 1].open)
                    continue;
                moves.push(new SolitaireMove_js_1.SolitaireMove('click', i));
            }
            return moves;
        };
        MoveFinder.highestOnFoundation = function (stacks, suit) {
            var best = 0;
            for (var i = 0; i < stacks.length; i++) {
                if (stacks[i].type != 'ace' || !stacks[i].cards.length)
                    continue;
                var top = stacks[i].cards[stacks[i].cards.length - 1];
                if (top.suit == suit && top.rank > best)
                    best = top.rank;
            }
            return best;
        };
        // A card is safe to put up when no card of another suit could still need it to build on.
        MoveFinder.isSafe = function (stacks, move) {
            if (stacks[move.target].type != 'ace')
                return true;
            var card = stacks[move.source].cards[stacks[move.source].cards.length - 1];
            if (card.rank <= 2)
                return true;
            var suits = ['clubs', 'diamonds', 'hearts', 'spades'];
            for (var i = 0; i < suits.length; i++) {
                if (suits[i] == card.suit)
                    continue;
                if (this.highestOnFoundation(stacks, suits[i]) < card.rank - 1)
                    return false;
            }
            return true;
        };
        // mode is 'safe' (only cards nobody needs any more) or 'all' (every card that fits)
        MoveFinder.autoMove = function (game, mode) {
            var stacks = game.getStacks();
            for (var s = 0; s < stacks.length; s++) {
                if (this.isFoundation(stacks[s]) || !stacks[s].cards.length)
                    continue;
                for (var t = 0; t < stacks.length; t++) {
                    if (!this.isFoundation(stacks[t]))
                        continue;
                    var amount = stacks[t].type == 'spider-ace' ? 13 : 1;
                    if (!this.canMove(stacks, s, amount, t))
                        continue;
                    var move = new SolitaireMove_js_1.SolitaireMove('move', 0, s, amount, t, true);
                    if (mode == 'all' || this.isSafe(stacks, move))
                        return move;
                }
            }
            return null;
        };
        // true when the run being moved already lies on a card it belongs on
        MoveFinder.isLateral = function (stacks, move) {
            var src = stacks[move.source];
            var rest = src.cards.length - move.amount;
            if (rest <= 0 || !src.cards[rest - 1].open)
                return false;
            var cards = src.pop(move.amount);
            var fits = src.accept(cards);
            src.push(cards);
            return fits;
        };
        MoveFinder.scoreMove = function (stacks, move) {
            var src = stacks[move.source];
            var dst = stacks[move.target];
            var rest = src.cards.length - move.amount;
            if (src.foundation)
                return 0; // taking a card back from a foundation is never a hint
            if (dst.foundation)
                return dst.type == 'golf-waste' ? 80 : 90;
            if (rest == 0 && dst.cards.length == 0)
                return 0; // moving a whole pile to an empty spot
            var score = 20;
            if (rest > 0 && !src.cards[rest - 1].open)
                score += 50;
            else if (rest == 0 && src.type != 'free' && src.type != 'waste')
                score += 30;
            if (this.isLateral(stacks, move))
                score -= 40;
            if (src.type == 'waste')
                score += 25;
            if (src.type == 'free')
                score += 20;
            if (dst.type == 'free')
                score -= 15;
            if (dst.cards.length == 0 && dst.type != 'free')
                score -= 10;
            score += Math.min(move.amount, 12) / 2;
            return score;
        };
        MoveFinder.deckMove = function (game) {
            var stacks = game.getStacks();
            for (var i = 0; i < stacks.length; i++) {
                if (stacks[i].type != 'deck')
                    continue;
                var move = new SolitaireMove_js_1.SolitaireMove('click', i);
                var copy = this.copy(game);
                var before = this.stateKey(copy);
                if (copy.move(move) && this.stateKey(copy) != before)
                    return move;
            }
            return null;
        };
        // All useful moves, best first.
        MoveFinder.hints = function (game) {
            var stacks = game.getStacks();
            var hints = [];
            var flips = this.flipMoves(game);
            for (var i = 0; i < flips.length; i++) {
                hints.push({ move: flips[i], score: 100 });
            }
            var moves = this.dragMoves(game);
            for (var i = 0; i < moves.length; i++) {
                var score = this.scoreMove(stacks, moves[i]);
                if (score > 0)
                    hints.push({ move: moves[i], score: score });
            }
            var deck = this.deckMove(game);
            if (deck)
                hints.push({ move: deck, score: 1 });
            hints.sort(function (a, b) { return b.score - a.score; });
            return hints;
        };
        // The next move for the demo: the best hint that does not lead back to a position seen before.
        MoveFinder.demoMove = function (game, seen, autoplay) {
            var hints = this.hints(game);
            for (var i = 0; i < hints.length; i++) {
                var copy = this.copy(game);
                if (!copy.move(hints[i].move))
                    continue;
                this.finishAuto(copy, autoplay);
                if (!seen[this.stateKey(copy)])
                    return hints[i].move;
            }
            return null;
        };
        // play the automatic moves on a game (used on copies)
        MoveFinder.finishAuto = function (game, autoplay) {
            for (var guard = 0; guard < 500; guard++) {
                var flips = this.flipMoves(game);
                if (flips.length) {
                    flips[0].auto = true;
                    game.move(flips[0]);
                    continue;
                }
                var move = autoplay != 'off' ? this.autoMove(game, autoplay) : null;
                if (!move || !game.move(move))
                    break;
            }
        };
        MoveFinder.foundationCards = function (game) {
            var stacks = game.getStacks();
            var count = 0;
            for (var i = 0; i < stacks.length; i++) {
                if (stacks[i].foundation)
                    count += stacks[i].cards.length;
            }
            return count;
        };
        return MoveFinder;
    }());
    exports.MoveFinder = MoveFinder;
});
define("Store", ["require", "exports", "I18n"], function (require, exports, I18n_js_5) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Store = void 0;
    var Store = /** @class */ (function () {
        function Store() {
        }
        // Tabs play their own games but share the players, the options and the statistics: take over
        // what another tab saved, so that this tab does not write its older copy over it.
        Store.watch = function () {
            window.addEventListener('storage', function (e) {
                if (e.key != Store.storageKey || !e.newValue)
                    return;
                var session = Store.data.session;
                Store.data = Store.load();
                Store.data.session = session;
                if (Store.onChange)
                    Store.onChange();
            });
        };
        Store.defaults = function () {
            return {
                players: Store.fixedPlayers(),
                player: 'p1',
                options: { autoplay: 'safe', autoflip: true, sound: true, counters: true, confirm: true, animation: 8, effects: true, back: 'blue', language: '' },
                stats: {},
                daily: {},
                session: null,
            };
        };
        Store.load = function () {
            var data = Store.defaults();
            try {
                var stored = JSON.parse(window.localStorage.getItem(Store.storageKey) || 'null');
                if (stored) {
                    for (var k in stored) {
                        if (k == 'options') {
                            for (var o in stored.options)
                                data.options[o] = stored.options[o];
                        }
                        else {
                            data[k] = stored[k];
                        }
                    }
                }
            }
            catch (e) {
                // ignore broken or blocked storage
            }
            // a reloaded or duplicated tab goes on with its own game, a new tab with the game played last
            try {
                var own = JSON.parse(window.sessionStorage.getItem(Store.sessionKey) || 'null');
                if (own)
                    data.session = own;
            }
            catch (e) {
                // ignore broken or blocked storage
            }
            // the favorites are gone from the list of games
            delete data.favorites;
            // always the same four players
            data.players = Store.fixedPlayers();
            if (!Store.findPlayer(data, data.player))
                data.player = data.players[0].id;
            return data;
        };
        Store.fixedPlayers = function () {
            return [1, 2, 3, 4].map(function (n) { return { id: 'p' + n, name: 'Player ' + n }; });
        };
        Store.save = function () {
            try {
                window.localStorage.setItem(Store.storageKey, JSON.stringify(Store.data));
            }
            catch (e) {
                // storage full or blocked: keep playing without saving
            }
            try {
                window.sessionStorage.setItem(Store.sessionKey, JSON.stringify(Store.data.session));
            }
            catch (e) {
                // storage full or blocked: keep playing without saving
            }
        };
        Store.findPlayer = function (data, id) {
            for (var i = 0; i < data.players.length; i++) {
                if (data.players[i].id == id)
                    return data.players[i];
            }
            return null;
        };
        Store.player = function () {
            return Store.findPlayer(Store.data, Store.data.player) || Store.data.players[0];
        };
        Store.playerName = function (id) {
            var p = Store.findPlayer(Store.data, id);
            // the players are always Player 1 to 4, in the language of the game
            return p ? (0, I18n_js_5.t)('Player {0}', p.id.slice(1)) : '?';
        };
        Store.stats = function (player, type) {
            var all = Store.data.stats[player] || {};
            var s = all[type] || {};
            // statistics kept by an older version have more fields and losing streaks
            return {
                played: s.played || 0, won: s.won || 0, streak: Math.max(0, s.streak || 0), bestStreak: s.bestStreak || 0,
                bestTime: s.bestTime == null ? null : s.bestTime,
                bestMoves: s.bestMoves != null ? s.bestMoves : (s.fewestMoves != null ? s.fewestMoves : null),
            };
        };
        Store.put = function (player, type, s) {
            if (!Store.data.stats[player])
                Store.data.stats[player] = {};
            Store.data.stats[player][type] = s;
            Store.save();
        };
        // a game counts as played when its first move is made
        Store.start = function (player, type) {
            var s = Store.stats(player, type);
            s.played++;
            Store.put(player, type, s);
        };
        // a game that was started is won
        Store.win = function (player, type, seconds, moves) {
            var s = Store.stats(player, type);
            s.won++;
            s.played = Math.max(s.played, s.won);
            s.streak++;
            s.bestStreak = Math.max(s.bestStreak, s.streak);
            if (s.bestTime === null || seconds < s.bestTime)
                s.bestTime = seconds;
            if (s.bestMoves === null || moves < s.bestMoves)
                s.bestMoves = moves;
            Store.put(player, type, s);
        };
        // a game that was started is given up: the row of games won ends
        Store.lose = function (player, type) {
            var s = Store.stats(player, type);
            s.streak = 0;
            Store.put(player, type, s);
        };
        Store.clearStats = function (player) {
            delete Store.data.stats[player];
            Store.save();
        };
        Store.dailyResult = function (player, date) {
            var d = Store.data.daily[player] || {};
            return d[date] || '';
        };
        Store.setDailyResult = function (player, date, result) {
            if (!Store.data.daily[player])
                Store.data.daily[player] = {};
            if (Store.data.daily[player][date] == 'won')
                return;
            Store.data.daily[player][date] = result;
            Store.save();
        };
        Store.dateString = function (d) {
            var pad = function (n) { return (n < 10 ? '0' : '') + n; };
            return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
        };
        Store.today = function () {
            return Store.dateString(new Date());
        };
        Store.storageKey = 'acecardgames';
        // the game of this tab, also in sessionStorage, which the browser copies when the tab is duplicated
        Store.sessionKey = 'acecardgames-session';
        Store.data = Store.load();
        // called when another tab has saved, after the data was taken over
        Store.onChange = null;
        return Store;
    }());
    exports.Store = Store;
});
define("Sound", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Sound = void 0;
    // Short sounds made with the Web Audio API, so there are no sound files to load.
    var Sound = /** @class */ (function () {
        function Sound() {
        }
        Sound.audio = function () {
            if (!Sound.enabled)
                return null;
            if (!Sound.context) {
                var Ctor = window.AudioContext || window.webkitAudioContext;
                if (!Ctor)
                    return null;
                Sound.context = new Ctor();
            }
            if (Sound.context.state == 'suspended')
                Sound.context.resume();
            return Sound.context;
        };
        Sound.tone = function (freq, start, length, type, volume) {
            if (type === void 0) { type = 'sine'; }
            if (volume === void 0) { volume = 0.15; }
            var ctx = Sound.audio();
            if (!ctx)
                return;
            var t = ctx.currentTime + start;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(volume, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + length);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + length);
        };
        Sound.noise = function (start, length, volume) {
            var ctx = Sound.audio();
            if (!ctx)
                return;
            var size = Math.floor(ctx.sampleRate * length);
            var buffer = ctx.createBuffer(1, size, ctx.sampleRate);
            var data = buffer.getChannelData(0);
            for (var i = 0; i < size; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / size);
            }
            var src = ctx.createBufferSource();
            var gain = ctx.createGain();
            gain.gain.value = volume;
            src.buffer = buffer;
            src.connect(gain);
            gain.connect(ctx.destination);
            src.start(ctx.currentTime + start);
        };
        Sound.move = function () { Sound.noise(0, 0.06, 0.25); };
        Sound.flip = function () { Sound.noise(0, 0.04, 0.2); Sound.tone(900, 0, 0.05, 'triangle', 0.05); };
        Sound.deal = function () { for (var i = 0; i < 3; i++)
            Sound.noise(i * 0.05, 0.04, 0.2); };
        Sound.foundation = function () { Sound.tone(660, 0, 0.12, 'triangle'); Sound.tone(990, 0.06, 0.15, 'triangle'); };
        Sound.invalid = function () { Sound.tone(140, 0, 0.15, 'square', 0.05); };
        Sound.hint = function () { Sound.tone(880, 0, 0.1, 'sine', 0.1); };
        Sound.win = function () {
            var notes = [523, 659, 784, 1047, 784, 1047];
            for (var i = 0; i < notes.length; i++)
                Sound.tone(notes[i], i * 0.12, 0.25, 'triangle');
        };
        Sound.enabled = true;
        Sound.context = null;
        return Sound;
    }());
    exports.Sound = Sound;
});
define("Styles", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Styles = void 0;
    // Styles for the card images, the hints and the faux 3D effects (CSS transforms only).
    var Styles = /** @class */ (function () {
        function Styles() {
        }
        Styles.install = function () {
            if (Styles.installed)
                return;
            Styles.installed = true;
            var css = [
                '#game .card > img { display: block; border-radius: 5% / 3.57%; box-shadow: 0 0 0 1px rgba(0,0,0,0.45); -webkit-user-drag: none; }',
                '#game .hint img, #game .hint-target > img, #game .hint-target > svg { box-shadow: 0 0 0 4px #ff0, 0 0 18px 4px rgba(255,255,0,0.7); }',
                '#game .dlg-table { border-collapse: collapse; font-weight: normal; width: 100%; }',
                '#game .dlg-table th, #game .dlg-table td { text-align: left; white-space: nowrap; }',
                '#game .dlg-table td.num, #game .dlg-table th.num { text-align: right; }',
                '#game .th-short { display: none; }',
                // faux 3D, only when the effects are on
                // a card that is dragged gets a layer of its own, so the table is not painted again while it moves
                '#game .card.ui-draggable-dragging { will-change: transform; }',
                '#game.fx .card.flip-in { animation: acg-flip 0.35s ease-out; transform-origin: 50% 50%; }',
                '@keyframes acg-flip { 0% { transform: perspective(900px) rotateY(-90deg) scale(1.08); } 60% { transform: perspective(900px) rotateY(12deg) scale(1.04); } 100% { transform: perspective(900px) rotateY(0) scale(1); } }',
                // the deal: cards fly with an ease out like cards4win (fast at first, slow at the end)
                '#game .hint-ghost { position: absolute; z-index: 150; pointer-events: none; opacity: 0.6; transition: transform 0.5s cubic-bezier(0.45, 0, 0.25, 1) 0.15s, opacity 0.3s; }',
                '#game .hint-ghost img { box-shadow: 0 8px 18px rgba(0,0,0,0.35) !important; animation: none !important; }',
                '#game .deal-layer { position: absolute; left: 0; top: 0; right: 0; bottom: 0; overflow: hidden; pointer-events: none; z-index: 100; }',
                '#game .deal-card { position: absolute; transition: transform 0.26s cubic-bezier(0.33, 1, 0.68, 1); border-radius: 4%; box-shadow: 0 1px 3px rgba(0,0,0,0.35); }',
                '#game.fx .card > img { transition: transform 0.15s ease-out, box-shadow 0.15s ease-out; }',
                '#game.fx .ui-draggable-dragging img { transform: perspective(800px) rotateX(12deg) rotateZ(-2deg) scale(1.06); box-shadow: 0 0 0 1px rgba(0,0,0,0.45), 8px 18px 22px rgba(0,0,0,0.55); }',
                '@media (hover: hover) { #game.fx .card.drag.top:hover > img { transform: perspective(800px) translateZ(14px) rotateX(4deg); box-shadow: 0 0 0 1px rgba(0,0,0,0.45), 3px 8px 10px rgba(0,0,0,0.45); } }',
                '#game.fx .hint > img, #game.fx .hint-target > img, #game.fx .hint-target > svg { animation: acg-pulse 0.7s ease-in-out infinite alternate; }',
                '@keyframes acg-pulse { from { transform: perspective(800px) translateZ(0); } to { transform: perspective(800px) translateZ(30px) rotateX(6deg); } }',
                '@media (prefers-reduced-motion: reduce) { #game.fx * { animation: none !important; transition: none !important; } }',
                // menu bar, felt and status bar like cards4win; sizes do not depend on the zoom of the cards
                '#game.c4w { --felt: #126b3f; --status: #0d5632; --status-text: #d6eade; --note: #ffe082;',
                '  --bar: #ffffff; --bar-hot: #e5f3ff; --text: #1a1a1a; --dim: #606060; --line: #d0d0d0; --dlg: #ffffff; --field: #ffffff; --btn: #f3f3f3; --accent: #0067c0; --on-accent: #ffffff; --foot: #f3f3f3; --edge: rgba(0,0,0,0.06); --edge-low: rgba(0,0,0,0.16);',
                '  --bar-h: 40px; --status-h: 30px; --touch: 34px; font-family: "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; -webkit-tap-highlight-color: transparent; }',
                '@media (prefers-color-scheme: dark) { #game.c4w { --bar: #202020; --bar-hot: #3d3d3d; --text: #ffffff; --dim: #a8a8a8; --line: #3a3a3a; --dlg: #202020; --field: #2d2d2d; --btn: #2d2d2d; --accent: #60cdff; --on-accent: #000000; --foot: #1a1a1a; --edge: rgba(255,255,255,0.09); --edge-low: rgba(255,255,255,0.06); } }',
                '@media (pointer: coarse) { #game.c4w { --bar-h: 46px; --touch: 44px; } }',
                '#game.c4w .c4w-root { position: absolute; left: 0; top: 0; width: 100%; height: 100%; background: var(--felt); overflow: hidden; touch-action: none; }',
                '#game.c4w .c4w-bar { position: absolute; left: 0; right: 0; top: 0; height: var(--bar-h); padding-top: env(safe-area-inset-top); box-sizing: content-box; display: flex; align-items: stretch; background: var(--bar); color: var(--text); font-size: 15px; z-index: 60; border-bottom: 1px solid var(--line); }',
                '#game.c4w .c4w-menus { display: contents; }',
                '#game.c4w .c4w-burger, #game.c4w .c4w-close { display: none; }',
                '#game.c4w .c4w-menu { position: relative; }',
                '#game.c4w .c4w-menu > a { display: flex; align-items: center; height: 100%; padding: 0 12px; color: var(--text); text-decoration: none; cursor: default; }',
                '#game.c4w .c4w-menu > a:hover, #game.c4w .c4w-menu.open > a { background: var(--bar-hot); }',
                '#game.c4w .c4w-drop { display: none; position: absolute; left: 0; top: 100%; min-width: 250px; max-height: calc(100vh - var(--bar-h) - 20px); overflow-y: auto; background: var(--dlg); color: var(--text); border: 1px solid var(--line); border-radius: 0 0 6px 6px; box-shadow: 0 8px 24px rgba(0,0,0,0.3); padding: 4px 0; z-index: 70; }',
                '#game.c4w .c4w-menu.open .c4w-drop { display: block; }',
                '#game.c4w .c4w-menu.right .c4w-drop { left: auto; right: 0; }',
                '#game.c4w .c4w-drop a { display: flex; align-items: center; padding: 7px 16px 7px 8px; min-height: 20px; color: var(--text); text-decoration: none; white-space: nowrap; }',
                '#game.c4w .c4w-drop .tick { flex: none; width: 1.5em; text-align: center; font-style: normal; }',
                '#game.c4w .c4w-drop .lbl { flex: 1; font-weight: normal; }',
                '#game.c4w .c4w-drop .key { margin-left: 32px; color: var(--dim); font-size: 13px; }',
                '@media (pointer: coarse) { #game.c4w .c4w-drop a { padding: 11px 18px 11px 10px; } }',
                '#game.c4w .c4w-drop a:hover { background: var(--bar-hot); }',
                '#game.c4w .c4w-drop hr { border: 0; border-top: 1px solid var(--line); margin: 4px 0; }',
                '#game.c4w .c4w-board, #game.c4w .c4w-bar, #game.c4w .c4w-status { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }',
                '#game img, #game.c4w .c4w-bar a { -webkit-user-drag: none; }',
                '#game.c4w .c4w-board { position: absolute; left: 0; right: 0; top: calc(var(--bar-h) + 1px + env(safe-area-inset-top)); bottom: calc(var(--status-h) + env(safe-area-inset-bottom)); }',
                '@media ' + Styles.compact + ' {',
                '  #game.c4w .c4w-bar { right: auto; top: max(6px, env(safe-area-inset-top)); left: max(6px, calc(env(safe-area-inset-left) - 46px)); height: auto; padding: 0; display: block; background: none; border: 0; }',
                '  #game.c4w .c4w-burger { display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 8px; background: var(--bar); color: var(--text); opacity: 0.85; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }',
                '  #game.c4w .c4w-burger svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }',
                // the menus fill the screen as three columns (Game, Options, Help), with a close button in the corner
                '  #game.c4w .burger-open .c4w-burger { visibility: hidden; }',
                '  #game.c4w .c4w-menus { display: none; position: fixed; inset: 0; z-index: 80; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: minmax(0, 1fr); background: var(--dlg); color: var(--text); padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }',
                '  #game.c4w .burger-open .c4w-menus { display: grid; }',
                '  #game.fx .burger-open .c4w-menus { animation: acg-slide 0.24s cubic-bezier(0.1, 0.9, 0.2, 1); }',
                '  #game.c4w .c4w-close { display: flex; position: absolute; z-index: 1; top: calc(4px + env(safe-area-inset-top)); right: calc(6px + env(safe-area-inset-right)); align-items: center; justify-content: center; width: 44px; height: 44px; color: var(--text); border-radius: 6px; }',
                '  #game.c4w .c4w-close svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }',
                '  #game.c4w .c4w-menu { min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; touch-action: pan-y; padding: 8px 0 12px; }',
                '  #game.c4w .c4w-menu + .c4w-menu { border-left: 1px solid var(--line); }',
                '  #game.c4w .c4w-menu > a { height: auto; padding: 4px 16px 6px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--dim); pointer-events: none; background: none; }',
                '  #game.c4w .c4w-drop { display: block; position: static; min-width: 0; max-height: none; overflow: visible; border: 0; border-radius: 0; box-shadow: none; padding: 0; background: none; }',
                '  #game.c4w .c4w-drop a { padding: 9px 12px 9px 8px; white-space: normal; }',
                '  #game.c4w .c4w-drop .key { display: none; }',
                '  #game.c4w .c4w-board { top: 0; left: env(safe-area-inset-left); right: env(safe-area-inset-right); }',
                '  #game.c4w .c4w-status { padding-left: calc(16px + env(safe-area-inset-left)); padding-right: calc(16px + env(safe-area-inset-right)); }',
                '}',
                '#game.c4w .c4w-status { position: absolute; left: 0; right: 0; bottom: 0; height: var(--status-h); padding: 0 16px env(safe-area-inset-bottom); box-sizing: content-box; display: flex; align-items: center; gap: 16px; background: var(--status); color: var(--status-text); font-size: 14px; white-space: nowrap; }',
                // without the status bar the cards get its space
                '#game.c4w.no-status .c4w-status { display: none; }',
                '#game.c4w.no-status .c4w-board { bottom: env(safe-area-inset-bottom); }',
                '#game.c4w .c4w-status .c4w-left { flex: 1; overflow: hidden; text-overflow: ellipsis; }',
                '#game.c4w .c4w-status .c4w-note { color: var(--note); overflow: hidden; text-overflow: ellipsis; }',
                '#game.c4w .c4w-status .status { white-space: pre; }',
                '#game.c4w .c4w-slot { box-sizing: border-box; border: 2px solid rgba(255,255,255,0.35); background: rgba(0,0,0,0.19); border-radius: 5% / 3.57%; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.35); line-height: 1; }',
                '#game.c4w .c4w-cross { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: rgba(255,255,255,0.35); stroke-width: 3.75; stroke-linecap: round; }',
                '#game.c4w .c4w-slot { position: relative; }',
                '#game.c4w .c4w-slot.ace::after { content: ""; width: 52%; height: auto; aspect-ratio: 1 / 1; border: max(1.5px, 0.25vmin) solid rgba(255,255,255,0.35); border-radius: 50%; box-sizing: border-box; }',
                '@media (max-width: 560px) { #game.c4w .dlg-table th, #game.c4w .dlg-table td { padding: 4px 3px; } #game.c4w .dlg-button { padding: 0 9px; } #game.c4w .c4w-menu > a { padding: 0 10px; } }',
                '#game.c4w .card > img { box-shadow: 0 0 0 0.5px rgba(0,0,0,0.5), 1px 2px 4px rgba(0,0,0,0.28); }',
                // dialogs like the content dialogs of Windows 11: a card in the middle of a dimmed, blurred table,
                // a title, the message, and a tinted bar with the buttons; sizes do not depend on the zoom of the cards
                '#game .dialog { position: absolute; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; padding: calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom)); box-sizing: border-box; background: rgba(0,0,0,0.42); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); font: 15px/1.45 "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; color: var(--text); }',
                '#game .dlg { display: flex; flex-direction: column; width: min(460px, 100%); max-height: 100%; background: var(--dlg); color: var(--text); border: 1px solid var(--edge); border-radius: 10px; box-shadow: 0 32px 64px rgba(0,0,0,0.28), 0 2px 21px rgba(0,0,0,0.22); overflow: hidden; }',
                '#game .dlg.dlg-wide { width: min(760px, 100%); }',
                '#game .dlg-title { flex: none; display: flex; align-items: baseline; gap: 8px; padding: 16px 24px; font-size: 18px; line-height: 1.3; font-weight: 600; background: var(--foot); border-bottom: 1px solid var(--line); }',
                '#game .dlg-sub { font-size: 14px; font-weight: normal; color: var(--dim); }',
                '#game .dlg-body { flex: 1 1 auto; min-height: 0; padding: 20px 24px; overflow-x: auto; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; overscroll-behavior: contain; }',
                '#game .dlg-foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; padding: 20px 24px; background: var(--foot); border-top: 1px solid var(--line); }',
                // every dialog has its buttons in the bar at the bottom right, the main one first
                '#game .dlg-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }',
                '#game .dlg-foot .dlg-button { margin: 0; justify-content: center; min-width: 96px; padding: 0 16px; border-radius: 5px; }',
                '#game .dlg-foot .dlg-button.on { font-weight: 600; }',
                '#game .dlg-btn { flex: none; min-width: 96px; min-height: var(--touch); padding: 0 16px; font: inherit; color: var(--text); background: var(--btn); border: 1px solid var(--line); border-bottom-color: var(--edge-low); border-radius: 5px; cursor: pointer; }',
                '#game .dlg-btn:hover { filter: brightness(0.96); }',
                '#game .dlg-btn.primary { background: var(--accent); color: var(--on-accent); border-color: var(--accent); font-weight: 600; }',
                '#game .dlg-btn.primary:hover { filter: brightness(1.08); }',
                '#game .dlg-btn:focus-visible, #game .dlg-button:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }',
                '#game .dlg-label { display: block; margin-bottom: 8px; color: var(--dim); }',
                '#game .dlg-input { box-sizing: border-box; width: 100%; min-height: 40px; padding: 6px 12px; font: 16px system-ui, sans-serif; color: var(--text); background: var(--field); border: 1px solid var(--line); border-bottom: 2px solid var(--accent); border-radius: 5px; outline: none; }',
                '#game .dlg-input:focus { border-color: var(--accent); }',
                // select a game: a rounded box per group, a row per game with the name and the win chance
                '#game .game-list { display: flex; flex-direction: column; }',
                '#game .gl-head { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--dim); padding: 16px 12px 6px; }',
                '#game .gl-head:first-child { padding-top: 0; }',
                '#game .gl-head-chance { font-weight: normal; letter-spacing: 0; text-transform: none; }',
                '#game .gl-group { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; background: var(--dlg); }',
                '#game .gl-row { display: flex; align-items: center; gap: 4px; min-height: 48px; padding: 0 14px; cursor: pointer; outline: none; }',
                '#game .gl-row + .gl-row { border-top: 1px solid var(--line); }',
                '@media (hover: hover) { #game .gl-row:hover { background: var(--bar-hot); } }',
                '#game .gl-row:active, #game .gl-row:focus-visible { background: var(--bar-hot); }',
                '#game .gl-row.current { box-shadow: inset 3px 0 0 var(--accent); }',
                '#game .gl-name { flex: 1; min-width: 0; font-size: 15px; display: flex; align-items: center; gap: 8px; }',
                '#game .gl-tag { font-size: 11px; font-weight: 600; color: var(--accent); border: 1px solid var(--accent); border-radius: 10px; padding: 0 7px; line-height: 17px; }',
                '#game .gl-chance { flex: none; display: flex; align-items: center; gap: 8px; }',
                '#game .gl-bar { width: 64px; height: 6px; border-radius: 3px; background: var(--line); overflow: hidden; }',
                '#game .gl-bar i { display: block; height: 100%; border-radius: 3px; }',
                '#game .gl-chance.easy i { background: #2e9e57; }',
                '#game .gl-chance.medium i { background: #e3a008; }',
                '#game .gl-chance.hard i { background: #d9473a; }',
                '#game .gl-pct { width: 34px; text-align: right; font-size: 13px; color: var(--dim); font-variant-numeric: tabular-nums; }',
                '@media (max-width: 380px) { #game .gl-bar { width: 40px; } }',
                // about: the logo on the left, the text on the right (like cards4win)
                '#game .rules p { margin: 0 0 10px; }',
                '#game .rules .dlg-small p { margin: 4px 0 0; }',
                '#game .rules a { color: var(--accent); }',
                '#game .about { display: flex; gap: 22px; align-items: flex-start; }',
                '#game .dlg:has(.about) { width: min(560px, 100%); }',
                '#game .about-logo { flex: none; width: 88px; height: 88px; }',
                '#game .about-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }',
                '#game .about-name { font-size: 28px; font-weight: 600; line-height: 1.2; margin-bottom: 6px; }',
                '#game .about-text a { color: var(--accent); text-decoration: none; margin-top: 6px; overflow-wrap: anywhere; }',
                '#game .about-text a:hover { text-decoration: underline; }',
                '@media (max-width: 420px) { #game .about { flex-direction: column; align-items: center; text-align: center; } }',
                '#game .dlg-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 4px 0 14px; }',
                '#game .dlg-stats > div { background: var(--btn); border-radius: 8px; padding: 10px 6px; text-align: center; }',
                '#game .dlg-stats b { display: block; font-size: 22px; font-weight: 600; font-variant-numeric: tabular-nums; }',
                '#game .dlg-stats span { font-size: 12px; color: var(--dim); }',
                '#game.fx .dialog { animation: acg-fade 0.16s ease-out; }',
                '#game.fx .dlg { animation: acg-pop 0.22s cubic-bezier(0.1, 0.9, 0.2, 1); }',
                '@keyframes acg-fade { from { opacity: 0; } to { opacity: 1; } }',
                '@keyframes acg-pop { from { opacity: 0; transform: scale(1.06); } to { opacity: 1; transform: none; } }',
                // on a phone a dialog fills the screen: title at the top, buttons at the bottom within thumb reach
                '@media (max-width: 600px), (max-height: 480px) {',
                '  #game .dialog { padding: 0; background: var(--dlg); -webkit-backdrop-filter: none; backdrop-filter: none; }',
                '  #game .dlg, #game .dlg.dlg-wide, #game .dlg:has(.about) { width: 100%; height: 100%; max-height: none; border: 0; border-radius: 0; box-shadow: none; }',
                '  #game .dlg-title { padding: calc(14px + env(safe-area-inset-top)) calc(18px + env(safe-area-inset-right)) 14px calc(18px + env(safe-area-inset-left)); font-size: 20px; }',
                '  #game .dlg-body { flex: 1 1 auto; padding: 18px calc(18px + env(safe-area-inset-right)) 18px calc(18px + env(safe-area-inset-left)); }',
                '  #game .dlg-foot { padding: 12px calc(18px + env(safe-area-inset-right)) calc(12px + env(safe-area-inset-bottom)) calc(18px + env(safe-area-inset-left)); }',
                '  #game .dlg-table { width: 100%; }',
                // the statistics fit the width of a phone: the headers and the names wrap instead of scrolling sideways
                '  #game .stats-table { font-size: 12px; }',
                '  #game.c4w .dlg-table.stats-table th, #game.c4w .dlg-table.stats-table td { padding: 5px 2px; }',
                '  #game.c4w .dlg-table.stats-table th { font-size: 11px; white-space: normal; vertical-align: bottom; line-height: 1.2; }',
                '  #game.c4w .dlg-table.stats-table td:first-child { white-space: normal; }',
                '  #game .th-long { display: none; } #game .th-short { display: inline; }',
                '  #game.fx .dlg { animation: acg-slide 0.24s cubic-bezier(0.1, 0.9, 0.2, 1); }',
                '}',
                '@keyframes acg-slide { from { transform: translateY(24px); opacity: 0; } to { transform: none; opacity: 1; } }',
                '#game.c4w .dlg-button { text-decoration: none; display: inline-flex; align-items: center; min-height: var(--touch); box-sizing: border-box; padding: 0 14px; margin: 3px 6px 3px 0; background: var(--btn); color: var(--text); border: 1px solid var(--line); border-radius: 4px; font-weight: normal; }',
                '#game.c4w .dlg-button:hover { background: var(--bar-hot); }',
                '#game.c4w .dlg-button.on { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }',
                '#game.c4w .dlg-table th { color: var(--dim); font-weight: 600; }',
                '#game.c4w .dlg-table th, #game.c4w .dlg-table td { border-bottom: 1px solid var(--line); padding: 4px 8px; }',
                '#game .dlg-small { font-size: 13px; font-weight: normal; color: var(--dim); }',
                // game of the day: a calendar of square days, and the chosen day below it
                '#game.c4w .cal { width: min(100%, 380px); }',
                '#game.c4w .cal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }',
                '#game.c4w .cal-head .dlg-button { margin: 0; min-width: var(--touch); justify-content: center; font-size: 20px; }',
                '#game.c4w .cal-month { font-weight: 600; font-size: 16px; }',
                '#game.c4w .cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }',
                '#game.c4w .cal-wd { text-align: center; font-size: 12px; color: var(--dim); padding-bottom: 2px; }',
                '#game.c4w .cal-day { aspect-ratio: 1 / 1; min-height: 34px; display: flex; align-items: center; justify-content: center; border-radius: 6px; background: var(--btn); color: var(--text); text-decoration: none; font-variant-numeric: tabular-nums; border: 1px solid transparent; box-sizing: border-box; }',
                '@media (hover: hover) { #game.c4w .cal-day:hover { border-color: var(--accent); } }',
                '#game.c4w .cal-day.won { background: #2a8a4a; color: #fff; }',
                '#game.c4w .cal-day.played { background: #c0392b; color: #fff; }',
                '#game.c4w .cal-day.today { font-weight: 700; box-shadow: inset 0 0 0 2px var(--accent); }',
                '#game.c4w .cal-day.selected { outline: 3px solid var(--accent); outline-offset: 1px; }',
                '#game.c4w .cal-legend { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 10px 0; font-size: 12px; color: var(--dim); }',
                '#game.c4w .cal-legend .dot { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }',
                '#game.c4w .cal-legend .dot.won { background: #2a8a4a; }',
                '#game.c4w .cal-legend .dot.played { background: #c0392b; }',
                '#game.c4w .cal-legend .dot.today { box-shadow: inset 0 0 0 2px var(--accent); background: var(--btn); }',
                '#game.c4w .cal-pick { border-top: 1px solid var(--line); padding-top: 10px; }',
                '#game.c4w .cal-date { color: var(--dim); font-size: 13px; }',
                '#game.c4w .cal-game { font-size: 17px; font-weight: 600; margin: 2px 0; }',
                '#game.c4w .cal-actions { margin-top: 12px; }',
            ].join('\n');
            var style = document.createElement('style');
            style.appendChild(document.createTextNode(css));
            document.head.appendChild(style);
        };
        Styles.installed = false;
        // a phone in landscape: the menu bar becomes a floating button, so the cards get the height
        Styles.compact = '(orientation: landscape) and (max-height: 500px)';
        return Styles;
    }());
    exports.Styles = Styles;
});
// Like in cards4win, the cards leave the foundations that they were collected on, one after the
// other: the top card of every foundation, then the cards under them. Each is thrown up and falls
// off the table. A click or a tap ends it.
define("WinAnimation", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.WinAnimation = void 0;
    // about how long the cards take to leave, in milliseconds
    var partyTime = 3200;
    var WinAnimation = /** @class */ (function () {
        // cards: the pictures of the cards in the order that they leave
        function WinAnimation(container, board, cards, then) {
            this.running = true;
            var _this = this;
            this.then = then;
            this.cards = cards;
            var area = container.getBoundingClientRect();
            var table = board.getBoundingClientRect();
            // the cards fly over the table only, not over the menu or the status bar
            var left = table.left - area.left, top = table.top - area.top;
            this.layer = document.createElement('div');
            this.layer.setAttribute('style', 'position:absolute; left:' + left + 'px; top:' + top + 'px; width:' + table.width + 'px; height:' + table.height + 'px; overflow:hidden; z-index:90; cursor:pointer;');
            container.appendChild(this.layer);
            var stop = function (e) {
                e.preventDefault();
                e.stopPropagation();
                _this.stop();
            };
            this.layer.addEventListener('mousedown', stop);
            this.layer.addEventListener('touchstart', stop);
            // the size of a card as it is laid out, without the transforms of the effects
            var w = cards.length ? cards[0].offsetWidth : 0;
            var h = cards.length ? cards[0].offsetHeight : 0;
            var every = partyTime / Math.max(1, cards.length);
            var next = 0;
            var flyers = [];
            var due = performance.now();
            var last = due;
            var step = function (now) {
                if (!_this.running)
                    return;
                var seconds = Math.min(now - last, 50) / 1000;
                last = now;
                while (next < cards.length && now >= due) {
                    var img = cards[next];
                    var r = img.getBoundingClientRect();
                    var el = document.createElement('img');
                    el.src = img.src;
                    el.setAttribute('style', 'position:absolute; left:0; top:0; width:' + w + 'px; height:' + h + 'px; will-change:transform; pointer-events:none;');
                    _this.layer.appendChild(el);
                    img.style.visibility = 'hidden';
                    var side = Math.random() < 0.5 ? -1 : 1;
                    flyers.push({ el: el, x: r.left + (r.width - w) / 2 - table.left, y: r.top + (r.height - h) / 2 - table.top,
                        vx: side * (0.3 + 2.6 * Math.random()) * w, vy: -(2.4 + 2.8 * Math.random()) * h });
                    next++;
                    due += every;
                }
                flyers = flyers.filter(function (f) {
                    f.vy += 13 * h * seconds; // the cards fall
                    f.x += f.vx * seconds;
                    f.y += f.vy * seconds;
                    if (f.y < table.height && f.x > -w && f.x < table.width) {
                        f.el.style.transform = 'translate(' + f.x + 'px,' + f.y + 'px)';
                        return true;
                    }
                    if (f.el.parentNode)
                        f.el.parentNode.removeChild(f.el);
                    return false;
                });
                if (next == cards.length && !flyers.length) {
                    _this.stop();
                    return;
                }
                window.requestAnimationFrame(step);
            };
            window.requestAnimationFrame(step);
        }
        // the cards are back where they were collected
        WinAnimation.prototype.stop = function () {
            if (!this.running)
                return;
            this.running = false;
            for (var i = 0; i < this.cards.length; i++)
                this.cards[i].style.visibility = '';
            if (this.layer.parentNode)
                this.layer.parentNode.removeChild(this.layer);
            this.then();
        };
        return WinAnimation;
    }());
    exports.WinAnimation = WinAnimation;
});
// Generated from RULES.md by scripts/rules.mjs, do not edit.
define("Rules", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Rules = void 0;
    var Rules = /** @class */ (function () {
        function Rules() {
        }
        Rules.intro = "<p>In most games you build from Aces to Kings in suit on the <b>foundations</b>: the empty stacks with a circle.</p>";
        // the rules of every game as HTML, by the title of the game
        Rules.games = {
            "Klondike Draw One": "<p>The same game as Klondike Draw Three, but the cards are taken from the deck one at a time, which makes it a lot easier to win.</p><p>Click on the closed deck in the upper left corner to take a card and place it open on the waste stack. When the deck is empty, click on it to turn the waste stack over and go through the deck again, as often as you like. Only the topmost card of the waste stack may be dragged. On the seven main stacks you build downward in alternating colors. A topmost card can be dragged to a foundation, or one or more cards can be dragged from one main stack to another. Only Kings may be placed on an empty main stack. A card may also be moved back from a foundation to a main stack.</p>",
            "Klondike Draw Three": "<p>Most people refer to Klondike as \"Solitaire\", because it has been included in Microsoft Windows by that name.</p><p>Click on the closed deck in the upper left corner to take three cards and place them open on the waste stack. Only the topmost card of the waste stack may be dragged. On the seven main stacks you build downward in alternating colors. A topmost card can be dragged to a foundation, or one or more cards can be dragged from one main stack to another. Only Kings may be placed on an empty main stack. A card may also be moved back from a foundation to a main stack.</p>",
            "Pas Seul": "<p>A Klondike variant that only allows one pass through the deck. The name refers to a dance sequence for one person.</p><p>Click on the closed deck in the upper left corner to take a card and place it open on the waste stack. Only the topmost card of the waste stack may be dragged, to a foundation or to one of the six main stacks. On the main stacks you build downward in alternating colors. A topmost card can be dragged to a foundation, or one or more cards can be dragged from one main stack to another. Any card may be placed on an empty main stack.</p>",
            "Yukon": "<p>Yukon looks like Klondike, but all cards are dealt at the start and there is no deck.</p><p>On the seven main stacks you build downward in alternating colors. A topmost card can be dragged to a foundation. Any open card can be dragged to another main stack, together with all cards on top of it, even when those are not in order. Only Kings may be placed on an empty main stack.</p>",
            "FreeCell": "<p>FreeCell has (like Klondike) been included in Microsoft Windows. It is famous for game #11982, which has never been solved.</p><p>On the eight main stacks you build downward in alternating colors. Only the topmost card of a stack can be dragged: to another stack, to a foundation or to one of the four free cells in the upper left corner. A free cell holds one card at a time. Any card may be placed on an empty main stack. You can drag more than one card at once if enough free cells are available.</p>",
            "Eight Off": "<p>Eight Off is similar to Baker's Dozen, named after the mathematician C.L. Baker, and a precursor to the more popular FreeCell.</p><p>On the eight main stacks you build downward in suit. Only the topmost card of a stack can be dragged: to another stack, to a foundation or to one of the eight free cells on the left and right. A free cell holds one card at a time. Any card may be placed on an empty main stack. You can drag more than one card at once if enough free cells are available.</p>",
            "Baker's Dozen": "<p>Baker's Dozen is a simple but strategic open solitaire game: all cards are visible from the start.</p><p>On the thirteen main stacks you build downward regardless of suit. Only the topmost card of a stack can be dragged, to a foundation or to another main stack. No card may be placed on an empty main stack.</p>",
            "Fortress": "<p>Fortress is a single deck patience game, very similar to Beleaguered Castle.</p><p>On the ten main stacks you build upward or downward regardless of suit. Only a topmost card can be dragged, to a foundation or to another main stack. Only Kings may be placed on an empty main stack.</p>",
            "Spider One Suit": "<p>Spider is a classic two deck game that is among the most popular of solitaire games. With one suit it is the easiest way to learn it.</p><p>Build from Kings to Aces on the ten main stacks and move whole sets of thirteen cards to the foundations at the top. All cards that are numbered downward can be dragged at once, to another main stack, or as a full set (King to Ace) to a foundation. Any card may be placed on an empty main stack. When you are stuck, click the deck in the upper left corner to add an open card on top of each main stack.</p>",
            "Spider Two Suits": "<p>Spider with two suits is a game of skill that is won by a good player now and then.</p><p>Build from Kings to Aces on the ten main stacks and move whole sets of thirteen cards in suit to the foundations at the top. You can build downward regardless of suit, but only cards that are in suit and numbered downward can be dragged together. A full set (King to Ace in suit) can go to a foundation. Any card may be placed on an empty main stack. When you are stuck, click the deck in the upper left corner to add an open card on top of each main stack.</p>",
            "Spider Four Suits": "<p>Spider with four suits is a difficult game of skill, and the real test for Spider players.</p><p>The rules are the same as for Spider Two Suits, but with all four suits in play it is much harder to make full sets in suit.</p>",
            "Carpet": "<p>In Carpet the Aces are already dealt to the foundations. The object is to play all other cards onto them.</p><p>Click on the closed deck in the upper left corner to take a card and place it open on the waste stack. Only the topmost card of the waste stack may be dragged, to a foundation or to one of the twenty free cells (the carpet) in the center. A free cell holds one card at a time. There is no redeal. Try to empty as many free cells as you can by moving their cards to the foundations.</p>",
            "Golf": "<p>Golf is one of the classic and best known solitaire games. It was originally called One Foundation, because the object is to play all cards to a single pile.</p><p>Move all cards to the waste stack next to the deck. Move one card at a time from one of the main stacks to the waste stack, one higher or one lower than its top card, regardless of suit. You cannot build on the main stacks. Click the deck when you cannot move. There is no redeal.</p>"
        };
        return Rules;
    }());
    exports.Rules = Rules;
});
define("SolitairePlayer", ["require", "exports", "Rectangle", "Dialogs/AlertDialog", "Dialogs/PromptDialog", "Dialogs/ConfirmDialog", "Dialogs/PanelDialog", "SolitaireMove", "GameCatalog", "MoveFinder", "Store", "Sound", "Styles", "WinAnimation", "Rules", "I18n", "CardImages"], function (require, exports, Rectangle_js_1, AlertDialog_js_1, PromptDialog_js_1, ConfirmDialog_js_1, PanelDialog_js_1, SolitaireMove_js_2, GameCatalog_js_2, MoveFinder_js_1, Store_js_1, Sound_js_1, Styles_js_1, WinAnimation_js_1, Rules_js_1, I18n_js_6, CardImages_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitairePlayer = void 0;
    var SolitairePlayer = /** @class */ (function () {
        function SolitairePlayer(id, game, returnUrl, cardsUrl) {
            this.zoom = 2;
            this.offsetx = 0;
            this.measured = new Rectangle_js_1.Rectangle(0, 0, 0, 0);
            this.updating = false;
            // no game in the address yet: the game list is shown and the address stays bare until a game is picked or played
            this.picking = false;
            this.cardSize = { w: 0, h: 0 };
            this.measuring = false;
            this.redoStack = [];
            this.hints = [];
            this.hintKey = '';
            this.hintIndex = 0;
            this.hintTimer = null;
            this.demoTimer = null;
            this.demoSeen = {};
            this.paused = false;
            this.celebrating = false;
            this.dealing = false;
            this.autoTimer = null;
            this.autoNoPlay = false;
            this.autoMove = null;
            this.autoFinish = [];
            this.saveCounter = 0;
            this.noteText = '';
            this.noteTimer = null;
            var _this = this;
            this.id = id;
            this.returnUrl = returnUrl;
            this.cardsUrl = cardsUrl;
            // on a phone or a tablet the cards with fewer points (web/img/cards-lite) are drawn
            var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
            this.images = new CardImages_js_1.CardImages(coarse ? cardsUrl.replace(/cards\/$/, 'cards-lite/') : cardsUrl);
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.click = ('MouseEvent' in window) ? 'click' : 'touchend';
            Styles_js_1.Styles.install();
            Sound_js_1.Sound.enabled = Store_js_1.Store.data.options.sound;
            Store_js_1.Store.watch();
            I18n_js_6.I18n.use(Store_js_1.Store.data.options.language);
            Store_js_1.Store.onChange = function () { Sound_js_1.Sound.enabled = Store_js_1.Store.data.options.sound; I18n_js_6.I18n.use(Store_js_1.Store.data.options.language); };
            if (!GameCatalog_js_2.GameCatalog.exists(game))
                game = GameCatalog_js_2.GameCatalog.games[0].type;
            var hash = window.location.hash.substring(1);
            var loaded = null;
            // without a game in the url, continue the game that was left unfinished, like cards4win
            var saved = Store_js_1.Store.data.session;
            if (!hash && saved && saved.state && !saved.finished && saved.player == Store_js_1.Store.data.player)
                hash = saved.state;
            if (hash) {
                try {
                    loaded = this.createGameFromString(hash);
                }
                catch (e) {
                    loaded = null;
                }
            }
            this.picking = !loaded;
            this.cardGame = loaded || this.createGame(game);
            this.resumeOrStartSession();
            this.markSeen();
            $(window).on('hashchange', function () { _this.hashChange(game, ''); });
            this.resizeTimer = 0;
            $(window).on('resize', function () { _this.resizeGame(); });
            // the tick of Full Screen follows the browser, also when full screen is left with Escape
            $(document).on('fullscreenchange', function () { _this.redraw(); });
            $(document).on('keydown', function (e) { return _this.keyDown(e); });
            $(document).on('mousedown touchstart', function (e) {
                if (_this.demoTimer && !$(e.target).closest('.dialog').length)
                    _this.stopDemo('');
                if (!$(e.target).closest('.c4w-bar').length) {
                    $('#' + _this.id + ' .c4w-menu').removeClass('open');
                    $('#' + _this.id + ' .c4w-bar').removeClass('burger-open');
                }
            });
            // the back and forward buttons of the mouse undo and redo, instead of leaving the page
            $(document).on('mousedown mouseup auxclick', function (e) {
                if (e.button != 3 && e.button != 4)
                    return true;
                if (e.type == 'mouseup' && !$('#' + _this.id + ' div.dialog').length) {
                    if (e.button == 3)
                        _this.undoMove();
                    else
                        _this.redoMove();
                }
                return false;
            });
            $(window).on('beforeunload pagehide', function () { Store_js_1.Store.save(); });
            setInterval(function () { _this.tick(); }, 1000);
            this.redraw();
            if (this.picking)
                this.showGames();
        }
        // ---------- games and sessions ----------
        SolitairePlayer.prototype.createGame = function (type, number, moves) {
            if (number === void 0) { number = false; }
            if (moves === void 0) { moves = []; }
            if (number === false) {
                number = Math.floor(Math.random() * 1000000);
            }
            return GameCatalog_js_2.GameCatalog.create(type, number, moves);
        };
        SolitairePlayer.prototype.createGameFromString = function (str) {
            var parts = str.split(':');
            var parts2 = parts[0].split('_');
            var type = parts2[0];
            var number = false;
            if (parts2.length > 1) {
                number = parseInt(parts2[1]);
            }
            var moves = [];
            if (parts.length > 1) {
                var moveParts = parts[1].split(',');
                for (var i = 0; i < moveParts.length; i++) {
                    moves[i] = SolitaireMove_js_2.SolitaireMove.fromString(moveParts[i]);
                }
            }
            return this.createGame(type, number, moves);
        };
        SolitairePlayer.prototype.gameKey = function (game) {
            return game.type + '_' + game.number;
        };
        SolitairePlayer.prototype.userMoves = function () {
            var count = 0;
            for (var i = 0; i < this.cardGame.moves.length; i++) {
                if (!this.cardGame.moves[i].auto)
                    count++;
            }
            return count;
        };
        SolitairePlayer.prototype.newSession = function (daily) {
            if (daily === void 0) { daily = ''; }
            Store_js_1.Store.data.session = {
                key: this.gameKey(this.cardGame), player: Store_js_1.Store.data.player, elapsed: 0,
                started: false, finished: false, demo: false, daily: daily, moves: 0,
            };
            Store_js_1.Store.save();
        };
        SolitairePlayer.prototype.resumeOrStartSession = function () {
            var s = Store_js_1.Store.data.session;
            if (s && s.key == this.gameKey(this.cardGame) && s.player == Store_js_1.Store.data.player) {
                this.updateSession();
                return;
            }
            this.abandonSession();
            this.newSession();
        };
        // A game that was started and is left before it is won ends the row of games won.
        SolitairePlayer.prototype.abandonSession = function () {
            var s = Store_js_1.Store.data.session;
            if (!s || !s.started || s.finished)
                return;
            s.finished = true;
            Store_js_1.Store.lose(s.player, s.key.split('_')[0]);
            if (s.daily)
                Store_js_1.Store.setDailyResult(s.player, s.daily, 'played');
        };
        // Like cards4win, a game counts as played when its first move is made.
        SolitairePlayer.prototype.updateSession = function () {
            var s = Store_js_1.Store.data.session;
            if (!s)
                return;
            s.moves = this.userMoves();
            if (s.moves > 0 && !s.started && !s.demo) {
                s.started = true;
                Store_js_1.Store.start(s.player, this.cardGame.type);
                if (s.daily)
                    Store_js_1.Store.setDailyResult(s.player, s.daily, 'played');
            }
        };
        // Start another deal (not used for undo and redo, which keep the session).
        // A restart keeps a game that was started counted: it stays the same game in the statistics.
        SolitairePlayer.prototype.setGame = function (game, daily, restart) {
            if (daily === void 0) { daily = ''; }
            if (restart === void 0) { restart = false; }
            this.cancelAuto();
            this.stopDemo('');
            this.picking = false;
            var old = Store_js_1.Store.data.session;
            var counted = restart && old && old.started && !old.finished;
            if (!counted)
                this.abandonSession();
            this.cardGame = game;
            this.redoStack = [];
            this.hints = [];
            this.paused = false;
            this.celebrating = false;
            this.newSession(daily);
            if (counted)
                Store_js_1.Store.data.session.started = true;
            this.runAuto(false, true);
            this.updateSession();
            this.dealing = true;
            this.markSeen();
            this.redraw();
        };
        SolitairePlayer.prototype.newGame = function (type, daily) {
            if (type === void 0) { type = ''; }
            if (daily === void 0) { daily = ''; }
            this.setGame(this.createGame(type || this.cardGame.type), daily);
        };
        SolitairePlayer.prototype.hashChange = function (game, hash) {
            if (this.updating)
                return;
            this.cancelAuto();
            var hash = window.location.hash.substring(1);
            var next;
            try {
                next = this.createGameFromString(hash || game);
            }
            catch (e) {
                return;
            }
            if (this.gameKey(next) == this.gameKey(this.cardGame)) {
                this.cardGame = next;
                this.markSeen();
                this.updateSession();
                this.redraw();
            }
            else {
                this.setGame(next);
            }
        };
        // ---------- moves ----------
        SolitairePlayer.prototype.userMove = function (move, fromDemo) {
            if (fromDemo === void 0) { fromDemo = false; }
            if (this.paused || this.celebrating)
                return false;
            this.flushAuto();
            if (!fromDemo)
                this.stopDemo('');
            this.picking = false;
            var stacks = this.cardGame.getStacks();
            var target = move.action == 'move' ? stacks[move.target] : null;
            var foundation = target ? target.foundation : false;
            // a card that the player takes back from a foundation must not go straight back up
            var fromFoundation = move.action == 'move' && stacks[move.source].foundation;
            if (!this.cardGame.move(move)) {
                var why = move.action == 'click' ? this.cardGame.refused(move.stack) : '';
                if (why)
                    this.note(why);
                if (move.action == 'move' || why)
                    Sound_js_1.Sound.invalid();
                return false;
            }
            if (foundation)
                Sound_js_1.Sound.foundation();
            else {
                if (move.action == 'click') {
                    if (stacks[move.stack].type == 'deck')
                        Sound_js_1.Sound.deal();
                    else
                        Sound_js_1.Sound.flip();
                }
                else {
                    Sound_js_1.Sound.move();
                }
            }
            this.redoStack = [];
            this.runAuto(fromFoundation);
            this.updateSession();
            this.redraw();
            return true;
        };
        // Turn face down cards and put cards on the foundations, as the options say. Like in cards4win
        // the cards that open go with the move, and the moves that the game makes by itself follow one
        // after the other (at once without card animations, or with now).
        SolitairePlayer.prototype.runAuto = function (noAutoplay, now) {
            if (noAutoplay === void 0) { noAutoplay = false; }
            if (now === void 0) { now = false; }
            this.cancelAuto();
            this.autoNoPlay = noAutoplay;
            if (now || !Store_js_1.Store.data.options.effects) {
                this.autoAll();
                return;
            }
            while (Store_js_1.Store.data.options.autoflip && MoveFinder_js_1.MoveFinder.flipMoves(this.cardGame).length && this.stepAuto(this.nextAuto())) { }
            this.scheduleAuto();
        };
        // the next move that the game makes by itself
        SolitairePlayer.prototype.nextAuto = function () {
            var o = Store_js_1.Store.data.options;
            var game = this.cardGame;
            if (this.autoFinish.length)
                return this.autoFinish.shift();
            if (o.autoflip) {
                var flips = MoveFinder_js_1.MoveFinder.flipMoves(game);
                if (flips.length) {
                    flips[0].auto = true;
                    return flips[0];
                }
            }
            var move = o.autoplay != 'off' && !this.autoNoPlay ? MoveFinder_js_1.MoveFinder.autoMove(game, o.autoplay) : null;
            if (move)
                return move;
            // when everything is open, finish the game if that wins it
            if (o.autoplay == 'safe' && !game.won && this.allOpen()) {
                var copy = MoveFinder_js_1.MoveFinder.copy(game);
                MoveFinder_js_1.MoveFinder.finishAuto(copy, 'all');
                if (copy.won) {
                    this.autoFinish = copy.moves.slice(game.moves.length);
                    return this.autoFinish.shift() || null;
                }
            }
            return null;
        };
        SolitairePlayer.prototype.stepAuto = function (move) {
            if (!move || !this.cardGame.move(move)) {
                this.autoFinish = [];
                return false;
            }
            return true;
        };
        // the moves that the game makes by itself, at once; it tells whether there were any
        SolitairePlayer.prototype.autoAll = function () {
            var played = false;
            var up = false;
            for (var guard = 0; guard < 500; guard++) {
                var move = this.nextAuto();
                if (!this.stepAuto(move))
                    break;
                played = true;
                if (move.action == 'move')
                    up = true;
            }
            if (up)
                Sound_js_1.Sound.foundation();
            return played;
        };
        // the next move that the game makes by itself, when the cards of the last one are on their way
        SolitairePlayer.prototype.scheduleAuto = function () {
            var _this = this;
            var move = this.nextAuto();
            if (!move)
                return;
            this.autoMove = move;
            this.autoTimer = setTimeout(function () {
                _this.autoTimer = null;
                _this.autoMove = null;
                if (!_this.stepAuto(move)) {
                    _this.redraw(); // the cards can be dragged again
                    return;
                }
                if (move.action == 'move')
                    Sound_js_1.Sound.foundation();
                _this.scheduleAuto();
                _this.updateSession();
                _this.redraw();
            }, 110);
        };
        SolitairePlayer.prototype.cancelAuto = function () {
            if (this.autoTimer)
                clearTimeout(this.autoTimer);
            this.autoTimer = null;
            this.autoMove = null;
            this.autoFinish = [];
        };
        // make the moves that are still to come at once
        SolitairePlayer.prototype.flushAuto = function () {
            if (!this.autoTimer)
                return;
            var move = this.autoMove;
            clearTimeout(this.autoTimer);
            this.autoTimer = null;
            this.autoMove = null;
            if (!this.stepAuto(move))
                return;
            if (move.action == 'move')
                Sound_js_1.Sound.foundation();
            this.autoAll();
            this.updateSession();
            this.redraw();
        };
        SolitairePlayer.prototype.allOpen = function () {
            var stacks = this.cardGame.getStacks();
            for (var i = 0; i < stacks.length; i++) {
                for (var j = 0; j < stacks[i].cards.length; j++) {
                    if (!stacks[i].cards[j].open)
                        return false;
                }
            }
            return true;
        };
        SolitairePlayer.prototype.undoMove = function () {
            if (this.paused || this.celebrating)
                return false;
            this.cancelAuto();
            this.stopDemo('');
            var moves = this.cardGame.moves.slice();
            var removed = [];
            while (moves.length && moves[moves.length - 1].auto)
                removed.unshift(moves.pop());
            if (!moves.length)
                return false;
            removed.unshift(moves.pop());
            this.redoStack.push(removed);
            this.replaceGame(this.createGame(this.cardGame.type, this.cardGame.number, moves));
            this.updateSession();
            Sound_js_1.Sound.move();
            this.redraw();
            return false;
        };
        SolitairePlayer.prototype.redoMove = function () {
            this.flushAuto();
            if (this.paused || this.celebrating || !this.redoStack.length)
                return false;
            this.stopDemo('');
            var group = this.redoStack.pop();
            this.replaceGame(this.createGame(this.cardGame.type, this.cardGame.number, this.cardGame.moves.concat(group)));
            this.updateSession();
            Sound_js_1.Sound.move();
            this.redraw();
            return false;
        };
        // Undo and redo replay the deal, which makes new cards: they keep the ids of the cards they
        // replace, so the cards slide back (or forward) to their place.
        SolitairePlayer.prototype.replaceGame = function (next) {
            var ids = {};
            var stacks = this.cardGame.getStacks();
            for (var i = 0; i < stacks.length; i++) {
                for (var j = 0; j < stacks[i].cards.length; j++) {
                    var c = stacks[i].cards[j];
                    if (c._id)
                        ids[c.serial] = c._id;
                }
            }
            stacks = next.getStacks();
            for (var i = 0; i < stacks.length; i++) {
                for (var j = 0; j < stacks[i].cards.length; j++) {
                    var card = stacks[i].cards[j];
                    if (ids[card.serial])
                        card._id = ids[card.serial];
                }
            }
            this.cardGame = next;
            this.markSeen();
        };
        SolitairePlayer.prototype.deckIndex = function () {
            var stacks = this.cardGame.getStacks();
            for (var i = 0; i < stacks.length; i++) {
                if (stacks[i].type == 'deck')
                    return i;
            }
            return -1;
        };
        // ---------- hints and demo ----------
        SolitairePlayer.prototype.showHint = function () {
            if (this.paused || this.celebrating)
                return false;
            this.flushAuto();
            var key = MoveFinder_js_1.MoveFinder.stateKey(this.cardGame);
            if (key != this.hintKey) {
                this.hints = MoveFinder_js_1.MoveFinder.hints(this.cardGame);
                this.hintKey = key;
                this.hintIndex = 0;
            }
            if (!this.hints.length) {
                this.noMoreMoves();
                return false;
            }
            var hint = this.hints[this.hintIndex % this.hints.length];
            this.hintIndex++;
            Sound_js_1.Sound.hint();
            this.highlight(hint.move);
            return false;
        };
        SolitairePlayer.prototype.noMoreMoves = function () {
            var _this = this;
            if (!this.cardGame.moves.length) {
                new AlertDialog_js_1.AlertDialog(this, (0, I18n_js_6.t)('There is nothing to play in this position.'), function () { }, (0, I18n_js_6.t)('No moves found'));
                return;
            }
            new ConfirmDialog_js_1.ConfirmDialog(this, (0, I18n_js_6.t)('There are no more moves. Do you want to undo the last move?'), function (confirmed) {
                if (confirmed)
                    _this.undoMove();
            }, (0, I18n_js_6.t)('No more moves'), (0, I18n_js_6.t)('Undo'));
        };
        SolitairePlayer.prototype.highlight = function (move) {
            this.clearHighlight();
            var root = $('#' + this.id);
            var stacks = this.cardGame.getStacks();
            if (move.action == 'move') {
                var first = stacks[move.source].cards.length - move.amount;
                var card = root.find('.stack[data-num="' + move.source + '"]').find('.card[data-num="' + first + '"]').first();
                card.addClass('hint');
                this.targetElement(move.target).addClass('hint-target');
                this.ghostMove(card, move.target);
            }
            else {
                this.targetElement(move.stack).addClass('hint-target');
            }
            var _this = this;
            this.hintTimer = setTimeout(function () { _this.clearHighlight(); }, 1600);
        };
        // A see-through copy of the cards of a hint flies from where they lie to where they can go.
        SolitairePlayer.prototype.ghostMove = function (card, target) {
            var board = $('#' + this.id).find('.c4w-board')[0];
            var img = card.children('img')[0];
            if (!board || !img)
                return;
            var area = board.getBoundingClientRect();
            var from = img.getBoundingClientRect();
            // where the cards land: on the top card of the target, as far down as the stack fans out, or in the empty place
            var stack = this.cardGame.getStacks()[target];
            var el = $('#' + this.id).find('.stack[data-num="' + target + '"]');
            var to;
            if (stack.cards.length) {
                var top = el.find('.card.top > img')[0].getBoundingClientRect();
                var last = stack.cards[stack.cards.length - 1];
                var ox = last.open ? stack.openx : stack.closedx;
                var oy = last.open ? stack.openy : stack.closedy;
                to = { left: top.left + Math.max(0, ox) * this.zoom, top: top.top + Math.max(0, oy) * this.zoom };
            }
            else {
                var slot = el.children('.c4w-slot')[0] || el[0];
                var r = slot.getBoundingClientRect();
                to = { left: r.left, top: r.top };
            }
            var ghost = card[0].cloneNode(true);
            $(ghost).find('*').addBack().removeClass('hint hint-target flip-in drag').removeAttr('data-num data-id');
            ghost.className = 'hint-ghost';
            ghost.style.left = (from.left - area.left) + 'px';
            ghost.style.top = (from.top - area.top) + 'px';
            board.appendChild(ghost);
            ghost.getBoundingClientRect(); // start the flight from here
            ghost.style.transform = 'translate(' + (to.left - from.left) + 'px,' + (to.top - from.top) + 'px)';
            setTimeout(function () { ghost.style.opacity = '0'; }, 900);
            setTimeout(function () { if (ghost.parentNode)
                ghost.parentNode.removeChild(ghost); }, 1200);
        };
        SolitairePlayer.prototype.targetElement = function (stack) {
            var el = $('#' + this.id).find('.stack[data-num="' + stack + '"]');
            var top = el.find('.card.top');
            return top.length ? top.first() : el;
        };
        SolitairePlayer.prototype.clearHighlight = function () {
            if (this.hintTimer)
                clearTimeout(this.hintTimer);
            this.hintTimer = null;
            $('#' + this.id).find('.hint').removeClass('hint');
            $('#' + this.id).find('.hint-target').removeClass('hint-target');
            $('#' + this.id).find('.hint-ghost').remove();
        };
        SolitairePlayer.prototype.startDemo = function () {
            var _this = this;
            if (this.demoTimer || this.cardGame.won)
                return;
            if (Store_js_1.Store.data.session)
                Store_js_1.Store.data.session.demo = true;
            this.demoSeen = {};
            this.demoSeen[MoveFinder_js_1.MoveFinder.stateKey(this.cardGame)] = true;
            this.demoTimer = setInterval(function () {
                _this.flushAuto();
                if (_this.cardGame.won) {
                    _this.stopDemo('');
                    return;
                }
                var move = MoveFinder_js_1.MoveFinder.demoMove(_this.cardGame, _this.demoSeen, Store_js_1.Store.data.options.autoplay);
                if (!move) {
                    _this.stopDemo((0, I18n_js_6.t)('The demo found no more moves.'));
                    return;
                }
                _this.userMove(move, true);
                _this.demoSeen[MoveFinder_js_1.MoveFinder.stateKey(_this.cardGame)] = true;
            }, 700);
            this.redraw();
        };
        SolitairePlayer.prototype.stopDemo = function (message) {
            if (!this.demoTimer)
                return;
            clearInterval(this.demoTimer);
            this.demoTimer = null;
            this.redraw();
            if (message)
                new AlertDialog_js_1.AlertDialog(this, message, function () { }, (0, I18n_js_6.t)('Demo'));
        };
        // ---------- timer and keys ----------
        SolitairePlayer.prototype.tick = function () {
            var s = Store_js_1.Store.data.session;
            if (!s || !s.started || s.finished || this.paused || this.cardGame.won)
                return;
            if (document.hidden)
                return;
            s.elapsed++;
            if (++this.saveCounter % 5 == 0)
                Store_js_1.Store.save();
            $('#' + this.id + ' .status').html(this.statusText());
        };
        SolitairePlayer.prototype.formatTime = function (seconds) {
            if (seconds === null)
                return '-';
            var m = Math.floor(seconds / 60);
            var s = seconds % 60;
            return m + ':' + (s < 10 ? '0' : '') + s;
        };
        SolitairePlayer.prototype.statusText = function () {
            var s = Store_js_1.Store.data.session;
            if (window.innerWidth < 600) {
                return (0, I18n_js_6.t)('{0} moves', this.userMoves()) + '  \u00b7  ' + this.formatTime(s ? s.elapsed : 0);
            }
            return (0, I18n_js_6.t)('Moves: {0}', this.userMoves()) + '    ' + (0, I18n_js_6.t)('Time: {0}', this.formatTime(s ? s.elapsed : 0));
        };
        SolitairePlayer.prototype.keyDown = function (e) {
            if ($(e.target).is('input, textarea'))
                return true;
            if ($('#' + this.id + ' div.dialog').length)
                return true;
            var key = (e.key || '').toLowerCase();
            if (key == 'escape' && $('#' + this.id + ' .c4w-bar.burger-open').length) {
                $('#' + this.id + ' .c4w-bar').removeClass('burger-open');
                return false;
            }
            var ctrl = e.ctrlKey || e.metaKey;
            if (ctrl && key == 'z' && !e.shiftKey) {
                this.undoMove();
                return false;
            }
            if (ctrl && (key == 'y' || (key == 'z' && e.shiftKey))) {
                this.redoMove();
                return false;
            }
            if (ctrl || e.altKey)
                return true;
            switch (key) {
                case 'h':
                    this.showHint();
                    return false;
                case 'p':
                    this.togglePause();
                    return false;
                case 'n':
                case 'f2':
                    this.newGame();
                    return false;
                case 'r':
                    this.restartGame();
                    return false;
                case 'd':
                case ' ':
                    var deck = this.deckIndex();
                    if (deck >= 0)
                        this.userMove(new SolitaireMove_js_2.SolitaireMove('click', deck));
                    return false;
                case 'f3':
                    this.showGames();
                    return false;
                case 'f4':
                    this.showStatistics();
                    return false;
                case 'f7':
                    Store_js_1.Store.data.options.autoplay = Store_js_1.Store.data.options.autoplay == 'off' ? 'safe' : 'off';
                    Store_js_1.Store.save();
                    this.note(Store_js_1.Store.data.options.autoplay == 'off' ? (0, I18n_js_6.t)('Automatic moves are off.') : (0, I18n_js_6.t)('Automatic moves are on.'));
                    return false;
                case 'm':
                    this.showMenu();
                    return false;
                case 'f1':
                    this.runCommand('keys');
                    return false;
            }
            return true;
        };
        SolitairePlayer.prototype.togglePause = function () {
            var _this = this;
            if (this.celebrating)
                return;
            this.flushAuto();
            this.stopDemo('');
            this.paused = true;
            this.redraw();
            new PanelDialog_js_1.PanelDialog(this, (0, I18n_js_6.t)('Paused'), (0, I18n_js_6.t)('The clock is stopped. The cards are hidden until you continue.') + PanelDialog_js_1.PanelDialog.actions(PanelDialog_js_1.PanelDialog.primary((0, I18n_js_6.t)('Continue'), 'close')), {}, function () {
                _this.paused = false;
                _this.redraw();
            });
        };
        // ---------- drawing ----------
        SolitairePlayer.prototype.drawStacks = function () {
            var html = '';
            var stacks = this.cardGame.getStacks();
            for (var i = 0; i < stacks.length; i++) {
                html += this.drawStack(stacks[i], i);
            }
            return html;
        };
        // the menus of the cards4win style: [label, command, key] or null for a line
        SolitairePlayer.prototype.menuItems = function () {
            var _a;
            var o = Store_js_1.Store.data.options;
            // the fourth field marks an item that can be ticked: 'on' or 'off'
            var check = function (on) { return on ? 'on' : 'off'; };
            var options = [
                [(0, I18n_js_6.t)('Turn Cards Automatically'), 'autoflip', '', check(o.autoflip)],
                [(0, I18n_js_6.t)('Card Animations'), 'effects', '', check(o.effects)],
                [(0, I18n_js_6.t)('Winning Animation'), 'animation', '', check(o.animation > 0)],
                [(0, I18n_js_6.t)('Sounds'), 'sound', '', check(o.sound)],
                [(0, I18n_js_6.t)('Show Status Bar'), 'counters', '', check(o.counters)],
                [(0, I18n_js_6.t)('Ask Before Restart and Exit'), 'confirm', '', check(o.confirm)],
                null,
                [(0, I18n_js_6.t)('No Automatic Moves'), 'autoplay-off', '', check(o.autoplay == 'off')],
                [(0, I18n_js_6.t)('Automatic Moves When Safe'), 'autoplay-safe', 'F7', check(o.autoplay == 'safe')],
                [(0, I18n_js_6.t)('Always Automatic Moves'), 'autoplay-all', '', check(o.autoplay == 'all')],
                null,
                [(0, I18n_js_6.t)('Blue Card Back'), 'back-blue', '', check(o.back != 'red')],
                [(0, I18n_js_6.t)('Red Card Back'), 'back-red', '', check(o.back == 'red')],
                null,
                [(0, I18n_js_6.t)('Language...'), 'language', ''],
            ];
            if (document.documentElement.requestFullscreen)
                options.unshift([(0, I18n_js_6.t)('Full Screen'), 'fullscreen', '', check(this.isFullScreen())], null);
            options.push(null);
            // four players, each with their own statistics
            for (var i = 0; i < Store_js_1.Store.data.players.length; i++) {
                var p = Store_js_1.Store.data.players[i];
                options.push([Store_js_1.Store.playerName(p.id), 'player-' + p.id, '', check(p.id == Store_js_1.Store.data.player)]);
            }
            return _a = {},
                _a[(0, I18n_js_6.t)('Game')] = [
                    [(0, I18n_js_6.t)('New Game'), 'new', 'F2'],
                    [(0, I18n_js_6.t)('Restart Game'), 'restart', 'R'],
                    [(0, I18n_js_6.t)('Select Game...'), 'games', 'F3'],
                    [(0, I18n_js_6.t)('Game Number...'), 'number', ''],
                    [(0, I18n_js_6.t)('Game of the Day...'), 'daily', ''],
                    null,
                    [(0, I18n_js_6.t)('Undo'), 'undo', (0, I18n_js_6.t)('Ctrl') + '+Z'],
                    [(0, I18n_js_6.t)('Redo'), 'redo', (0, I18n_js_6.t)('Ctrl') + '+Y'],
                    [(0, I18n_js_6.t)('Hint'), 'hint', 'H'],
                    [(0, I18n_js_6.t)('Demo'), 'demo', ''],
                    [(0, I18n_js_6.t)('Pause'), 'pause', 'P'],
                    null,
                    [(0, I18n_js_6.t)('Statistics...'), 'stats', 'F4'],
                    null,
                    [(0, I18n_js_6.t)('Exit'), 'exit', ''],
                ],
                _a[(0, I18n_js_6.t)('Options')] = options,
                _a[(0, I18n_js_6.t)('Help')] = [
                    [(0, I18n_js_6.t)('Rules...'), 'rules', ''],
                    [(0, I18n_js_6.t)('Keys...'), 'keys', 'F1'],
                    [(0, I18n_js_6.t)('About...'), 'about', ''],
                ],
                _a;
        };
        SolitairePlayer.prototype.drawShell = function () {
            var html = '<div class="c4w-root">';
            html += '<div class="c4w-bar">';
            // in landscape on a phone the menu bar is a floating button that opens the menus full screen, side by side
            html += '<a href="#" class="c4w-burger" draggable="false" aria-label="' + (0, I18n_js_6.t)('Menu') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></a>';
            html += '<div class="c4w-menus">';
            html += '<a href="#" class="c4w-close" draggable="false" aria-label="' + (0, I18n_js_6.t)('Close menu') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a>';
            var menus = this.menuItems();
            for (var title in menus) {
                html += '<div class="c4w-menu"><a href="#" draggable="false">' + title + '</a><div class="c4w-drop">';
                var items = menus[title];
                for (var i = 0; i < items.length; i++) {
                    var item = items[i];
                    if (!item)
                        html += '<hr>';
                    // every item keeps room for a tick, so the labels line up
                    else
                        html += '<a href="#" draggable="false" data-cmd="' + item[1] + '"><i class="tick">' + (item[3] == 'on' ? '&#10003;' : '') + '</i><b class="lbl">' + item[0] + '</b>' + (item[2] ? '<span class="key">' + item[2] + '</span>' : '') + '</a>';
                }
                html += '</div></div>';
            }
            html += '</div></div>';
            html += '<div class="c4w-board"></div>';
            html += '<div class="c4w-status">';
            var title = (0, I18n_js_6.t)(GameCatalog_js_2.GameCatalog.info(this.cardGame.type).title);
            var left = window.innerWidth < 600 ? title + ' #' + this.cardGame.number : title + '&nbsp;&nbsp; ' + (0, I18n_js_6.t)('Game {0}', this.cardGame.number);
            if (this.demoTimer)
                left = (0, I18n_js_6.t)('Demo') + '&nbsp;&nbsp; ' + left;
            html += '<span class="c4w-left">' + left + '</span>';
            html += '<span class="c4w-note">' + this.escape(this.noteText) + '</span>';
            html += '<span class="status">' + this.statusText() + '</span>';
            html += '</div></div>';
            return html;
        };
        // a remark in the status bar
        SolitairePlayer.prototype.note = function (text) {
            var _this = this;
            this.noteText = text;
            $('#' + this.id + ' .c4w-note').text(text);
            if (this.noteTimer)
                clearTimeout(this.noteTimer);
            this.noteTimer = setTimeout(function () {
                _this.noteText = '';
                $('#' + _this.id + ' .c4w-note').text('');
            }, 4000);
        };
        SolitairePlayer.prototype.runCommand = function (cmd) {
            var _this = this;
            this.flushAuto();
            var o = Store_js_1.Store.data.options;
            var toggled = function (text) {
                Store_js_1.Store.save();
                Sound_js_1.Sound.enabled = o.sound;
                _this.runAuto();
                _this.updateSession();
                _this.redraw();
                if (text)
                    _this.note(text);
            };
            switch (cmd) {
                case 'new':
                    this.newGame();
                    break;
                case 'restart':
                    this.restartGame();
                    break;
                case 'games':
                    this.showGames();
                    break;
                case 'number':
                    this.chooseGameNumber();
                    break;
                case 'daily':
                    this.showDaily(0);
                    break;
                case 'undo':
                    this.undoMove();
                    break;
                case 'redo':
                    this.redoMove();
                    break;
                case 'hint':
                    this.showHint();
                    break;
                case 'demo':
                    this.startDemo();
                    break;
                case 'pause':
                    this.togglePause();
                    break;
                case 'stats':
                    this.showStatistics();
                    break;
                case 'fullscreen':
                    this.toggleFullScreen();
                    break;
                case 'exit':
                    this.endGame();
                    break;
                case 'autoplay':
                    o.autoplay = o.autoplay == 'off' ? 'safe' : 'off';
                    toggled(o.autoplay == 'off' ? (0, I18n_js_6.t)('Automatic moves are off.') : (0, I18n_js_6.t)('Automatic moves are on.'));
                    break;
                case 'autoplay-off':
                    o.autoplay = 'off';
                    toggled((0, I18n_js_6.t)('Automatic moves are off.'));
                    break;
                case 'autoplay-safe':
                    o.autoplay = 'safe';
                    toggled((0, I18n_js_6.t)('Cards go to the foundations when it is safe.'));
                    break;
                case 'autoplay-all':
                    o.autoplay = 'all';
                    toggled((0, I18n_js_6.t)('Cards always go to the foundations.'));
                    break;
                case 'animation':
                    o.animation = o.animation > 0 ? 0 : 8;
                    toggled(o.animation ? (0, I18n_js_6.t)('The winning animation is on.') : (0, I18n_js_6.t)('The winning animation is off.'));
                    break;
                case 'counters':
                    o.counters = !o.counters;
                    toggled('');
                    break;
                case 'confirm':
                    o.confirm = !o.confirm;
                    toggled(o.confirm ? (0, I18n_js_6.t)('Restart and exit ask first.') : (0, I18n_js_6.t)('Restart and exit no longer ask.'));
                    break;
                case 'autoflip':
                    o.autoflip = !o.autoflip;
                    toggled(o.autoflip ? (0, I18n_js_6.t)('Turning cards automatically is on.') : (0, I18n_js_6.t)('Turning cards automatically is off.'));
                    break;
                case 'effects':
                    o.effects = !o.effects;
                    toggled(o.effects ? (0, I18n_js_6.t)('Animations are on.') : (0, I18n_js_6.t)('Animations are off.'));
                    break;
                case 'sound':
                    o.sound = !o.sound;
                    toggled(o.sound ? (0, I18n_js_6.t)('Sounds are on.') : (0, I18n_js_6.t)('Sounds are off.'));
                    break;
                case 'back-blue':
                    o.back = 'blue';
                    toggled('');
                    break;
                case 'back-red':
                    o.back = 'red';
                    toggled('');
                    break;
                case 'keys':
                    var keys = [['F2, N', (0, I18n_js_6.t)('New game')], ['R', (0, I18n_js_6.t)('Restart game')], ['F3', (0, I18n_js_6.t)('Select game')], ['F4', (0, I18n_js_6.t)('Statistics')],
                        [(0, I18n_js_6.t)('Ctrl') + '+Z / ' + (0, I18n_js_6.t)('Ctrl') + '+Y', (0, I18n_js_6.t)('Undo / redo')], ['H', (0, I18n_js_6.t)('Hint (again for the next)')], ['D, ' + (0, I18n_js_6.t)('Space'), (0, I18n_js_6.t)('Deal from the stock')],
                        ['P', (0, I18n_js_6.t)('Pause')], ['F7', (0, I18n_js_6.t)('Automatic moves on or off')], ['M', (0, I18n_js_6.t)('Menu')]];
                    var rows = '';
                    for (var k = 0; k < keys.length; k++)
                        rows += '<tr><td>' + keys[k][0] + '</td><td>' + keys[k][1] + '</td></tr>';
                    new PanelDialog_js_1.PanelDialog(this, (0, I18n_js_6.t)('Keys'), '<table class="dlg-table">' + rows + '</table><div class="dlg-small" style="margin-top:8px;">' +
                        (0, I18n_js_6.t)('Double click (or tap on a touch screen) to put a card away.') + '</div>' +
                        PanelDialog_js_1.PanelDialog.actions(PanelDialog_js_1.PanelDialog.primary((0, I18n_js_6.t)('Close'), 'close')), {});
                    break;
                case 'language':
                    this.showLanguages();
                    break;
                case 'rules':
                    this.showRules();
                    break;
                case 'about':
                    this.showAbout();
                    break;
                default:
                    if (cmd.indexOf('player-') == 0) {
                        var id = cmd.slice(7);
                        if (id != Store_js_1.Store.data.player) {
                            this.switchPlayer(id);
                            this.note((0, I18n_js_6.t)('{0} plays now.', Store_js_1.Store.playerName(id)));
                        }
                    }
                    break;
            }
        };
        SolitairePlayer.prototype.drawStack = function (stack, num) {
            var classes = ['stack'];
            var html = '';
            if (stack.cards.length == 0)
                classes.push('empty');
            if (stack.type == 'deck')
                classes.push('deck');
            var pos = this.getPosition(stack.x, stack.y);
            if (this.paused) {
                html += this.addGraphic(pos, 'stack', classes, num);
                html += '</div>';
                return html;
            }
            var slot = 'stack';
            if (stack.type == 'ace' || stack.type == 'spider-ace')
                slot = 'object-stack';
            if (stack.type == 'deck' && !stack.cards.length) {
                // an arrow when the stock can be dealt again, like cards4win
                slot = MoveFinder_js_1.MoveFinder.deckMove(this.cardGame) ? 'deck-slot' : 'done-slot';
            }
            html += this.addGraphic(pos, slot, classes, num);
            var dx = 0, dy = 0;
            for (var i = 0; i < stack.cards.length; i++) {
                var card = stack.cards[i];
                var drag = i + stack.maxdrag >= stack.cards.length;
                var top = i == stack.cards.length - 1;
                html += this.drawCard(dx, dy, card, drag, top, i);
                if (card.open) {
                    dx = stack.openx;
                    dy = stack.openy;
                }
                else if (stack.bundle && (i + 1) % stack.bundle == 0) {
                    // the next pile: to the right, back down to where the first pile starts
                    dx = stack.bundlex;
                    dy = -(stack.bundle - 1) * stack.closedy;
                }
                else {
                    dx = stack.closedx;
                    dy = stack.closedy;
                }
            }
            for (var i = 0; i < stack.cards.length; i++) {
                html += '</div>';
            }
            html += '</div>';
            return html;
        };
        SolitairePlayer.prototype.cardId = function (card) {
            var c = card;
            if (!c._id)
                c._id = ++SolitairePlayer.cardIds;
            return c._id;
        };
        // remember which cards are open, so only cards that turn over get the flip animation
        SolitairePlayer.prototype.markSeen = function () {
            var stacks = this.cardGame.getStacks();
            for (var i = 0; i < stacks.length; i++) {
                for (var j = 0; j < stacks[i].cards.length; j++) {
                    stacks[i].cards[j]._seen = stacks[i].cards[j].open;
                }
            }
        };
        SolitairePlayer.prototype.drawCard = function (x, y, card, drag, top, num) {
            var classes = ['card'];
            var html = '';
            var c = card;
            if (top)
                classes.push('top');
            var id = this.cardId(card);
            if (card.open) {
                if (drag)
                    classes.push('drag');
                classes.push('open');
                if (!c._seen && !this.dealing)
                    classes.push('flip-in');
                c._seen = true;
                html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num, id);
            }
            else {
                c._seen = false;
                classes.push('closed');
                html += this.addGraphic(this.getCardPosition(x, y), 'closed', classes, num, id);
            }
            return html;
        };
        SolitairePlayer.prototype.getPosition = function (x, y) {
            var round = function (val, precision) {
                var p = Math.pow(10, precision);
                return Math.round(p * val) / p;
            };
            var mx = (this.width < 600 ? 14 : 24) * this.zoom; // horizontal stack spacing (less on a phone)
            var my = 40 * this.zoom; // vertical stack spacing
            var w = 150 * this.zoom; // card width
            var h = 210 * this.zoom; // card height
            var ox = this.offsetx; // x offset
            var oy = 16 * this.zoom; // y offset
            var x = ox + round(mx / 2 + x * (w + mx), 2);
            var y = oy + round(my / 2 + y * (h + my), 2);
            var r = x + w + mx / 2;
            var b = y + h + my / 2;
            this.measured.x = x;
            this.measured.y = y;
            if (r > this.measured.w)
                this.measured.w = r;
            if (b > this.measured.h)
                this.measured.h = b;
            return new Rectangle_js_1.Rectangle(x, y, w, h);
        };
        SolitairePlayer.prototype.getCardPosition = function (x, y) {
            var mx = 20 * this.zoom; // horizontal card margin
            var my = 20 * this.zoom; // vertical card margin
            var w = 150 * this.zoom; // card width
            var h = 210 * this.zoom; // card height
            var x = x * this.zoom;
            var y = y * this.zoom;
            this.measured.x += x;
            this.measured.y += y;
            var r = this.measured.x + w + mx;
            var b = this.measured.y + h + my;
            if (r > this.measured.w)
                this.measured.w = r;
            if (b > this.measured.h)
                this.measured.h = b;
            return new Rectangle_js_1.Rectangle(x, y, w, h);
        };
        SolitairePlayer.prototype.addGraphic = function (pos, name, classes, num, id) {
            if (id === void 0) { id = 0; }
            var html = '';
            html += '<div style="left:' + pos.x + 'px;top:' + pos.y + 'px;';
            html += 'position:absolute;" data-num="' + num + '" ';
            if (id)
                html += 'data-id="' + id + '" ';
            html += 'class="' + classes.join(' ') + '">';
            if (name == 'stack' || name == 'object-stack' || name == 'deck-slot' || name == 'done-slot') {
                var kind = name == 'object-stack' ? ' ace' : '';
                var glyph = name == 'deck-slot' ? '&#8635;' : '';
                // a cross, like cards4win: there is nothing more to deal
                if (name == 'done-slot')
                    glyph = '<svg class="c4w-cross" viewBox="0 0 150 210" aria-hidden="true"><path d="M47.7 77.7L102.3 132.3M102.3 77.7L47.7 132.3"/></svg>';
                html += '<div class="c4w-slot' + kind + '" style="width:' + pos.w + 'px;height:' + pos.h + 'px;font-size:' + (pos.w * 0.45) + 'px;">' + glyph + '</div>';
            }
            else {
                var file = name == 'closed' ? 'back-' + (Store_js_1.Store.data.options.back == 'red' ? 'red' : 'blue') : name;
                if (this.measuring)
                    return html;
                this.cardSize = { w: pos.w, h: pos.h };
                html += '<img src="' + this.images.url(file, pos.w, pos.h) + '" data-card="' + file + '" alt="" draggable="false" decoding="sync" ';
                html += 'width="' + pos.w + '" height="' + pos.h + '">';
            }
            return html;
        };
        SolitairePlayer.prototype.bestDropTarget = function (card, source) {
            var left = $(card).offset().left;
            var top = $(card).offset().top;
            var cards = $('.stack.empty,.card.open.top');
            var bestTarget = -1;
            var bestDistance = -1;
            for (var i = 0; i < cards.length; i++) {
                var c = $(cards[i]);
                var target = parseInt(c.parents('.stack').addBack('.stack').attr('data-num'));
                if (target == source)
                    continue;
                if (left < c.offset().left - c.width())
                    continue;
                if (left > c.offset().left + c.width())
                    continue;
                if (top < c.offset().top - c.height())
                    continue;
                if (top > c.offset().top + c.height())
                    continue;
                var dx = c.offset().left - $(card).offset().left;
                var dy = c.offset().top - $(card).offset().top;
                var distance = Math.sqrt(dx * dx + dy * dy);
                if (bestDistance < 0 || distance < bestDistance) {
                    bestTarget = target;
                    bestDistance = distance;
                }
            }
            return bestTarget;
        };
        SolitairePlayer.prototype.dropCards = function (e, ui) {
            var amount = ui.draggable.find(".card").length + 1;
            var source = ui.draggable.parents('.stack').attr('data-num');
            var target = $(e.target).parents('.stack').addBack('.stack').attr('data-num');
            var bestTarget = this.bestDropTarget(ui.draggable, source);
            if (target == bestTarget) {
                this.userMove(new SolitaireMove_js_2.SolitaireMove('move', 0, parseInt(source), amount, parseInt(bestTarget)));
            }
        };
        SolitairePlayer.prototype.clickCard = function (e) {
            var stack = parseInt($(e.currentTarget).parents('.stack').addBack('.stack').attr('data-num'));
            this.userMove(new SolitaireMove_js_2.SolitaireMove('click', stack));
            return false;
        };
        SolitairePlayer.prototype.doubleClickCard = function (e) {
            var target = e.currentTarget;
            if (parseInt($(target).attr('data-click') || '') == 1) {
                var stack = parseInt($(target).parents('.stack').addBack('.stack').attr('data-num'));
                this.userMove(new SolitaireMove_js_2.SolitaireMove('doubleClick', stack));
                $(target).attr('data-click', 0);
            }
            else {
                $(target).attr('data-click', 1);
                setTimeout(function () { $(target).attr('data-click', 0); }, 250);
            }
            return false;
        };
        // ---------- dialogs ----------
        SolitairePlayer.prototype.chooseGameNumber = function () {
            var _this = this;
            var title = (0, I18n_js_6.t)(GameCatalog_js_2.GameCatalog.info(this.cardGame.type).title);
            new PromptDialog_js_1.PromptDialog(this, (0, I18n_js_6.t)('Every number deals the same {0} game each time.', this.escape(title)), "" + this.cardGame.number, function (number) {
                if (number.length && !isNaN(parseInt(number))) {
                    _this.setGame(_this.createGame(_this.cardGame.type, Math.abs(parseInt(number))));
                }
            }, (0, I18n_js_6.t)('Game number'));
            return false;
        };
        SolitairePlayer.prototype.restartGame = function () {
            var _this = this;
            var restart = function () {
                var s = Store_js_1.Store.data.session;
                _this.setGame(_this.createGame(_this.cardGame.type, _this.cardGame.number), s ? s.daily : '', true);
            };
            if (!Store_js_1.Store.data.options.confirm) {
                restart();
                return false;
            }
            new ConfirmDialog_js_1.ConfirmDialog(this, (0, I18n_js_6.t)('Deal this game again from the start?'), function (confirmed) {
                if (confirmed)
                    restart();
            }, (0, I18n_js_6.t)('Restart game'), (0, I18n_js_6.t)('Restart'));
            return false;
        };
        SolitairePlayer.prototype.endGame = function () {
            var _this = this;
            if (!Store_js_1.Store.data.options.confirm) {
                document.location = _this.returnUrl;
                return false;
            }
            new ConfirmDialog_js_1.ConfirmDialog(this, (0, I18n_js_6.t)('Do you want to stop playing? A game you started counts as lost.'), function (confirmed) {
                if (!confirmed)
                    return;
                Store_js_1.Store.save();
                document.location = _this.returnUrl;
            }, (0, I18n_js_6.t)('Exit'), (0, I18n_js_6.t)('Exit'));
            return false;
        };
        SolitairePlayer.prototype.showMenu = function () {
            if (window.matchMedia(Styles_js_1.Styles.compact).matches) {
                $('#' + this.id + ' .c4w-bar').toggleClass('burger-open');
                return false;
            }
            var menu = $('#' + this.id + ' .c4w-menu').first();
            var open = menu.hasClass('open');
            $('#' + this.id + ' .c4w-menu').removeClass('open');
            if (!open)
                menu.addClass('open');
            return false;
        };
        // every game in a list that scrolls, in groups; every row shows how often the game can be won
        SolitairePlayer.prototype.showGames = function () {
            var _this = this;
            var row = function (g) {
                var pct = Math.round(g.winRate * 100);
                var level = pct >= 40 ? 'easy' : (pct >= 10 ? 'medium' : 'hard');
                var current = !_this.picking && g.type == _this.cardGame.type;
                var html = '<div class="gl-row' + (current ? ' current' : '') + '" data-action="play" data-value="' + g.type + '" role="button" tabindex="0">';
                html += '<span class="gl-name">' + (0, I18n_js_6.t)(g.title) + (current ? '<span class="gl-tag">' + (0, I18n_js_6.t)('Playing') + '</span>' : '') + '</span>';
                html += '<span class="gl-chance ' + level + '" title="' + (0, I18n_js_6.t)('About {0}% of the games can be won', Math.max(1, pct)) + '"><span class="gl-bar"><i style="width:' + Math.max(3, pct) + '%"></i></span><span class="gl-pct">' + Math.max(1, pct) + '%</span></span>';
                html += '</div>';
                return html;
            };
            var first = true;
            var group = function (title, list) {
                if (!list.length)
                    return '';
                var html = '<div class="gl-head"><span>' + (0, I18n_js_6.t)(title) + '</span>' + (first ? '<span class="gl-head-chance">' + (0, I18n_js_6.t)('Win chance') + '</span>' : '') + '</div><div class="gl-group">';
                first = false;
                for (var i = 0; i < list.length; i++)
                    html += row(list[i]);
                return html + '</div>';
            };
            var render = function () {
                // within a group the easiest game comes first
                var easiest = function (a, b) { return b.winRate - a.winRate; };
                first = true;
                var html = '<div class="game-list">';
                for (var k = 0; k < GameCatalog_js_2.GameCatalog.groups.length; k++) {
                    var name = GameCatalog_js_2.GameCatalog.groups[k];
                    html += group(name, GameCatalog_js_2.GameCatalog.games.filter(function (g) { return g.group == name; }).sort(easiest));
                }
                html += '</div>';
                html += PanelDialog_js_1.PanelDialog.actions(PanelDialog_js_1.PanelDialog.button((0, I18n_js_6.t)('Close'), 'close'));
                return html;
            };
            var dialog = new PanelDialog_js_1.PanelDialog(this, (0, I18n_js_6.t)('Select a game'), render(), {
                play: function (el) { var t = el.attr('data-value'); setTimeout(function () { _this.newGame(t); }, 0); },
            });
            // Enter on a focused row starts that game
            var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click'; // as the dialogs listen
            dialog.body.on('keydown', '.gl-row', function (e) {
                if (e.key == 'Enter' || e.key == ' ') {
                    $(this).trigger(click);
                    return false;
                }
                return true;
            });
        };
        // the same game for everybody on a day, and the same as in cards4win
        SolitairePlayer.prototype.dailyGame = function (date) {
            var h = 2166136261;
            for (var i = 0; i < date.length; i++) {
                h ^= date.charCodeAt(i);
                h = (h * 16777619) >>> 0;
            }
            var games = SolitairePlayer.dailyGames;
            return { type: games[h % games.length], number: Math.floor(h / games.length) % 1000000 };
        };
        SolitairePlayer.prototype.showDaily = function (monthOffset) {
            var _this = this;
            var offset = monthOffset;
            var today = Store_js_1.Store.today();
            var selected = today;
            // the names of the months and days come from the browser, in the language of the game
            var dateText = function (d, how) { var s = d.toLocaleDateString(I18n_js_6.I18n.lang, how); return s.charAt(0).toUpperCase() + s.slice(1); };
            var resultText = { won: (0, I18n_js_6.t)('Won'), played: (0, I18n_js_6.t)('Played, not won yet'), '': (0, I18n_js_6.t)('Not played yet') };
            var render = function () {
                var now = new Date();
                var first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
                var days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
                var html = '<div class="cal">';
                html += '<div class="cal-head">' + PanelDialog_js_1.PanelDialog.button('&lsaquo;', 'prev', '', (0, I18n_js_6.t)('Previous month'));
                html += '<span class="cal-month">' + dateText(first, { month: 'long', year: 'numeric' }) + '</span>';
                html += PanelDialog_js_1.PanelDialog.button('&rsaquo;', 'next', '', (0, I18n_js_6.t)('Next month')) + '</div>';
                html += '<div class="cal-grid">';
                // 1 January 2024 was a Monday
                for (var i = 0; i < 7; i++)
                    html += '<span class="cal-wd">' + dateText(new Date(2024, 0, 1 + i), { weekday: 'short' }).replace(/\.$/, '') + '</span>';
                var lead = (first.getDay() + 6) % 7;
                for (var i = 0; i < lead; i++)
                    html += '<span></span>';
                for (var d = 1; d <= days; d++) {
                    var date = Store_js_1.Store.dateString(new Date(first.getFullYear(), first.getMonth(), d));
                    var cls = 'cal-day ' + Store_js_1.Store.dailyResult(Store_js_1.Store.data.player, date);
                    if (date == today)
                        cls += ' today';
                    if (date == selected)
                        cls += ' selected';
                    html += '<a href="#" class="' + cls + '" data-action="pick" data-value="' + date + '">' + d + '</a>';
                }
                html += '</div>';
                html += '<div class="cal-legend"><span><i class="dot won"></i>' + (0, I18n_js_6.t)('Won') + '</span><span><i class="dot played"></i>' + (0, I18n_js_6.t)('Played, not won yet') + '</span><span><i class="dot today"></i>' + (0, I18n_js_6.t)('Today') + '</span></div>';
                var parts = selected.split('-');
                var day = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
                var g = _this.dailyGame(selected);
                html += '<div class="cal-pick">';
                html += '<div class="cal-date">' + dateText(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (selected == today ? ' ' + (0, I18n_js_6.t)('(today)') : '') + '</div>';
                html += '<div class="cal-game">' + (0, I18n_js_6.t)('{0}, game {1}', (0, I18n_js_6.t)(GameCatalog_js_2.GameCatalog.info(g.type).title), g.number) + '</div>';
                html += '<div class="dlg-small">' + resultText[Store_js_1.Store.dailyResult(Store_js_1.Store.data.player, selected)] + '</div>';
                html += '</div>';
                var buttons = PanelDialog_js_1.PanelDialog.primary((0, I18n_js_6.t)('Play'), 'play', selected);
                if (offset != 0 || selected != today)
                    buttons += PanelDialog_js_1.PanelDialog.button((0, I18n_js_6.t)('Today'), 'today');
                html += PanelDialog_js_1.PanelDialog.actions(buttons + PanelDialog_js_1.PanelDialog.button((0, I18n_js_6.t)('Close'), 'close'));
                html += '</div>';
                return html;
            };
            var update = function () {
                dialog.setContent(render());
                return true;
            };
            var dialog = new PanelDialog_js_1.PanelDialog(this, (0, I18n_js_6.t)('Game of the Day'), render(), {
                prev: function () { offset--; return update(); },
                next: function () { offset++; return update(); },
                today: function () { offset = 0; selected = today; return update(); },
                pick: function (el) { selected = el.attr('data-value'); return update(); },
                play: function (el) {
                    var date = el.attr('data-value');
                    var g = _this.dailyGame(date);
                    setTimeout(function () { _this.setGame(_this.createGame(g.type, g.number), date); }, 0);
                },
            });
        };
        SolitairePlayer.prototype.percent = function (s) {
            return s.played ? Math.round(100 * s.won / s.played) + '%' : '-';
        };
        // the games, the most played first (games played as often keep their order)
        SolitairePlayer.prototype.byPlayed = function (list) {
            var player = Store_js_1.Store.data.player;
            return list.slice().sort(function (a, b) {
                return Store_js_1.Store.stats(player, b.type).played - Store_js_1.Store.stats(player, a.type).played || list.indexOf(a) - list.indexOf(b);
            });
        };
        // The About page, laid out like the one of cards4win: the logo on the left; on the right
        // the name, a one-line description, the copyright, the licence and a link to the project.
        // the rules of the game on the table, from RULES.md (compiled into Rules.ts when building)
        SolitairePlayer.prototype.showRules = function () {
            var title = GameCatalog_js_2.GameCatalog.info(this.cardGame.type).title;
            var html = '<div class="rules">' + (I18n_js_6.I18n.rules(title) || Rules_js_1.Rules.games[title] || '') + '<div class="dlg-small">' + (I18n_js_6.I18n.rules('intro') || Rules_js_1.Rules.intro) + '</div></div>';
            html += PanelDialog_js_1.PanelDialog.actions(PanelDialog_js_1.PanelDialog.primary((0, I18n_js_6.t)('Close'), 'close'));
            new PanelDialog_js_1.PanelDialog(this, (0, I18n_js_6.t)('{0} rules', this.escape((0, I18n_js_6.t)(title))), html, {}, function () { }, false);
        };
        // the languages in a list like the games; the first follows the language of the browser
        SolitairePlayer.prototype.showLanguages = function () {
            var _this = this;
            var o = Store_js_1.Store.data.options;
            var row = function (code, name) {
                var current = o.language == code;
                return '<div class="gl-row' + (current ? ' current' : '') + '" data-action="pick" data-value="' + code + '" role="button" tabindex="0">' +
                    '<span class="gl-name">' + name + (current ? '<span class="gl-tag">' + (0, I18n_js_6.t)('Chosen') + '</span>' : '') + '</span></div>';
            };
            var html = '<div class="game-list"><div class="gl-group">' + row('', (0, I18n_js_6.t)('Language of the browser'));
            for (var code in I18n_js_6.I18n.languages)
                html += row(code, I18n_js_6.I18n.languages[code]);
            html += '</div></div>' + PanelDialog_js_1.PanelDialog.actions(PanelDialog_js_1.PanelDialog.button((0, I18n_js_6.t)('Close'), 'close'));
            new PanelDialog_js_1.PanelDialog(this, (0, I18n_js_6.t)('Language'), html, {
                pick: function (el) {
                    o.language = el.attr('data-value');
                    I18n_js_6.I18n.use(o.language);
                    Store_js_1.Store.save();
                    _this.redraw();
                },
            });
        };
        SolitairePlayer.prototype.showAbout = function () {
            var repo = 'https://github.com/maussoft/acecardgames';
            var year = Math.max(new Date().getFullYear(), 2026);
            var html = '<div class="about">' + SolitairePlayer.logo;
            html += '<div class="about-text">';
            html += '<div class="about-name">AceCardGames</div>';
            html += '<div>' + (0, I18n_js_6.t)('Thirteen classic solitaire card games in the browser.') + '</div>';
            html += '<div>&copy; ' + year + ' Maussoft B.V. (' + (0, I18n_js_6.t)('author: {0}', 'Maurits van der Schee') + ')</div>';
            html += '<div>' + (0, I18n_js_6.t)('Released under the MIT License.') + '</div>';
            html += '<a href="' + repo + '" target="_blank" rel="noopener">' + repo + '</a>';
            html += '</div></div>';
            html += PanelDialog_js_1.PanelDialog.actions(PanelDialog_js_1.PanelDialog.primary((0, I18n_js_6.t)('Close'), 'close'));
            new PanelDialog_js_1.PanelDialog(this, (0, I18n_js_6.t)('About AceCardGames'), html, {}, function () { }, false);
        };
        // the statistics of the current player for every game, like cards4win
        SolitairePlayer.prototype.showStatistics = function () {
            var _this = this;
            var player = Store_js_1.Store.data.player;
            var render = function () {
                var html = '<table class="dlg-table stats-table"><tr><th>' + (0, I18n_js_6.t)('Game') + '</th><th class="num">' + (0, I18n_js_6.t)('Played') + '</th><th class="num">' + (0, I18n_js_6.t)('Won') + '</th><th class="num">' + (0, I18n_js_6.t)('Win %') + '</th>';
                // on a phone the headers are short, so that the table fits the width of the screen
                var head = function (long, short) { return '<th class="num"><span class="th-long">' + long + '</span><span class="th-short">' + short + '</span></th>'; };
                html += '<th class="num">' + (0, I18n_js_6.t)('Streak') + '</th>' + head((0, I18n_js_6.t)('Best streak'), (0, I18n_js_6.t)('Best')) + head((0, I18n_js_6.t)('Best time'), (0, I18n_js_6.t)('Time')) + head((0, I18n_js_6.t)('Fewest moves'), (0, I18n_js_6.t)('Moves')) + '</tr>';
                var games = _this.byPlayed(GameCatalog_js_2.GameCatalog.games);
                for (var i = 0; i < games.length; i++) {
                    var g = games[i];
                    var s = Store_js_1.Store.stats(player, g.type);
                    var here = g.type == _this.cardGame.type ? ' style="font-weight:600;"' : '';
                    html += '<tr' + here + '><td>' + (0, I18n_js_6.t)(g.title) + '</td><td class="num">' + s.played + '</td><td class="num">' + s.won + '</td><td class="num">' + _this.percent(s) + '</td>';
                    html += '<td class="num">' + s.streak + '</td><td class="num">' + s.bestStreak + '</td>';
                    html += '<td class="num">' + (s.won ? _this.formatTime(s.bestTime) : '-') + '</td><td class="num">' + (s.won && s.bestMoves !== null ? s.bestMoves : '-') + '</td></tr>';
                }
                html += '</table>';
                html += PanelDialog_js_1.PanelDialog.actions(PanelDialog_js_1.PanelDialog.button((0, I18n_js_6.t)('Reset'), 'reset') + PanelDialog_js_1.PanelDialog.button((0, I18n_js_6.t)('Close'), 'close'));
                return html;
            };
            var title = (0, I18n_js_6.t)('Statistics') + ' <span class="dlg-sub">(' + this.escape(Store_js_1.Store.playerName(player)) + ')</span>';
            var dialog = new PanelDialog_js_1.PanelDialog(this, title, render(), {
                reset: function () {
                    setTimeout(function () {
                        new ConfirmDialog_js_1.ConfirmDialog(_this, (0, I18n_js_6.t)('Set the statistics of all games back to zero?'), function (ok) {
                            if (!ok)
                                return;
                            Store_js_1.Store.clearStats(player);
                            // the game on the table counts again from its next move
                            var s = Store_js_1.Store.data.session;
                            if (s && !s.finished)
                                s.started = false;
                            _this.updateSession();
                            Store_js_1.Store.save();
                        }, (0, I18n_js_6.t)('Reset statistics'), (0, I18n_js_6.t)('Reset'));
                    }, 0);
                },
            });
        };
        SolitairePlayer.prototype.escape = function (s) {
            return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        };
        // the unfinished game of the old player counts as lost, the new player starts a new deal
        SolitairePlayer.prototype.switchPlayer = function (id) {
            this.abandonSession();
            Store_js_1.Store.data.player = id;
            Store_js_1.Store.save();
            Store_js_1.Store.data.session = null;
            this.newGame();
        };
        // ---------- winning ----------
        SolitairePlayer.prototype.celebrate = function () {
            var _this = this;
            var s = Store_js_1.Store.data.session;
            var counted = false;
            if (s && !s.finished) {
                this.updateSession();
                s.finished = true;
                if (s.started && !s.demo) {
                    Store_js_1.Store.win(s.player, this.cardGame.type, s.elapsed, s.moves);
                    if (s.daily)
                        Store_js_1.Store.setDailyResult(s.player, s.daily, 'won');
                    counted = true;
                }
                Store_js_1.Store.save();
            }
            this.celebrating = true;
            Sound_js_1.Sound.win();
            var message = function () {
                // like cards4win: the game, its time and moves, and how many games were won
                var g = GameCatalog_js_2.GameCatalog.info(_this.cardGame.type);
                var text = s ? (0, I18n_js_6.t)('You won game {0} of {1} in {2}, with {3} moves.', _this.cardGame.number, (0, I18n_js_6.t)(g.title), _this.formatTime(s.elapsed), s.moves)
                    : (0, I18n_js_6.t)('You won game {0} of {1}.', _this.cardGame.number, (0, I18n_js_6.t)(g.title));
                var st = Store_js_1.Store.stats(Store_js_1.Store.data.player, _this.cardGame.type);
                text += '<div class="dlg-stats">';
                text += '<div><b>' + (0, I18n_js_6.t)('{0} of {1}', st.won, st.played) + '</b><span>' + (0, I18n_js_6.t)('Games won') + '</span></div>';
                text += '<div><b>' + _this.percent(st) + '</b><span>' + (0, I18n_js_6.t)('Win %') + '</span></div>';
                text += '<div><b>' + st.streak + '</b><span>' + (0, I18n_js_6.t)('Won in a row') + '</span></div>';
                text += '</div>';
                if (!counted)
                    text += '<div class="dlg-small">' + (s && s.demo ? (0, I18n_js_6.t)('The demo played, so this game does not count.') : (0, I18n_js_6.t)('This game was not counted.')) + '</div>';
                text += (0, I18n_js_6.t)('Deal a new game?');
                new ConfirmDialog_js_1.ConfirmDialog(_this, text, function (yes) {
                    // without a new deal the won game stays on the table (still celebrating, so it is not
                    // celebrated again); the menu deals the next one
                    if (!yes)
                        return;
                    _this.celebrating = false;
                    Store_js_1.Store.data.session = null;
                    _this.newGame();
                }, (0, I18n_js_6.t)('You won!'), (0, I18n_js_6.t)('New game'), (0, I18n_js_6.t)('Not now'));
            };
            var root = document.getElementById(this.id);
            var board = root.querySelector('.c4w-board');
            if (!Store_js_1.Store.data.options.animation || !board) {
                message();
                return;
            }
            // the top card of every foundation, then the cards under them
            var piles = [];
            var stacks = this.cardGame.getStacks();
            for (var i = 0; i < stacks.length; i++) {
                if (!stacks[i].foundation)
                    continue;
                var pile = [];
                for (var j = 0; j < stacks[i].cards.length; j++) {
                    var img = $(board).find('.stack[data-num="' + i + '"] .card[data-num="' + j + '"] > img')[0];
                    if (img)
                        pile.push(img);
                }
                piles.push(pile);
            }
            var cards = [];
            for (var more = true; more;) {
                more = false;
                for (var i = 0; i < piles.length; i++) {
                    var top = piles[i].pop();
                    if (top) {
                        cards.push(top);
                        more = true;
                    }
                }
            }
            new WinAnimation_js_1.WinAnimation(root, board, cards, message);
        };
        // ---------- window ----------
        SolitairePlayer.prototype.resizeGame = function () {
            var _this = this;
            var e = document.activeElement;
            if (e && e.nodeName.toLowerCase() != 'input') {
                clearTimeout(this.resizeTimer);
                _this.resizeTimer = setTimeout(function () {
                    _this.delayedResizeGame();
                }, 250);
            }
            else {
                if (this.isFullScreen()) {
                    this.toggleFullScreen();
                }
            }
        };
        SolitairePlayer.prototype.isFullScreen = function () {
            return window.document.fullscreenElement ? true : false;
        };
        SolitairePlayer.prototype.toggleFullScreen = function () {
            var doc = window.document;
            var docEl = doc.documentElement;
            if (!this.isFullScreen()) {
                if (docEl.requestFullscreen)
                    docEl.requestFullscreen.call(docEl);
            }
            else {
                if (doc.exitFullscreen)
                    doc.exitFullscreen.call(doc);
            }
            return false;
        };
        SolitairePlayer.prototype.tapCard = function (e) {
            var stack = parseInt($(e.currentTarget).parents('.stack').addBack('.stack').attr('data-num'));
            this.userMove(new SolitaireMove_js_2.SolitaireMove('doubleClick', stack));
            return false;
        };
        SolitairePlayer.prototype.bindMenus = function () {
            var _this = this;
            var root = $('#' + this.id);
            var click = this.click;
            var hovered = 0;
            root.find('.c4w-menu > a').on(click, function () {
                var menu = $(this).parent();
                var open = menu.hasClass('open') && Date.now() - hovered > 400;
                root.find('.c4w-menu').removeClass('open');
                if (!open)
                    menu.addClass('open');
                return false;
            }).on('mouseenter', function () {
                // like a menu bar: once one menu is open, pointing at another opens that one
                var menu = $(this).parent();
                if (root.find('.c4w-menu.open').length && !menu.hasClass('open')) {
                    root.find('.c4w-menu').removeClass('open');
                    menu.addClass('open');
                    hovered = Date.now();
                }
            });
            root.find('.c4w-burger').on(click, function () {
                root.find('.c4w-bar').toggleClass('burger-open');
                return false;
            });
            root.find('.c4w-close').on(click, function () {
                root.find('.c4w-bar').removeClass('burger-open');
                return false;
            });
            root.find('.c4w-drop a').on(click, function () {
                root.find('.c4w-menu').removeClass('open');
                root.find('.c4w-bar').removeClass('burger-open');
                _this.runCommand($(this).attr('data-cmd'));
                return false;
            });
        };
        SolitairePlayer.prototype.delayedResizeGame = function () {
            this.width = $(window).width();
            this.height = $(window).height();
            this.redraw();
        };
        // remember where every stack and card is, and the zoom, so they can slide (and scale) from there
        SolitairePlayer.prototype.cardOffsets = function () {
            var at = {};
            $('#' + this.id + ' .stack[data-num], #' + this.id + ' .card[data-id]').each(function () {
                var o = $(this).offset();
                if (o)
                    at[SolitairePlayer.slideKey(this)] = { left: o.left, top: o.top };
            });
            return { zoom: this.zoom, at: at };
        };
        SolitairePlayer.slideKey = function (el) {
            return el.classList.contains('card') ? 'c' + el.getAttribute('data-id') : 's' + el.getAttribute('data-num');
        };
        // Slide moved cards from their old place (FLIP: first, last, invert, play). When the zoom changed
        // (a long column makes the table smaller) the stacks and the cards also scale from their old size.
        // A card lies inside its stack, or inside the card under it, and moves with it: its own transform is
        // what is left after the transform of the element it lies in.
        SolitairePlayer.prototype.slideCards = function (before) {
            var scale = before.zoom && this.zoom ? before.zoom / this.zoom : 1;
            var nodes = $('#' + this.id + ' .stack[data-num], #' + this.id + ' .card[data-id]').toArray();
            // where every element is now, measured before any of them is moved
            var now = [];
            for (var i = 0; i < nodes.length; i++) {
                var o = $(nodes[i]).offset() || { left: 0, top: 0 };
                now.push({ x: o.left, y: o.top });
            }
            // for every element, where it starts on the screen and in which size (parents come first)
            var start = {};
            var moved = [];
            for (var i = 0; i < nodes.length; i++) {
                var el = nodes[i];
                var parentEl = $(el).parent().closest('.card[data-id], .stack[data-num]')[0];
                var p = parentEl ? nodes.indexOf(parentEl) : -1;
                var pn = p >= 0 ? now[p] : { x: 0, y: 0 };
                var ps = p >= 0 ? start[p] : { x: 0, y: 0, s: 1 };
                var old = before.at[SolitairePlayer.slideKey(el)];
                // a card that was not there before rides along with what it lies in
                var mine = old ? { x: old.left, y: old.top, s: scale } :
                    { x: ps.x + ps.s * (now[i].x - pn.x), y: ps.y + ps.s * (now[i].y - pn.y), s: ps.s };
                start[i] = mine;
                var s = mine.s / ps.s;
                var dx = pn.x + (mine.x - ps.x) / ps.s - now[i].x;
                var dy = pn.y + (mine.y - ps.y) / ps.s - now[i].y;
                if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(s - 1) < 0.001)
                    continue;
                el.style.transition = 'none';
                el.style.transformOrigin = '0 0';
                el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)' + (Math.abs(s - 1) < 0.001 ? '' : ' scale(' + s + ')');
                moved.push(el);
                // a card that goes to another place passes over the other stacks
                if (el.classList.contains('card') && (Math.abs(dx) >= 1 || Math.abs(dy) >= 1)) {
                    el.style.zIndex = '50';
                    var stack = $(el).closest('.stack')[0];
                    if (stack) {
                        stack.style.zIndex = '50';
                        moved.push(stack);
                    }
                }
            }
            if (!moved.length)
                return;
            document.body.getBoundingClientRect();
            for (var i = 0; i < moved.length; i++) {
                moved[i].style.transition = 'transform 0.22s ease-out';
                moved[i].style.transform = '';
            }
            setTimeout(function () {
                for (var i = 0; i < moved.length; i++) {
                    moved[i].style.zIndex = '';
                    moved[i].style.transition = '';
                    moved[i].style.transformOrigin = '';
                }
            }, 240);
        };
        // a new game is dealt like in cards4win: row by row over the piles, every card flies from the
        // stock (or from above the table when there is none), showing its back until it leaves
        SolitairePlayer.prototype.dealCards = function (board) {
            var stacks = this.cardGame.getStacks();
            var area = board.getBoundingClientRect();
            var deck = -1;
            for (var i = 0; i < stacks.length; i++)
                if (stacks[i].type == 'deck') {
                    deck = i;
                    break;
                }
            var piles = [];
            var rows = 0;
            for (var i = 0; i < stacks.length; i++) {
                var cards = [];
                if (i != deck) {
                    $(board).find('.stack[data-num="' + i + '"] .card > img').each(function () { cards.push(this); });
                }
                piles.push(cards);
                rows = Math.max(rows, cards.length);
            }
            var order = [];
            for (var row = 0; row < rows; row++) {
                for (var i = 0; i < piles.length; i++)
                    if (row < piles[i].length)
                        order.push(piles[i][row]);
            }
            if (!order.length)
                return;
            var w = order[0].getBoundingClientRect().width;
            var h = order[0].getBoundingClientRect().height;
            var fromX = (area.width - w) / 2, fromY = -2 * h;
            var deckEl = deck >= 0 ? $(board).find('.stack[data-num="' + deck + '"]')[0] : null;
            if (deckEl) {
                var d = deckEl.getBoundingClientRect();
                fromX = d.left - area.left;
                fromY = d.top - area.top;
            }
            var layer = document.createElement('div');
            layer.className = 'deal-layer';
            board.appendChild(layer);
            var back = this.images.url('back-' + (Store_js_1.Store.data.options.back == 'red' ? 'red' : 'blue'), this.cardSize.w, this.cardSize.h);
            var step = Math.min(22, 700 / order.length);
            var left = order.length;
            order.forEach(function (img, i) {
                var r = img.getBoundingClientRect();
                var face = img.src;
                img.style.visibility = 'hidden';
                var fly = document.createElement('img');
                fly.src = back;
                fly.width = w;
                fly.height = h;
                fly.className = 'deal-card';
                fly.style.left = fromX + 'px';
                fly.style.top = fromY + 'px';
                fly.style.zIndex = String(order.length - i); // the next card to leave lies on top
                layer.appendChild(fly);
                setTimeout(function () {
                    fly.src = face;
                    fly.style.transform = 'translate(' + (r.left - area.left - fromX) + 'px,' + (r.top - area.top - fromY) + 'px)';
                    setTimeout(function () {
                        img.style.visibility = '';
                        if (fly.parentNode)
                            fly.parentNode.removeChild(fly);
                        if (--left == 0 && layer.parentNode)
                            layer.parentNode.removeChild(layer);
                    }, 270);
                }, 80 + i * step);
            });
        };
        // every card of the game as a bitmap in advance, the card back first
        SolitairePlayer.prototype.preloadCards = function () {
            if (!this.cardSize.w)
                return;
            var files = ['back-' + (Store_js_1.Store.data.options.back == 'red' ? 'red' : 'blue')];
            var suits = ['spades', 'hearts', 'clubs', 'diamonds'];
            for (var s = 0; s < suits.length; s++) {
                for (var r = 1; r <= 13; r++)
                    files.push(suits[s] + '-' + r);
            }
            this.images.preload(files, this.cardSize.w, this.cardSize.h);
        };
        SolitairePlayer.prototype.redraw = function () {
            var _this = this;
            this.clearHighlight();
            this.updating = true;
            if (!this.picking) {
                var state = this.cardGame.toHashString();
                history.replaceState(null, '', '#' + state);
                var session = Store_js_1.Store.data.session;
                if (session && session.key == this.gameKey(this.cardGame) && session.state != state) {
                    session.state = state;
                    Store_js_1.Store.save();
                }
            }
            window.setTimeout(function () {
                _this.updating = false;
            }, 0);
            var effects = Store_js_1.Store.data.options.effects;
            var before = effects ? this.cardOffsets() : { zoom: 0, at: {} };
            var dealing = this.dealing;
            var idElement = document.querySelector("#" + this.id);
            $(idElement).toggleClass('fx', effects).toggleClass('no-status', !Store_js_1.Store.data.options.counters).addClass('c4w');
            // keep an open dialog (a redraw after a resize must not close it)
            var dialog = $(idElement).find('div.dialog').detach();
            // the cards fill the space between the menu bar and the status bar
            idElement.innerHTML = this.drawShell();
            var board = idElement.querySelector('.c4w-board');
            this.width = board.clientWidth;
            this.height = board.clientHeight;
            this.zoom = 1;
            this.offsetx = 0;
            this.measured = { x: 0, y: 0, w: 0, h: 0 };
            // the first pass only measures the table: its cards must not ask for pictures of another size
            this.measuring = true;
            this.drawStacks();
            this.measuring = false;
            this.zoom = Math.min(this.width / this.measured.w, this.height / this.measured.h);
            this.offsetx = Math.max(0, (this.width - this.measured.w * this.zoom) / 2);
            board.innerHTML = this.drawStacks();
            this.preloadCards();
            this.bindMenus();
            if (dialog.length)
                $(idElement).find('div:first').prepend(dialog);
            this.dealing = false;
            if (effects && dealing)
                this.dealCards(board);
            if (effects && !dealing)
                this.slideCards(before);
            var click = this.click;
            // while the game moves by itself the cards wait (a redraw would drop a card in the hand)
            if (!this.paused && !this.demoTimer && !this.celebrating && !this.autoTimer) {
                $('.card.drag').draggable({ revert: true, scroll: false, revertDuration: 100 });
                if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
                    // on a touch screen one tap puts a card away
                    $('.card.open.top').on(click, this.tapCard.bind(this));
                }
                else {
                    $('.card.open.top').on(click, this.doubleClickCard.bind(this));
                }
                $('.stack.empty,.card.open.top').droppable({ tolerance: "touch", drop: this.dropCards.bind(this) });
                $('.stack.empty,.card.closed.top').on(click, this.clickCard.bind(this));
                $('.stack.deck,.card.closed.top').css('cursor', 'pointer');
            }
            if (this.cardGame.won && !this.celebrating) {
                if (this.demoTimer) {
                    clearInterval(this.demoTimer);
                    this.demoTimer = null;
                }
                setTimeout(function () { _this.celebrate(); }, effects ? 300 : 0);
            }
        };
        SolitairePlayer.cardIds = 0;
        // the games of the Game of the Day; a fixed list (as in cards4win), as a game that is added to the
        // catalog would change the game of every day
        SolitairePlayer.dailyGames = [
            'klondike', 'free-cell', 'bakers-dozen', 'yukon', 'carpet', 'pas-seul',
            'golf', 'eight-off', 'fortress', 'spider-four-suits', 'spider-two-suits', 'spider-one-suit',
        ];
        // the cards4win logo: a light blue and an amber card face down, on them a white card with a spade
        SolitairePlayer.logo = '<svg class="about-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" aria-hidden="true">' +
            '<defs><linearGradient id="acg-logo-back" gradientUnits="userSpaceOnUse" x1="32" y1="16" x2="160" y2="176">' +
            '<stop offset="0" stop-color="#8AD4FB"/><stop offset="1" stop-color="#3FA3EA"/></linearGradient></defs>' +
            '<rect x="32" y="16" width="128" height="160" rx="24" fill="url(#acg-logo-back)"/>' +
            '<rect x="96" y="80" width="128" height="160" rx="24" fill="#F29A0C"/>' +
            '<rect x="64" y="48" width="128" height="160" rx="24" fill="#F4F7FA"/>' +
            '<path fill="#0B4F9E" d="M128 80 C114 102 88 116 88 140 C88 155 99 164 111 164 C117 164 122 161 125 157 L119 180 L137 180 L131 157 ' +
            'C134 161 139 164 145 164 C157 164 168 155 168 140 C168 116 142 102 128 80 Z"/>' +
            '<rect x="80" y="64" width="16" height="16" rx="8" fill="#0B4F9E"/>' +
            '<rect x="160" y="176" width="16" height="16" rx="8" fill="#0B4F9E"/>' +
            '</svg>';
        return SolitairePlayer;
    }());
    exports.SolitairePlayer = SolitairePlayer;
});
define("Dialog", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Dialog = void 0;
    // A dialog drawn in the page: a dimmed backdrop with a card in the middle that has a title,
    // a body and a bar of buttons. Escape or a click on the backdrop cancels it.
    var Dialog = /** @class */ (function () {
        function Dialog(parent, title, body, buttons, then, cancelValue, wide) {
            if (cancelValue === void 0) { cancelValue = false; }
            if (wide === void 0) { wide = false; }
            this.closed = false;
            this.cancelThen = function () { };
            this.cancelValue = false;
            var _this = this;
            this.element = $(document.createElement('div'));
            this.box = $(document.createElement('div'));
            if ($('#' + parent.id + ' div.dialog').length) {
                this.closed = true;
                return;
            }
            this.cancelThen = then;
            this.cancelValue = cancelValue;
            this.box.addClass('dlg' + (wide ? ' dlg-wide' : '')).attr({ role: 'dialog', 'aria-modal': 'true' });
            // every dialog has a title bar, like the bar with the buttons at the bottom
            this.box.append($('<div class="dlg-title"></div>').html(title || 'AceCardGames'));
            this.box.append(body.addClass('dlg-body'));
            if (buttons.length) {
                var bar = $('<div class="dlg-foot"></div>');
                for (var i = 0; i < buttons.length; i++)
                    bar.append(buttons[i]);
                this.box.append(bar);
            }
            // clicks inside the card stay there; links must not change the address (the game lives in it)
            this.box.on(Dialog.click, function (e) {
                e.stopPropagation();
                if ($(e.target).closest('a[href="#"]').length)
                    e.preventDefault();
            });
            this.element.addClass('dialog').append(this.box);
            this.element.on(Dialog.click, function (e) {
                if (e.target === _this.element[0])
                    _this.cancel();
            });
            $(document).on('keydown.dialog', function (e) {
                if (e.key == 'Escape') {
                    _this.cancel();
                    return false;
                }
                return true;
            });
            $('#' + parent.id + ' div:first').prepend(this.element);
            var input = this.box.find('input:first');
            if (input.length) {
                input.trigger('focus');
                input[0].select();
            }
            else {
                this.box.find('.dlg-btn.primary, .dlg-btn').first().trigger('focus');
            }
        }
        Dialog.makeButton = function (label, primary) {
            return $('<button type="button" class="dlg-btn"></button>').text(label).toggleClass('primary', primary);
        };
        Dialog.prototype.cancel = function () {
            this.close(this.cancelThen, this.cancelValue);
        };
        Dialog.prototype.close = function (then, argument) {
            if (this.closed)
                return;
            this.closed = true;
            $(document).off('keydown.dialog');
            this.element.remove();
            then(argument);
        };
        Dialog.click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
        return Dialog;
    }());
    exports.Dialog = Dialog;
});
define("index", ["require", "exports", "SolitairePlayer"], function (require, exports, SolitairePlayer_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var game = $('#game').data("game");
    var returnUrl = $('#game').data("return-url");
    var cardsUrl = $('#game').data("cards-url");
    new SolitairePlayer_js_1.SolitairePlayer('game', game, returnUrl, cardsUrl);
    $(document).on('touchmove', function (evt) {
        // dialogs and menus may scroll, the table may not
        if ($(evt.target).closest('.dialog > *, .c4w-drop, .c4w-menu').length)
            return;
        evt.preventDefault();
    });
});
//# sourceMappingURL=solitaire.js.map