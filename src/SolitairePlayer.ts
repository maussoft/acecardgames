import { Rectangle } from "./Rectangle.js";
import { PlayingCard } from "./PlayingCard.js";
import { AlertDialog } from "./Dialogs/AlertDialog.js";
import { PromptDialog } from "./Dialogs/PromptDialog.js";
import { ConfirmDialog } from "./Dialogs/ConfirmDialog.js";
import { PanelDialog } from "./Dialogs/PanelDialog.js";
import { SolitaireMove } from "./SolitaireMove.js";
import { SolitaireGame } from "./SolitaireGame.js";
import { GameCatalog } from "./GameCatalog.js";
import { MoveFinder, Hint } from "./MoveFinder.js";
import { Store, GameStats } from "./Store.js";
import { Sound } from "./Sound.js";
import { Styles } from "./Styles.js";
import { WinAnimation, FlyingCard } from "./WinAnimation.js";
import { Stack } from "./Stack.js";

export class SolitairePlayer {

    public id: string;
    public zoom = 2;

    private offsetx = 0;
    private measured = new Rectangle(0, 0, 0, 0);
    private updating = false;
    private returnUrl: string;
    private spritesUrl: string;
    private cardsUrl: string;
    private width: number;
    private height: number;
    private resizeTimer: ReturnType<typeof setTimeout>;
    private cardGame: SolitaireGame;

    private click: string;
    private redoStack: SolitaireMove[][] = [];
    private hints: Hint[] = [];
    private hintKey = '';
    private hintIndex = 0;
    private hintTimer: ReturnType<typeof setTimeout> | null = null;
    private demoTimer: ReturnType<typeof setInterval> | null = null;
    private demoSeen: { [key: string]: boolean } = {};
    private paused = false;
    private peek = false;
    private celebrating = false;
    private dealing = false;
    private saveCounter = 0;
    private static cardIds = 0;

    public constructor(id: string, game: string, returnUrl: string, spritesUrl: string, cardsUrl: string = '') {
        var _this = this;
        this.id = id;
        this.returnUrl = returnUrl;
        this.spritesUrl = spritesUrl;
        this.cardsUrl = cardsUrl || spritesUrl.replace(/[^\/]*$/, '') + 'cards/';
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.click = ('MouseEvent' in window) ? 'click' : 'touchend';
        Styles.install();
        Sound.enabled = Store.data.options.sound;
        if (!GameCatalog.exists(game)) game = GameCatalog.games[0].type;
        var hash = window.location.hash.substring(1);
        var loaded: SolitaireGame | null = null;
        if (hash) {
            try {
                loaded = this.createGameFromString(hash);
            } catch (e) {
                loaded = null;
            }
        }
        this.cardGame = loaded || this.createGame(game);
        this.resumeOrStartSession();
        this.markSeen();
        $(window).on('hashchange', function () { _this.hashChange(game, ''); });
        this.resizeTimer = 0;
        $(window).on('resize', function () { _this.resizeGame(); });
        $(document).on('keydown', function (e) { return _this.keyDown(e); });
        $(document).on('mousedown touchstart', function (e) {
            if (_this.demoTimer && !$(e.target).closest('.dialog').length) _this.stopDemo('');
        });
        $(window).on('beforeunload pagehide', function () { Store.save(); });
        setInterval(function () { _this.tick(); }, 1000);
        this.redraw();
    }

    // ---------- games and sessions ----------

    private createGame(type: string, number: number | false = false, moves: SolitaireMove[] = []): SolitaireGame {
        if (number === false) {
            number = Math.floor(Math.random() * 1000000);
        }
        return GameCatalog.create(type, number, moves);
    }

    private createGameFromString(str: string): SolitaireGame {
        var parts = str.split(':');
        var parts2 = parts[0].split('_');
        var type: string = parts2[0];
        var number: number | false = false;
        if (parts2.length > 1) {
            number = parseInt(parts2[1]);
        }
        var moves: SolitaireMove[] = [];
        if (parts.length > 1) {
            var moveParts = parts[1].split(',');
            for (var i = 0; i < moveParts.length; i++) {
                moves[i] = SolitaireMove.fromString(moveParts[i]);
            }
        }
        return this.createGame(type, number, moves);
    }

    private gameKey(game: SolitaireGame): string {
        return game.type + '_' + game.number;
    }

    private userMoves(): number {
        var count = 0;
        for (var i = 0; i < this.cardGame.moves.length; i++) {
            if (!this.cardGame.moves[i].auto) count++;
        }
        return count;
    }

    private newSession(daily: string = ''): void {
        Store.data.session = {
            key: this.gameKey(this.cardGame), player: Store.data.player, elapsed: 0,
            started: this.userMoves() > 0, finished: false, demo: false, daily: daily,
            score: MoveFinder.score(this.cardGame), moves: this.userMoves(),
        };
        Store.save();
    }

    private resumeOrStartSession(): void {
        var s = Store.data.session;
        if (s && s.key == this.gameKey(this.cardGame) && s.player == Store.data.player) {
            this.updateSession();
            return;
        }
        this.abandonSession();
        this.newSession();
    }

    // Count a game that was started and not finished as lost.
    // Returns the name of the next player in multi-player mode.
    private abandonSession(): string {
        var s = Store.data.session;
        if (!s || !s.started || s.finished || s.demo) return '';
        s.finished = true;
        var type = s.key.split('_')[0];
        var number = parseInt(s.key.split('_')[1]);
        Store.record(s.player, type, number, false, s.score, s.elapsed, s.moves);
        if (s.daily) Store.setDailyResult(s.player, s.daily, 'played');
        return Store.data.multi ? Store.nextPlayer().name : '';
    }

    private updateSession(): void {
        var s = Store.data.session;
        if (!s) return;
        s.score = MoveFinder.score(this.cardGame);
        s.moves = this.userMoves();
        if (s.moves > 0 && !s.started) {
            s.started = true;
            if (s.daily) Store.setDailyResult(s.player, s.daily, 'played');
        }
    }

    // Start another deal (not used for undo and redo, which keep the session).
    private setGame(game: SolitaireGame, daily: string = ''): void {
        this.stopDemo('');
        var next = this.abandonSession();
        this.cardGame = game;
        this.redoStack = [];
        this.hints = [];
        this.paused = false;
        this.celebrating = false;
        this.newSession(daily);
        this.runAuto();
        this.updateSession();
        this.dealing = true;
        this.markSeen();
        this.redraw();
        if (next) new AlertDialog(this, next + ', it is your turn.', function () { });
    }

    private newGame(type: string = '', daily: string = ''): void {
        this.setGame(this.createGame(type || this.cardGame.type), daily);
    }

    private hashChange(game: string, hash: string): void {
        if (this.updating) return;
        var hash = window.location.hash.substring(1);
        var next: SolitaireGame;
        try {
            next = this.createGameFromString(hash || game);
        } catch (e) {
            return;
        }
        if (this.gameKey(next) == this.gameKey(this.cardGame)) {
            this.cardGame = next;
            this.markSeen();
            this.updateSession();
            this.redraw();
        } else {
            this.setGame(next);
        }
    }

    // ---------- moves ----------

    private userMove(move: SolitaireMove, fromDemo: boolean = false): boolean {
        if (this.paused || this.celebrating) return false;
        if (!fromDemo) this.stopDemo('');
        var stacks = this.cardGame.getStacks();
        var target = move.action == 'move' ? stacks[move.target] : null;
        var foundation = target ? target.foundation : false;
        if (!this.cardGame.move(move)) {
            if (move.action == 'move') Sound.invalid();
            return false;
        }
        if (foundation) Sound.foundation(); else {
            if (move.action == 'click') {
                if (stacks[move.stack].type == 'deck') Sound.deal(); else Sound.flip();
            } else {
                Sound.move();
            }
        }
        this.redoStack = [];
        this.runAuto();
        this.updateSession();
        this.redraw();
        return true;
    }

    // Turn face down cards and put cards on the foundations, as the options say.
    private runAuto(): void {
        var o = Store.data.options;
        var game = this.cardGame;
        var played = false;
        for (var guard = 0; guard < 500; guard++) {
            if (o.autoflip) {
                var flips = MoveFinder.flipMoves(game);
                if (flips.length) {
                    flips[0].auto = true;
                    game.move(flips[0]);
                    continue;
                }
            }
            var move = o.autoplay != 'off' ? MoveFinder.autoMove(game, o.autoplay) : null;
            if (!move || !game.move(move)) break;
            played = true;
        }
        // when everything is open, finish the game if that wins it
        if (o.autoplay == 'safe' && !game.won && this.allOpen()) {
            var copy = MoveFinder.copy(game);
            MoveFinder.finishAuto(copy, 'all');
            if (copy.won) {
                var extra = copy.moves.slice(game.moves.length);
                for (var i = 0; i < extra.length; i++) game.move(extra[i]);
                played = true;
            }
        }
        if (played) Sound.foundation();
    }

    private allOpen(): boolean {
        var stacks = this.cardGame.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            for (var j = 0; j < stacks[i].cards.length; j++) {
                if (!stacks[i].cards[j].open) return false;
            }
        }
        return true;
    }

    private undoMove() {
        if (this.paused || this.celebrating) return false;
        this.stopDemo('');
        var moves = this.cardGame.moves.slice();
        var removed: SolitaireMove[] = [];
        while (moves.length && moves[moves.length - 1].auto) removed.unshift(moves.pop() as SolitaireMove);
        if (!moves.length) return false;
        removed.unshift(moves.pop() as SolitaireMove);
        this.redoStack.push(removed);
        this.cardGame = this.createGame(this.cardGame.type, this.cardGame.number, moves);
        this.markSeen();
        this.updateSession();
        Sound.move();
        this.redraw();
        return false;
    }

    private redoMove() {
        if (this.paused || this.celebrating || !this.redoStack.length) return false;
        this.stopDemo('');
        var group = this.redoStack.pop() as SolitaireMove[];
        this.cardGame = this.createGame(this.cardGame.type, this.cardGame.number, this.cardGame.moves.concat(group));
        this.markSeen();
        this.updateSession();
        Sound.move();
        this.redraw();
        return false;
    }

    private deckIndex(): number {
        var stacks = this.cardGame.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            if (stacks[i].type == 'deck') return i;
        }
        return -1;
    }

    // ---------- hints and demo ----------

    private showHint() {
        if (this.paused || this.celebrating) return false;
        var key = MoveFinder.stateKey(this.cardGame);
        if (key != this.hintKey) {
            this.hints = MoveFinder.hints(this.cardGame);
            this.hintKey = key;
            this.hintIndex = 0;
        }
        if (!this.hints.length) {
            this.noMoreMoves();
            return false;
        }
        var hint = this.hints[this.hintIndex % this.hints.length];
        this.hintIndex++;
        Sound.hint();
        this.highlight(hint.move);
        return false;
    }

    private noMoreMoves(): void {
        var _this = this;
        if (!this.cardGame.moves.length) {
            new AlertDialog(this, 'No moves found.', function () { });
            return;
        }
        new ConfirmDialog(this, 'No more moves. Undo the last move?', function (confirmed: boolean) {
            if (confirmed) _this.undoMove();
        });
    }

    private highlight(move: SolitaireMove): void {
        this.clearHighlight();
        var root = $('#' + this.id);
        var stacks = this.cardGame.getStacks();
        if (move.action == 'move') {
            var first = stacks[move.source].cards.length - move.amount;
            root.find('.stack[data-num="' + move.source + '"]').find('.card[data-num="' + first + '"]').first().addClass('hint');
            this.targetElement(move.target).addClass('hint-target');
        } else {
            this.targetElement(move.stack).addClass('hint-target');
        }
        var _this = this;
        this.hintTimer = setTimeout(function () { _this.clearHighlight(); }, 1600);
    }

    private targetElement(stack: number): JQuery<HTMLElement> {
        var el = $('#' + this.id).find('.stack[data-num="' + stack + '"]');
        var top = el.find('.card.top');
        return top.length ? top.first() : el;
    }

    private clearHighlight(): void {
        if (this.hintTimer) clearTimeout(this.hintTimer);
        this.hintTimer = null;
        $('#' + this.id).find('.hint').removeClass('hint');
        $('#' + this.id).find('.hint-target').removeClass('hint-target');
    }

    private startDemo(): void {
        var _this = this;
        if (this.demoTimer || this.cardGame.won) return;
        if (Store.data.session) Store.data.session.demo = true;
        this.demoSeen = {};
        this.demoSeen[MoveFinder.stateKey(this.cardGame)] = true;
        this.demoTimer = setInterval(function () {
            if (_this.cardGame.won) {
                _this.stopDemo('');
                return;
            }
            var move = MoveFinder.demoMove(_this.cardGame, _this.demoSeen, Store.data.options.autoplay);
            if (!move) {
                _this.stopDemo('The demo found no more moves.');
                return;
            }
            _this.userMove(move, true);
            _this.demoSeen[MoveFinder.stateKey(_this.cardGame)] = true;
        }, 700);
        this.redraw();
    }

    private stopDemo(message: string): void {
        if (!this.demoTimer) return;
        clearInterval(this.demoTimer);
        this.demoTimer = null;
        this.redraw();
        if (message) new AlertDialog(this, message, function () { });
    }

    // ---------- timer and keys ----------

    private tick(): void {
        var s = Store.data.session;
        if (!s || !s.started || s.finished || this.paused || this.cardGame.won) return;
        if (document.hidden) return;
        s.elapsed++;
        if (++this.saveCounter % 5 == 0) Store.save();
        $('#' + this.id + ' .status').html(this.statusText());
    }

    private formatTime(seconds: number | null): string {
        if (seconds === null) return '-';
        var m = Math.floor(seconds / 60);
        var s = seconds % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }

    private statusText(): string {
        var s = Store.data.session;
        var parts = [
            'Score ' + MoveFinder.score(this.cardGame),
            this.formatTime(s ? s.elapsed : 0),
            this.userMoves() + ' moves',
        ];
        var text = parts.join(' &middot; ');
        if (Store.data.players.length > 1 || Store.data.multi) text = Store.player().name + ' &middot; ' + text;
        if (this.demoTimer) text = 'Demo &middot; ' + text;
        return text;
    }

    private keyDown(e: JQuery.KeyDownEvent): boolean {
        if ($(e.target).is('input, textarea')) return true;
        if ($('#' + this.id + ' div.dialog').length) return true;
        var key = (e.key || '').toLowerCase();
        var ctrl = e.ctrlKey || e.metaKey;
        if (ctrl && key == 'z' && !e.shiftKey) { this.undoMove(); return false; }
        if (ctrl && (key == 'y' || (key == 'z' && e.shiftKey))) { this.redoMove(); return false; }
        if (ctrl || e.altKey) return true;
        switch (key) {
            case 'h': this.showHint(); return false;
            case 'p': this.togglePause(); return false;
            case 'n': case 'f2': this.newGame(); return false;
            case 'd': case ' ':
                var deck = this.deckIndex();
                if (deck >= 0) this.userMove(new SolitaireMove('click', deck));
                return false;
            case 'f4': this.showStatistics('game'); return false;
            case 'f7':
                Store.data.options.autoplay = Store.data.options.autoplay == 'off' ? 'safe' : 'off';
                Store.save();
                new AlertDialog(this, 'Autoplay is ' + Store.data.options.autoplay + '.', function () { });
                return false;
            case 'm': this.showMenu(); return false;
        }
        return true;
    }

    private togglePause(): void {
        var _this = this;
        if (this.celebrating) return;
        this.stopDemo('');
        this.paused = true;
        this.redraw();
        new PanelDialog(this, 'Paused', PanelDialog.button('Continue', 'close'), {}, function () {
            _this.paused = false;
            _this.redraw();
        });
    }

    // ---------- drawing ----------

    private drawButton(text: string, title: string, className: string): string {
        var html = '';
        html += '<a title="' + title + '" href="#" style="text-decoration: none; padding: ' + (this.zoom * 5) + 'px ' + (this.zoom * 10) + 'px; color: #8b8"';
        html += 'class="button ' + className + '" ';
        html += 'onMouseOver="this.style.color=\'white\'; this.style.backgroundColor=\'#282\'" ';
        html += 'onMouseOut="this.style.color=\'inherit\'; this.style.backgroundColor=\'inherit\'">';
        html += text + '</a>';
        return html;
    }

    private drawGame(): string {
        var html = '';
        html += '<div style="-webkit-touch-callout: none;-webkit-user-select: none;-khtml-user-select: none;-moz-user-select: none;-ms-user-select: none;';
        html += 'user-select: none; background-color: #060; position: absolute;width: ' + this.width + 'px; height: ' + this.height + 'px;">';
        html += '<div style="margin: ' + (this.zoom * 12) + 'px ' + (this.offsetx + this.zoom * 8) + 'px; color: #8b8; font-weight:bold; ';
        html += 'font-family: Arial, Helvetica, sans-serif; font-size: ' + (this.zoom * 28) + 'px;">';
        if (Store.data.options.counters) {
            html += '<div class="status" style="position:absolute; left:0; width:' + this.width + 'px; text-align:center; pointer-events:none; ';
            html += 'margin-top:' + (this.zoom * 5) + 'px; font-size: ' + (this.zoom * 20) + 'px;">' + this.statusText() + '</div>';
        }
        html += '<div style="float:left; position:relative;">';
        var title = GameCatalog.info(this.cardGame.type).title;
        html += this.drawButton(title + '&nbsp; #' + this.cardGame.number, 'Choose Game Number', 'number') + ' ';
        html += this.drawButton('&nbsp;&#9100;&nbsp;', 'Undo Move (Ctrl+Z)', 'undo') + ' ';
        html += this.drawButton('&nbsp;&#8631;&nbsp;', 'Redo Move (Ctrl+Y)', 'redo') + ' ';
        html += this.drawButton('&nbsp;?&nbsp;', 'Suggest a Move (H)', 'hint') + ' ';
        html += '</div>';
        html += '<div style="float:right; position:relative;">';
        html += this.drawButton('&nbsp;&#9776;&nbsp;', 'Menu (M)', 'menu') + ' ';
        html += this.drawButton('&nbsp;&#8635;&nbsp;', 'Restart Game', 'restart') + ' ';
        html += this.drawButton('&nbsp;&#10006;&nbsp;', 'Exit Game', 'end') + ' ';
        html += '</div></div>';
        var stacks = this.cardGame.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            html += this.drawStack(stacks[i], i);
        }
        html += '</div>';
        return html;
    }

    private drawStack(stack: Stack, num: number): string {
        var classes = ['stack'];
        var html = '';
        if (stack.cards.length == 0) classes.push('empty');
        if (stack.type == 'deck') classes.push('deck');
        if (this.dealing) classes.push('deal-in');
        var pos = this.getPosition(stack.x, stack.y);
        if (this.paused) {
            html += this.addGraphic(pos, 'stack', classes, num);
            html += '</div>';
            return html;
        }
        if (stack.type == 'ace') {
            html += this.addGraphic(pos, 'object-stack', classes, num, this.dealing ? num * 0.04 : 0);
        } else {
            html += this.addGraphic(pos, 'stack', classes, num, this.dealing ? num * 0.04 : 0);
        }
        var dx = 0, dy = 0;
        for (var i = 0; i < stack.cards.length; i++) {
            var card = stack.cards[i];
            var drag = i + stack.maxdrag >= stack.cards.length;
            var top = i == stack.cards.length - 1;
            html += this.drawCard(dx, dy, card, drag, top, i, stack.type != 'deck');
            if (card.open) {
                dx = stack.openx;
                dy = stack.openy;
            } else {
                dx = stack.closedx;
                dy = stack.closedy;
            }
        }
        for (var i = 0; i < stack.cards.length; i++) {
            html += '</div>';
        }
        html += '</div>';
        return html;
    }

    private cardId(card: PlayingCard): number {
        var c = card as any;
        if (!c._id) c._id = ++SolitairePlayer.cardIds;
        return c._id;
    }

    // remember which cards are open, so only cards that turn over get the flip animation
    private markSeen(): void {
        var stacks = this.cardGame.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            for (var j = 0; j < stacks[i].cards.length; j++) {
                (stacks[i].cards[j] as any)._seen = stacks[i].cards[j].open;
            }
        }
    }

    private drawCard(x: number, y: number, card: PlayingCard, drag: boolean, top: boolean, num: number, peekable: boolean): string {
        var classes = ['card'];
        var html = '';
        var c = card as any;
        if (top) classes.push('top');
        var id = this.cardId(card);
        if (card.open) {
            if (drag) classes.push('drag');
            classes.push('open');
            if (!c._seen && !this.dealing) classes.push('flip-in');
            c._seen = true;
            html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num, 0, id);
        } else {
            c._seen = false;
            classes.push('closed');
            if (this.peek && peekable) {
                classes.push('peek');
                html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num, 0, id);
            } else {
                html += this.addGraphic(this.getCardPosition(x, y), 'closed', classes, num, 0, id);
            }
        }
        return html;
    }

    private getPosition(x: number, y: number): Rectangle {
        var round = function (val: number, precision: number): number {
            var p = Math.pow(10, precision);
            return Math.round(p * val) / p;
        }
        var mx = 40 * this.zoom; // horizontal stack spacing
        var my = 50 * this.zoom; // vertical stack spacing
        var w = 150 * this.zoom; // card width
        var h = 210 * this.zoom; // card height
        var ox = this.offsetx; // x offset
        var oy = 65 * this.zoom; // y offset
        var x = ox + round(mx / 2 + x * (w + mx), 2);
        var y = oy + round(my / 2 + y * (h + my), 2);
        var r = x + w + mx / 2;
        var b = y + h + my / 2;
        this.measured.x = x;
        this.measured.y = y;
        if (r > this.measured.w) this.measured.w = r;
        if (b > this.measured.h) this.measured.h = b;
        return new Rectangle(x, y, w, h);
    }

    private getCardPosition(x: number, y: number): Rectangle {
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
        if (r > this.measured.w) this.measured.w = r;
        if (b > this.measured.h) this.measured.h = b;
        return new Rectangle(x, y, w, h);
    }

    private addGraphic(pos: Rectangle, name: string, classes: string[], num: number, delay: number = 0, id: number = 0) {
        var html = '';
        html += '<div style="left:' + pos.x + 'px;top:' + pos.y + 'px;';
        if (delay) html += 'animation-delay:' + delay.toFixed(2) + 's;';
        html += 'position:absolute;" data-num="' + num + '" ';
        if (id) html += 'data-id="' + id + '" ';
        html += 'class="' + classes.join(' ') + '">';
        if (name == 'stack' || name == 'object-stack') {
            html += '<svg role="img" viewBox="0,0,150,200" preserveAspectRatio="none" ';
            html += 'width="' + pos.w + '" height="' + pos.h + '">';
            html += '<use xlink:href="' + this.spritesUrl + '#' + name + '"/></svg>';
        } else {
            var file = name == 'closed' ? 'back-red' : name;
            html += '<img src="' + this.cardsUrl + file + '.svg" alt="" draggable="false" ';
            html += 'width="' + pos.w + '" height="' + pos.h + '">';
        }
        return html;
    }

    private bestDropTarget(card: HTMLElement, source: number): any {
        var left = $(card).offset()!.left;
        var top = $(card).offset()!.top;
        var cards = $('.stack.empty,.card.open.top');
        var bestTarget = -1;
        var bestDistance = -1;
        for (var i = 0; i < cards.length; i++) {
            var c = $(cards[i]);
            var target = parseInt(c.parents('.stack').addBack('.stack').attr('data-num') as string);
            if (target == source) continue;
            if (left < c.offset()!.left - c.width()!) continue;
            if (left > c.offset()!.left + c.width()!) continue;
            if (top < c.offset()!.top - c.height()!) continue;
            if (top > c.offset()!.top + c.height()!) continue;
            var dx = c.offset()!.left - $(card).offset()!.left;
            var dy = c.offset()!.top - $(card).offset()!.top;
            var distance = Math.sqrt(dx * dx + dy * dy);
            if (bestDistance < 0 || distance < bestDistance) {
                bestTarget = target;
                bestDistance = distance;
            }
        }
        return bestTarget;
    }

    private dropCards(e: any, ui: any) {
        var amount = ui.draggable.find(".card").length + 1;
        var source = ui.draggable.parents('.stack').attr('data-num');
        var target = $(e.target).parents('.stack').addBack('.stack').attr('data-num');
        var bestTarget = this.bestDropTarget(ui.draggable, source);
        if (target == bestTarget) {
            this.userMove(new SolitaireMove('move', 0, parseInt(source), amount, parseInt(bestTarget)));
        }
    }

    public clickCard(e: any) {
        var stack = parseInt($(e.currentTarget).parents('.stack').addBack('.stack').attr('data-num') as string);
        this.userMove(new SolitaireMove('click', stack));
        return false;
    }

    private doubleClickCard(e: any) {
        var target = e.currentTarget as EventTarget;
        if (parseInt($(target).attr('data-click') || '') == 1) {
            var stack = parseInt($(target).parents('.stack').addBack('.stack').attr('data-num') as string);
            this.userMove(new SolitaireMove('doubleClick', stack));
            $(target).attr('data-click', 0);
        } else {
            $(target).attr('data-click', 1);
            setTimeout(function () { $(target).attr('data-click', 0); }, 250);
        }
        return false;
    }

    // ---------- dialogs ----------

    private chooseGameNumber() {
        var _this = this;
        var title = GameCatalog.info(this.cardGame.type).title;
        new PromptDialog(this, title + ', game', "" + this.cardGame.number, function (number: string) {
            if (number.length && !isNaN(parseInt(number))) {
                _this.setGame(_this.createGame(_this.cardGame.type, Math.abs(parseInt(number))));
            }
        });
        return false;
    }

    private restartGame() {
        var _this = this;
        var restart = function () {
            var s = Store.data.session;
            _this.setGame(_this.createGame(_this.cardGame.type, _this.cardGame.number), s ? s.daily : '');
        };
        if (!Store.data.options.confirm) {
            restart();
            return false;
        }
        new ConfirmDialog(this, 'Are you sure you want to restart?', function (confirmed: boolean) {
            if (confirmed) restart();
        });
        return false;
    }

    private endGame() {
        var _this = this;
        if (!Store.data.options.confirm) {
            document.location = _this.returnUrl;
            return false;
        }
        new ConfirmDialog(this, 'Are you sure you want to quit?', function (confirmed: boolean) {
            if (!confirmed) return;
            Store.save();
            document.location = _this.returnUrl;
        });
        return false;
    }

    private showMenu() {
        var _this = this;
        var b = PanelDialog.button;
        var fs = (document.documentElement as any).requestFullscreen ? b('Full screen', 'fullscreen') : '';
        var html = '';
        html += '<div>' + b('Select game', 'games') + b('Solitaire of the day', 'daily') + b('Random game', 'random') + b('New game (N)', 'new') + b('Game number', 'number') + '</div>';
        html += '<div>' + b('Undo', 'undo') + b('Redo', 'redo') + b('Hint (H)', 'hint') + b('Demo', 'demo', '', 'The computer plays; this game will not count') + b('Pause (P)', 'pause') + '</div>';
        html += '<div>' + b('Set bookmark', 'bookmark') + b('Go to bookmark', 'goto') + b('Show hidden cards', 'peek') + b('Card counter', 'counter') + '</div>';
        html += '<div>' + b('Statistics', 'stats') + b('Players', 'players') + b('Options', 'options') + fs + '</div>';
        html += '<div class="dlg-small" style="margin-top:1em;">Keys: Ctrl+Z undo, Ctrl+Y redo, H hint, D deal, N new game, P pause, F4 statistics, F7 autoplay, M menu</div>';
        new PanelDialog(this, 'Menu', html, {
            games: function () { setTimeout(function () { _this.showGames(); }, 0); },
            daily: function () { setTimeout(function () { _this.showDaily(0); }, 0); },
            random: function () { setTimeout(function () { _this.randomGame(false); }, 0); },
            new: function () { setTimeout(function () { _this.newGame(); }, 0); },
            number: function () { setTimeout(function () { _this.chooseGameNumber(); }, 0); },
            undo: function () { setTimeout(function () { _this.undoMove(); }, 0); },
            redo: function () { setTimeout(function () { _this.redoMove(); }, 0); },
            hint: function () { setTimeout(function () { _this.showHint(); }, 0); },
            demo: function () { setTimeout(function () { _this.startDemo(); }, 0); },
            pause: function () { setTimeout(function () { _this.togglePause(); }, 0); },
            bookmark: function () { setTimeout(function () { _this.setBookmark(); }, 0); },
            goto: function () { setTimeout(function () { _this.gotoBookmark(); }, 0); },
            peek: function () { setTimeout(function () { _this.showHidden(); }, 0); },
            counter: function () { setTimeout(function () { _this.showCardCounter(); }, 0); },
            stats: function () { setTimeout(function () { _this.showStatistics('game'); }, 0); },
            players: function () { setTimeout(function () { _this.showPlayers(); }, 0); },
            options: function () { setTimeout(function () { _this.showOptions(); }, 0); },
            fullscreen: function () { _this.toggleFullScreen(); },
        });
        return false;
    }

    private randomGame(favorites: boolean): void {
        var list = favorites ? Store.data.favorites.slice() : GameCatalog.games.map(function (g) { return g.type; });
        if (!list.length) {
            new AlertDialog(this, 'You have no favorites yet.', function () { });
            return;
        }
        this.newGame(list[Math.floor(Math.random() * list.length)]);
    }

    private showGames(): void {
        var _this = this;
        var render = function (): string {
            var html = '<table class="dlg-table" style="width:100%;">';
            html += '<tr><th></th><th>Game</th><th class="num">Won</th><th class="num">Played</th><th>Medal</th></tr>';
            for (var i = 0; i < GameCatalog.games.length; i++) {
                var g = GameCatalog.games[i];
                var s = Store.stats(Store.data.player, g.type);
                var star = Store.isFavorite(g.type) ? '&#9733;' : '&#9734;';
                html += '<tr><td><a href="#" class="dlg-button" data-action="fav" data-value="' + g.type + '" title="Favorite">' + star + '</a></td>';
                html += '<td><a href="#" class="dlg-button" data-action="play" data-value="' + g.type + '">' + g.title + '</a></td>';
                html += '<td class="num">' + s.won + '</td><td class="num">' + s.played + '</td><td>' + _this.medal(g.type, s.won) + '</td></tr>';
            }
            html += '</table><div style="margin-top:0.5em;">' + PanelDialog.button('Random game', 'random') + PanelDialog.button('Random favorite', 'randomfav') + PanelDialog.button('Close', 'close') + '</div>';
            return html;
        };
        var dialog = new PanelDialog(this, 'Select a game', render(), {
            fav: function (el) {
                Store.toggleFavorite(el.attr('data-value') as string);
                dialog.body.find('.panel-content').html(render());
                return true;
            },
            play: function (el) { var t = el.attr('data-value') as string; setTimeout(function () { _this.newGame(t); }, 0); },
            random: function () { setTimeout(function () { _this.randomGame(false); }, 0); },
            randomfav: function () { setTimeout(function () { _this.randomGame(true); }, 0); },
        });
    }

    // the same game for everybody on a day
    private dailyGame(date: string): { type: string, number: number } {
        var h = 2166136261;
        for (var i = 0; i < date.length; i++) {
            h ^= date.charCodeAt(i);
            h = (h * 16777619) >>> 0;
        }
        var games = GameCatalog.games;
        return { type: games[h % games.length].type, number: Math.floor(h / games.length) % 1000000 };
    }

    private showDaily(monthOffset: number): void {
        var _this = this;
        var offset = monthOffset;
        var render = function (): string {
            var now = new Date();
            var first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
            var days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
            var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            var html = '<div>' + PanelDialog.button('&lsaquo;', 'prev') + ' ' + months[first.getMonth()] + ' ' + first.getFullYear() + ' ' + PanelDialog.button('&rsaquo;', 'next') + '</div>';
            html += '<table class="cal dlg-small"><tr><th>Mo</th><th>Tu</th><th>We</th><th>Th</th><th>Fr</th><th>Sa</th><th>Su</th></tr><tr>';
            var lead = (first.getDay() + 6) % 7;
            for (var i = 0; i < lead; i++) html += '<td></td>';
            var today = Store.today();
            for (var d = 1; d <= days; d++) {
                var date = Store.dateString(new Date(first.getFullYear(), first.getMonth(), d));
                var result = Store.dailyResult(Store.data.player, date);
                var g = _this.dailyGame(date);
                var cls = result + (date == today ? ' today' : '');
                html += '<td><a href="#" class="' + cls + '" data-action="play" data-value="' + date + '" title="' + GameCatalog.info(g.type).title + ' #' + g.number + '">' + d + '</a></td>';
                if ((lead + d) % 7 == 0 && d < days) html += '</tr><tr>';
            }
            html += '</tr></table>';
            var g2 = _this.dailyGame(today);
            html += '<div class="dlg-small">Today: ' + GameCatalog.info(g2.type).title + ' #' + g2.number + '. Green: won, red: played and not won yet.</div>';
            html += '<div style="margin-top:0.5em;">' + PanelDialog.button("Play today's game", 'play', today) + PanelDialog.button('Close', 'close') + '</div>';
            return html;
        };
        var dialog = new PanelDialog(this, 'Solitaire of the day', render(), {
            prev: function () { offset--; dialog.body.find('.panel-content').html(render()); return true; },
            next: function () { offset++; dialog.body.find('.panel-content').html(render()); return true; },
            play: function (el) {
                var date = el.attr('data-value') as string;
                var g = _this.dailyGame(date);
                setTimeout(function () { _this.setGame(_this.createGame(g.type, g.number), date); }, 0);
            },
        });
    }

    private setBookmark(): void {
        var s = Store.data.session;
        Store.data.bookmark = { key: s ? s.key : this.gameKey(this.cardGame), hash: this.cardGame.toHashString() };
        Store.save();
        new AlertDialog(this, 'Bookmark set.', function () { });
    }

    private gotoBookmark(): void {
        var b = Store.data.bookmark;
        if (!b || b.key != this.gameKey(this.cardGame)) {
            new AlertDialog(this, 'There is no bookmark in this game.', function () { });
            return;
        }
        this.stopDemo('');
        this.cardGame = this.createGameFromString(b.hash);
        this.redoStack = [];
        this.markSeen();
        this.updateSession();
        this.redraw();
    }

    private showHidden(): void {
        var _this = this;
        this.peek = true;
        this.redraw();
        setTimeout(function () {
            _this.peek = false;
            _this.redraw();
        }, 2500);
    }

    private showCardCounter(): void {
        var where = MoveFinder.cardLocations(this.cardGame);
        var suits = ['clubs', 'diamonds', 'hearts', 'spades'];
        var symbols: { [s: string]: string } = { clubs: '&clubs;', diamonds: '<span style="color:#f66">&diams;</span>', hearts: '<span style="color:#f66">&hearts;</span>', spades: '&spades;' };
        var ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        var html = '<table class="dlg-table dlg-small"><tr><th></th>';
        for (var r = 0; r < 13; r++) html += '<th>' + ranks[r] + '</th>';
        html += '</tr>';
        for (var s = 0; s < 4; s++) {
            html += '<tr><td>' + symbols[suits[s]] + '</td>';
            for (var r = 0; r < 13; r++) {
                var list = where[suits[s] + '-' + (r + 1)] || [];
                html += '<td>' + (list.length ? list.join('') : '&ndash;') + '</td>';
            }
            html += '</tr>';
        }
        html += '</table><div class="dlg-small">F: on a foundation, O: open, H: face down, S: in the stock</div>';
        html += '<div style="margin-top:0.5em;">' + PanelDialog.button('Close', 'close') + '</div>';
        new PanelDialog(this, 'Card counter', html, {});
    }

    private medal(type: string, won: number): string {
        var levels = GameCatalog.medalLevels(type);
        var best = '';
        for (var i = 0; i < levels.length; i++) {
            if (won >= levels[i]) best = GameCatalog.medals[i];
        }
        return best || '&ndash;';
    }

    private winGraph(history: string): string {
        var list = history.slice(-200);
        if (list.length < 2) return '<div class="dlg-small">Play at least two games to see the graph.</div>';
        var w = 600, h = 160, won = 0, points: string[] = [];
        for (var i = 0; i < list.length; i++) {
            if (list.charAt(i) == 'W') won++;
            var x = 30 + i * (w - 40) / (list.length - 1);
            var y = 10 + (h - 30) * (1 - won / (i + 1));
            points.push(x.toFixed(1) + ',' + y.toFixed(1));
        }
        var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; max-width:' + w + 'px; background:#050;">';
        var grid = [0, 50, 100];
        for (var g = 0; g < grid.length; g++) {
            var gy = 10 + (h - 30) * (1 - grid[g] / 100);
            svg += '<line x1="30" x2="' + (w - 10) + '" y1="' + gy + '" y2="' + gy + '" stroke="#383"/>';
            svg += '<text x="2" y="' + (gy + 4) + '" fill="#8b8" font-size="11">' + grid[g] + '%</text>';
        }
        svg += '<polyline fill="none" stroke="#ff6" stroke-width="2" points="' + points.join(' ') + '"/>';
        svg += '<text x="30" y="' + (h - 4) + '" fill="#8b8" font-size="11">winning percentage over the last ' + list.length + ' games</text>';
        svg += '</svg>';
        return svg;
    }

    private percent(s: GameStats): string {
        return s.played ? Math.round(100 * s.won / s.played) + '%' : '-';
    }

    private showStatistics(tab: string): void {
        var _this = this;
        var current = tab;
        var player = Store.data.player;
        var type = this.cardGame.type;
        var render = function (): string {
            var tabs = [['game', 'This game'], ['all', 'All games'], ['players', 'Players'], ['hiscores', 'High scores'], ['medals', 'Achievements']];
            var html = '<div>';
            for (var i = 0; i < tabs.length; i++) {
                html += '<a href="#" class="dlg-button' + (tabs[i][0] == current ? ' on' : '') + '" data-action="tab" data-value="' + tabs[i][0] + '">' + tabs[i][1] + '</a>';
            }
            html += '</div><div class="dlg-small" style="margin-top:0.5em;">';
            if (current == 'game') {
                var s = Store.stats(player, type);
                html += '<b>' + GameCatalog.info(type).title + '</b>, ' + Store.playerName(player) + '<table class="dlg-table">';
                var rows = [
                    ['Played', s.played], ['Won', s.won], ['Lost', s.lost], ['Won %', _this.percent(s)],
                    ['Current streak', s.streak > 0 ? s.streak + ' won' : (s.streak < 0 ? (-s.streak) + ' lost' : '-')],
                    ['Longest winning streak', s.bestStreak], ['Longest losing streak', s.worstStreak],
                    ['Best score', s.bestScore === null ? '-' : s.bestScore], ['Total score', s.totalScore],
                    ['Best time', _this.formatTime(s.bestTime)], ['Fewest moves', s.fewestMoves === null ? '-' : s.fewestMoves],
                    ['Medal', _this.medal(type, s.won)],
                ];
                for (var i = 0; i < rows.length; i++) html += '<tr><td>' + rows[i][0] + '</td><td class="num">' + rows[i][1] + '</td></tr>';
                html += '</table>' + _this.winGraph(s.history);
            } else if (current == 'all') {
                html += '<table class="dlg-table"><tr><th>Game</th><th class="num">Played</th><th class="num">Won</th><th class="num">%</th><th class="num">Streak</th><th class="num">Best</th><th class="num">Time</th></tr>';
                for (var i = 0; i < GameCatalog.games.length; i++) {
                    var g = GameCatalog.games[i];
                    var s = Store.stats(player, g.type);
                    html += '<tr><td>' + g.title + '</td><td class="num">' + s.played + '</td><td class="num">' + s.won + '</td><td class="num">' + _this.percent(s) + '</td>';
                    html += '<td class="num">' + s.bestStreak + '</td><td class="num">' + (s.bestScore === null ? '-' : s.bestScore) + '</td><td class="num">' + _this.formatTime(s.bestTime) + '</td></tr>';
                }
                html += '</table>';
            } else if (current == 'players') {
                html += '<table class="dlg-table"><tr><th>Player</th><th class="num">Played</th><th class="num">Won</th><th class="num">Overall score</th></tr>';
                for (var i = 0; i < Store.data.players.length; i++) {
                    var p = Store.data.players[i];
                    var played = 0, won = 0;
                    var all = Store.data.stats[p.id] || {};
                    for (var t in all) { played += all[t].played; won += all[t].won; }
                    html += '<tr><td>' + _this.escape(p.name) + '</td><td class="num">' + played + '</td><td class="num">' + won + '</td><td class="num">' + Store.overallScore(p.id) + '</td></tr>';
                }
                html += '</table><div>The overall score is the sum of the best scores of all games.</div>';
            } else if (current == 'hiscores') {
                var list = Store.data.hiscores;
                if (!list.length) html += 'No games won yet.';
                else {
                    html += '<table class="dlg-table"><tr><th>#</th><th>Player</th><th>Game</th><th class="num">Score</th><th class="num">Time</th><th class="num">Moves</th><th>Date</th></tr>';
                    for (var i = 0; i < list.length; i++) {
                        var hs = list[i];
                        html += '<tr><td>' + (i + 1) + '</td><td>' + _this.escape(Store.playerName(hs.player)) + '</td><td>' + GameCatalog.info(hs.type).title + ' #' + hs.number + '</td>';
                        html += '<td class="num">' + hs.score + '</td><td class="num">' + _this.formatTime(hs.time) + '</td><td class="num">' + hs.moves + '</td><td>' + hs.date + '</td></tr>';
                    }
                    html += '</table>';
                }
            } else {
                html += '<table class="dlg-table"><tr><th>Game</th><th class="num">Won</th>';
                for (var m = 0; m < GameCatalog.medals.length; m++) html += '<th class="num">' + GameCatalog.medals[m] + '</th>';
                html += '</tr>';
                for (var i = 0; i < GameCatalog.games.length; i++) {
                    var g = GameCatalog.games[i];
                    var s = Store.stats(player, g.type);
                    var levels = GameCatalog.medalLevels(g.type);
                    html += '<tr><td>' + g.title + '</td><td class="num">' + s.won + '</td>';
                    for (var m = 0; m < levels.length; m++) {
                        html += '<td class="num" style="' + (s.won >= levels[m] ? 'color:#ff6;' : '') + '">' + levels[m] + '</td>';
                    }
                    html += '</tr>';
                }
                html += '</table><div>Wins needed for each medal; easier games need more wins.</div>';
            }
            html += '</div><div style="margin-top:0.5em;">' + PanelDialog.button('Clear my statistics', 'clear') + PanelDialog.button('Close', 'close') + '</div>';
            return html;
        };
        var dialog = new PanelDialog(this, 'Statistics', render(), {
            tab: function (el) { current = el.attr('data-value') as string; dialog.body.find('.panel-content').html(render()); return true; },
            clear: function () {
                setTimeout(function () {
                    new ConfirmDialog(_this, 'Clear all statistics of ' + _this.escape(Store.player().name) + '?', function (ok: boolean) {
                        if (ok) Store.clearStats(Store.data.player);
                    });
                }, 0);
            },
        });
    }

    private escape(s: string): string {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    private showPlayers(): void {
        var _this = this;
        var render = function (): string {
            var html = '<table class="dlg-table">';
            for (var i = 0; i < Store.data.players.length; i++) {
                var p = Store.data.players[i];
                var on = p.id == Store.data.player;
                html += '<tr><td><a href="#" class="dlg-button' + (on ? ' on' : '') + '" data-action="select" data-value="' + p.id + '">' + _this.escape(p.name) + '</a></td>';
                html += '<td>' + PanelDialog.button('Rename', 'rename', p.id) + (Store.data.players.length > 1 ? PanelDialog.button('Delete', 'delete', p.id) : '') + '</td></tr>';
            }
            html += '</table><div style="margin-top:0.5em;">' + PanelDialog.button('Add player', 'add');
            html += '<a href="#" class="dlg-button' + (Store.data.multi ? ' on' : '') + '" data-action="multi" title="Players take turns, one game each">Multi-player mode: ' + (Store.data.multi ? 'on' : 'off') + '</a>';
            html += PanelDialog.button('Close', 'close') + '</div>';
            html += '<div class="dlg-small">Each player has their own statistics. In multi-player mode the next player takes over after every game.</div>';
            return html;
        };
        var dialog = new PanelDialog(this, 'Players', render(), {
            select: function (el) {
                var id = el.attr('data-value') as string;
                if (id == Store.data.player) return true;
                setTimeout(function () { _this.switchPlayer(id); }, 0);
            },
            rename: function (el) {
                var id = el.attr('data-value') as string;
                setTimeout(function () {
                    new PromptDialog(_this, 'Name: ', Store.playerName(id), function (name: string) {
                        name = (name || '').trim();
                        for (var i = 0; i < Store.data.players.length; i++) {
                            if (Store.data.players[i].id == id && name) Store.data.players[i].name = name.slice(0, 30);
                        }
                        Store.save();
                        setTimeout(function () { _this.showPlayers(); }, 0);
                    });
                }, 0);
            },
            delete: function (el) {
                var id = el.attr('data-value') as string;
                setTimeout(function () {
                    new ConfirmDialog(_this, 'Delete ' + _this.escape(Store.playerName(id)) + ' and their statistics?', function (ok: boolean) {
                        if (ok) {
                            var wasCurrent = id == Store.data.player;
                            Store.removePlayer(id);
                            if (wasCurrent) _this.switchPlayer(Store.data.player);
                        }
                        setTimeout(function () { _this.showPlayers(); }, 0);
                    });
                }, 0);
            },
            add: function () {
                setTimeout(function () {
                    new PromptDialog(_this, 'Name: ', 'Player ' + (Store.data.players.length + 1), function (name: string) {
                        name = (name || '').trim();
                        if (name) Store.addPlayer(name.slice(0, 30));
                        setTimeout(function () { _this.showPlayers(); }, 0);
                    });
                }, 0);
            },
            multi: function () {
                Store.data.multi = !Store.data.multi;
                Store.save();
                dialog.body.find('.panel-content').html(render());
                _this.redraw();
                return true;
            },
        });
    }

    // the unfinished game of the old player counts as lost, the new player starts a new deal
    private switchPlayer(id: string): void {
        this.abandonSession();
        Store.data.player = id;
        Store.save();
        Store.data.session = null;
        this.newGame();
    }

    private showOptions(): void {
        var _this = this;
        var render = function (): string {
            var o = Store.data.options;
            var row = function (label: string, action: string, value: string, on: boolean) {
                return '<tr><td>' + label + '</td><td><a href="#" class="dlg-button' + (on ? ' on' : '') + '" data-action="' + action + '">' + value + '</a></td></tr>';
            };
            var auto: { [k: string]: string } = { off: 'off', safe: 'when safe', all: 'always' };
            var html = '<table class="dlg-table">';
            html += row('Move cards to the foundations automatically', 'autoplay', auto[o.autoplay], o.autoplay != 'off');
            html += row('Turn face down cards automatically', 'autoflip', o.autoflip ? 'on' : 'off', o.autoflip);
            html += row('Sounds', 'sound', o.sound ? 'on' : 'off', o.sound);
            html += row('Card animations (flip, slide, tilt)', 'effects', o.effects ? 'on' : 'off', o.effects);
            html += row('Winning animation', 'animation', o.animation ? o.animation + ' seconds' : 'off', o.animation > 0);
            html += row('Show score, time and moves', 'counters', o.counters ? 'on' : 'off', o.counters);
            html += row('Ask before restart and quit', 'confirm', o.confirm ? 'on' : 'off', o.confirm);
            html += '</table><div style="margin-top:0.5em;">' + PanelDialog.button('Close', 'close') + '</div>';
            return html;
        };
        var update = function () {
            Store.save();
            Sound.enabled = Store.data.options.sound;
            dialog.body.find('.panel-content').html(render());
            return true;
        };
        var o = Store.data.options;
        var dialog = new PanelDialog(this, 'Options', render(), {
            autoplay: function () { o.autoplay = o.autoplay == 'off' ? 'safe' : (o.autoplay == 'safe' ? 'all' : 'off'); return update(); },
            autoflip: function () { o.autoflip = !o.autoflip; return update(); },
            sound: function () { o.sound = !o.sound; return update(); },
            effects: function () { o.effects = !o.effects; return update(); },
            animation: function () { var steps = [0, 4, 8, 15]; o.animation = steps[(steps.indexOf(o.animation) + 1) % steps.length]; return update(); },
            counters: function () { o.counters = !o.counters; return update(); },
            confirm: function () { o.confirm = !o.confirm; return update(); },
        }, function () {
            _this.runAuto();
            _this.updateSession();
            _this.redraw();
        });
    }

    // ---------- winning ----------

    private celebrate(): void {
        var _this = this;
        var s = Store.data.session;
        var next = '';
        var counted = false;
        if (s && !s.finished) {
            s.finished = true;
            this.updateSession();
            if (!s.demo) {
                Store.record(s.player, this.cardGame.type, this.cardGame.number, true, s.score, s.elapsed, s.moves);
                if (s.daily) Store.setDailyResult(s.player, s.daily, 'won');
                counted = true;
                if (Store.data.multi) next = Store.nextPlayer().name;
            }
            Store.save();
        }
        this.celebrating = true;
        Sound.win();
        var message = function () {
            var text = 'Congratulations, you\'ve won!';
            if (s) {
                text += '<div class="dlg-small">Score ' + s.score + ', time ' + _this.formatTime(s.elapsed) + ', ' + s.moves + ' moves.';
                if (counted) {
                    var st = Store.stats(s.player, _this.cardGame.type);
                    text += ' Won ' + st.won + ' of ' + st.played + ' (' + _this.percent(st) + '), medal: ' + _this.medal(_this.cardGame.type, st.won) + '.';
                } else if (s.demo) {
                    text += ' The demo played, so this game does not count.';
                }
                if (next) text += '<br>' + _this.escape(next) + ' is next.';
                text += '</div>';
            }
            new AlertDialog(_this, text, function () {
                _this.celebrating = false;
                Store.data.session = null;
                _this.newGame();
            });
        };
        var seconds = Store.data.options.animation;
        if (!seconds) {
            message();
            return;
        }
        var cards: FlyingCard[] = [];
        var stacks = this.cardGame.getStacks();
        var root = $('#' + this.id);
        for (var i = 0; i < stacks.length; i++) {
            if (!stacks[i].foundation) continue;
            var el = root.find('.stack[data-num="' + i + '"]');
            if (!el.length) continue;
            var off = el.offset()!;
            var rootOff = root.offset()!;
            for (var j = 0; j < stacks[i].cards.length; j++) {
                var c = stacks[i].cards[j];
                cards.push({ src: this.cardsUrl + c.suit + '-' + c.rank + '.svg', x: off.left - rootOff.left, y: off.top - rootOff.top, w: el.width()!, h: el.height()! });
            }
        }
        new WinAnimation(document.getElementById(this.id) as HTMLElement, cards, seconds, message);
    }

    // ---------- window ----------

    private resizeGame() {
        var _this = this;
        var e = document.activeElement;
        if (e && e.nodeName.toLowerCase() != 'input') {
            clearTimeout(this.resizeTimer);
            _this.resizeTimer = setTimeout(function () {
                _this.delayedResizeGame();
            }, 250);
        } else {
            if (this.isFullScreen()) {
                this.toggleFullScreen();
            }
        }
    }

    private isFullScreen(): boolean {
        return window.document.fullscreenElement ? true : false;
    }

    private toggleFullScreen(): boolean {
        var doc = window.document;
        var docEl = doc.documentElement;
        if (!this.isFullScreen()) {
            if ((docEl as any).requestFullscreen) docEl.requestFullscreen.call(docEl);
        } else {
            if ((doc as any).exitFullscreen) doc.exitFullscreen.call(doc);
        }
        return false;
    }

    private delayedResizeGame() {
        this.width = $(window).width()!
        this.height = $(window).height()!;
        this.redraw();
    }

    // remember where every card is, so moved cards can slide from there
    private cardOffsets(): { [id: string]: { left: number, top: number } } {
        var result: { [id: string]: { left: number, top: number } } = {};
        $('#' + this.id + ' .card[data-id]').each(function () {
            var o = $(this).offset();
            if (o) result[$(this).attr('data-id') as string] = { left: o.left, top: o.top };
        });
        return result;
    }

    // slide moved cards from their old place (FLIP: first, last, invert, play)
    private slideCards(before: { [id: string]: { left: number, top: number } }): void {
        var moved: { [id: string]: string } = {};
        $('#' + this.id + ' .card[data-id]').each(function () {
            var el = $(this);
            var id = el.attr('data-id') as string;
            var old = before[id];
            var now = el.offset();
            if (!old || !now) return;
            var dx = old.left - now.left;
            var dy = old.top - now.top;
            if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
            var delta = Math.round(dx) + ',' + Math.round(dy);
            moved[id] = delta;
            // a card inside a card that moves the same way already moves with its parent
            var parent = el.parent().closest('.card[data-id]');
            if (parent.length && moved[parent.attr('data-id') as string] == delta) return;
            var node = this as HTMLElement;
            node.style.transition = 'none';
            node.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
            node.style.zIndex = '50';
            node.getBoundingClientRect();
            node.style.transition = 'transform 0.22s ease-out';
            node.style.transform = '';
            setTimeout(function () {
                node.style.zIndex = '';
                node.style.transition = '';
            }, 240);
        });
    }

    private redraw(): void {
        var _this = this;
        this.clearHighlight();
        this.updating = true;
        history.replaceState(null, '', '#' + this.cardGame.toHashString());
        window.setTimeout(function () {
            _this.updating = false;
        }, 0);
        var effects = Store.data.options.effects;
        var before = effects ? this.cardOffsets() : {};
        var dealing = this.dealing;
        this.zoom = 1;
        this.offsetx = 0;
        this.measured = { x: 0, y: 0, w: 0, h: 0 };
        this.drawGame();
        this.zoom = Math.min(this.width / (this.measured.w - this.offsetx), this.height / this.measured.h);
        this.offsetx = Math.max(0, (this.width - this.measured.w * this.zoom) / 2);
        var idElement = document.querySelector("#" + this.id) as HTMLElement;
        $(idElement).toggleClass('fx', effects);
        // keep an open dialog (a redraw after a resize must not close it)
        var dialog = $(idElement).find('div.dialog').detach();
        idElement.innerHTML = this.drawGame();
        if (dialog.length) $(idElement).find('div:first').prepend(dialog);
        this.dealing = false;
        if (effects && !dealing) this.slideCards(before);
        var click = this.click;
        if (!this.paused && !this.demoTimer && !this.celebrating) {
            $('.card.drag').draggable({ revert: true, scroll: false, revertDuration: 100 });
            $('.card.open.top').on(click, this.doubleClickCard.bind(this));
            $('.stack.empty,.card.open.top').droppable({ tolerance: "touch", drop: this.dropCards.bind(this) });
            $('.stack.empty,.card.closed.top').on(click, this.clickCard.bind(this));
            $('.stack.deck,.card.closed.top').css('cursor', 'pointer');
        }
        $('.button.number').on(click, this.chooseGameNumber.bind(this));
        $('.button.undo').on(click, this.undoMove.bind(this));
        $('.button.redo').on(click, this.redoMove.bind(this));
        $('.button.hint').on(click, this.showHint.bind(this));
        $('.button.menu').on(click, this.showMenu.bind(this));
        $('.button.restart').on(click, this.restartGame.bind(this));
        $('.button.end').on(click, this.endGame.bind(this));
        if (this.cardGame.won && !this.celebrating) {
            if (this.demoTimer) {
                clearInterval(this.demoTimer);
                this.demoTimer = null;
            }
            setTimeout(function () { _this.celebrate(); }, effects ? 300 : 0);
        }
    }
}
