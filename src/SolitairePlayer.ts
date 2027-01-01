import { Rectangle } from "./Rectangle.js";
import { PlayingCard } from "./PlayingCard.js";
import { AlertDialog } from "./Dialogs/AlertDialog.js";
import { PromptDialog } from "./Dialogs/PromptDialog.js";
import { ConfirmDialog } from "./Dialogs/ConfirmDialog.js";
import { PanelDialog } from "./Dialogs/PanelDialog.js";
import { SolitaireMove } from "./SolitaireMove.js";
import { SolitaireGame } from "./SolitaireGame.js";
import { GameCatalog, GameInfo } from "./GameCatalog.js";
import { MoveFinder, Hint } from "./MoveFinder.js";
import { Store, GameStats } from "./Store.js";
import { Sound } from "./Sound.js";
import { Styles } from "./Styles.js";
import { WinAnimation } from "./WinAnimation.js";
import { Stack } from "./Stack.js";
import { Rules } from "./Rules.js";
import { Daily } from "./Daily.js";
import { Winnable } from "./Winnable.js";
import { I18n, t } from "./I18n.js";
import { CardImages } from "./CardImages.js";

export class SolitairePlayer {

    public id: string;
    public zoom = 2;

    private offsetx = 0;
    private measured = new Rectangle(0, 0, 0, 0);
    private updating = false;
    // no game in the address yet: the game list is shown and the address stays bare until a game is picked or played
    private picking = false;
    private returnUrl: string;
    private cardsUrl: string;
    private images: CardImages;
    private cardSize = { w: 0, h: 0 };
    private measuring = false;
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
    private celebrating = false;
    private dealing = false;
    private autoTimer: ReturnType<typeof setTimeout> | null = null;
    private autoNoPlay = false;
    private autoMove: SolitaireMove | null = null;
    private autoFinish: SolitaireMove[] = [];
    private saveCounter = 0;
    private noteText = '';
    private noteTimer: ReturnType<typeof setTimeout> | null = null;
    private static cardIds = 0;

    public constructor(id: string, game: string, returnUrl: string, cardsUrl: string) {
        var _this = this;
        this.id = id;
        this.returnUrl = returnUrl;
        this.cardsUrl = cardsUrl;
        // on a phone or a tablet the cards with fewer points (web/img/cards-lite) are drawn
        var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        this.images = new CardImages(coarse ? cardsUrl.replace(/cards\/$/, 'cards-lite/') : cardsUrl);
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.click = ('MouseEvent' in window) ? 'click' : 'touchend';
        Styles.install();
        Sound.enabled = Store.data.options.sound;
        Store.watch();
        I18n.use(Store.data.options.language);
        Store.onChange = function () { Sound.enabled = Store.data.options.sound; I18n.use(Store.data.options.language); };
        if (!GameCatalog.exists(game)) game = GameCatalog.games[0].type;
        var hash = window.location.hash.substring(1);
        var loaded: SolitaireGame | null = null;
        // without a game in the url, continue the game that was left unfinished, like cards4win
        var saved = Store.data.session;
        if (!hash && saved && saved.state && !saved.finished && saved.player == Store.data.player) hash = saved.state;
        if (hash) {
            try {
                loaded = this.createGameFromString(hash);
            } catch (e) {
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
            if (_this.demoTimer && !$(e.target).closest('.dialog').length) _this.stopDemo('');
            if (!$(e.target).closest('.c4w-bar').length) {
                $('#' + _this.id + ' .c4w-menu').removeClass('open');
                $('#' + _this.id + ' .c4w-bar').removeClass('burger-open');
            }
        });
        // the back and forward buttons of the mouse undo and redo, instead of leaving the page
        $(document).on('mousedown mouseup auxclick', function (e) {
            if (e.button != 3 && e.button != 4) return true;
            if (e.type == 'mouseup' && !$('#' + _this.id + ' div.dialog').length) {
                if (e.button == 3) _this.undoMove(); else _this.redoMove();
            }
            return false;
        });
        $(window).on('beforeunload pagehide', function () { Store.save(); });
        setInterval(function () { _this.tick(); }, 1000);
        this.redraw();
        if (this.picking) this.showGames();
    }

    // ---------- games and sessions ----------

    // The number of a new game, the same way as in cards4win: a deal that the solver of cards4win won.
    private randomNumber(type: string): number {
        var games = Winnable.games[type];
        if (!games) return Math.floor(Math.random() * 1000000);
        var bits = atob(games.bits);
        while (true) {
            var i = Math.floor(Math.random() * games.count);
            if (bits.charCodeAt(i >> 3) & (1 << (i & 7))) return i + 1;
        }
    }

    private createGame(type: string, number: number | false = false, moves: SolitaireMove[] = []): SolitaireGame {
        if (number === false) {
            number = this.randomNumber(type);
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
            started: false, finished: false, demo: false, daily: daily, moves: 0,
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

    // A game that was started and is left before it is won ends the row of games won.
    private abandonSession(): void {
        var s = Store.data.session;
        if (!s || !s.started || s.finished) return;
        s.finished = true;
        Store.lose(s.player, s.key.split('_')[0]);
        if (s.daily) Store.setDailyResult(s.player, s.key.split('_')[0], s.daily, 'played');
    }

    // Like cards4win, a game counts as played when its first move is made.
    private updateSession(): void {
        var s = Store.data.session;
        if (!s) return;
        s.moves = this.userMoves();
        if (s.moves > 0 && !s.started && !s.demo) {
            s.started = true;
            Store.start(s.player, this.cardGame.type);
            if (s.daily) Store.setDailyResult(s.player, s.key.split('_')[0], s.daily, 'played');
        }
    }

    // Start another deal (not used for undo and redo, which keep the session).
    // A restart keeps a game that was started counted: it stays the same game in the statistics.
    private setGame(game: SolitaireGame, daily: string = '', restart: boolean = false): void {
        this.cancelAuto();
        this.stopDemo('');
        this.picking = false;
        var old = Store.data.session;
        var counted = restart && old && old.started && !old.finished;
        if (!counted) this.abandonSession();
        this.cardGame = game;
        this.redoStack = [];
        this.hints = [];
        this.paused = false;
        this.celebrating = false;
        this.newSession(daily);
        if (counted) Store.data.session!.started = true;
        this.runAuto(false, true);
        this.updateSession();
        this.dealing = true;
        this.markSeen();
        this.redraw();
    }

    private newGame(type: string = '', daily: string = ''): void {
        this.setGame(this.createGame(type || this.cardGame.type), daily);
    }

    private hashChange(game: string, hash: string): void {
        if (this.updating) return;
        this.cancelAuto();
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
        this.flushAuto();
        if (!fromDemo) this.stopDemo('');
        this.picking = false;
        var stacks = this.cardGame.getStacks();
        var target = move.action == 'move' ? stacks[move.target] : null;
        var foundation = target ? target.foundation : false;
        // a card that the player takes back from a foundation must not go straight back up
        var fromFoundation = move.action == 'move' && stacks[move.source].foundation;
        if (!this.cardGame.move(move)) {
            var why = move.action == 'click' ? this.cardGame.refused(move.stack) : '';
            if (why) this.note(why);
            if (move.action == 'move' || why) Sound.invalid();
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
        this.runAuto(fromFoundation);
        this.updateSession();
        this.redraw();
        return true;
    }

    // Turn face down cards and put cards on the foundations, as the options say. Like in cards4win
    // the cards that open go with the move, and the moves that the game makes by itself follow one
    // after the other (at once without card animations, or with now).
    private runAuto(noAutoplay: boolean = false, now: boolean = false): void {
        this.cancelAuto();
        this.autoNoPlay = noAutoplay;
        if (now || !Store.data.options.effects) {
            this.autoAll();
            return;
        }
        while (Store.data.options.autoflip && MoveFinder.flipMoves(this.cardGame).length && this.stepAuto(this.nextAuto())) { }
        this.scheduleAuto();
    }

    // the next move that the game makes by itself
    private nextAuto(): SolitaireMove | null {
        var o = Store.data.options;
        var game = this.cardGame;
        if (this.autoFinish.length) return this.autoFinish.shift() as SolitaireMove;
        if (o.autoflip) {
            var flips = MoveFinder.flipMoves(game);
            if (flips.length) {
                flips[0].auto = true;
                return flips[0];
            }
        }
        var move = o.autoplay != 'off' && !this.autoNoPlay ? MoveFinder.autoMove(game, o.autoplay) : null;
        if (move) return move;
        // when everything is open, finish the game if that wins it
        if (o.autoplay == 'safe' && !game.won && this.allOpen()) {
            var copy = MoveFinder.copy(game);
            MoveFinder.finishAuto(copy, 'all');
            if (copy.won) {
                this.autoFinish = copy.moves.slice(game.moves.length);
                return this.autoFinish.shift() || null;
            }
        }
        return null;
    }

    private stepAuto(move: SolitaireMove | null): boolean {
        if (!move || !this.cardGame.move(move)) {
            this.autoFinish = [];
            return false;
        }
        return true;
    }

    // the moves that the game makes by itself, at once; it tells whether there were any
    private autoAll(): boolean {
        var played = false;
        var up = false;
        for (var guard = 0; guard < 500; guard++) {
            var move = this.nextAuto();
            if (!this.stepAuto(move)) break;
            played = true;
            if (move!.action == 'move') up = true;
        }
        if (up) Sound.foundation();
        return played;
    }

    // the next move that the game makes by itself, when the cards of the last one are on their way
    private scheduleAuto(): void {
        var _this = this;
        var move = this.nextAuto();
        if (!move) return;
        this.autoMove = move;
        this.autoTimer = setTimeout(function () {
            _this.autoTimer = null;
            _this.autoMove = null;
            if (!_this.stepAuto(move)) {
                _this.redraw(); // the cards can be dragged again
                return;
            }
            if (move!.action == 'move') Sound.foundation();
            _this.scheduleAuto();
            _this.updateSession();
            _this.redraw();
        }, 110);
    }

    private cancelAuto(): void {
        if (this.autoTimer) clearTimeout(this.autoTimer);
        this.autoTimer = null;
        this.autoMove = null;
        this.autoFinish = [];
    }

    // make the moves that are still to come at once
    private flushAuto(): void {
        if (!this.autoTimer) return;
        var move = this.autoMove;
        clearTimeout(this.autoTimer);
        this.autoTimer = null;
        this.autoMove = null;
        if (!this.stepAuto(move)) return;
        if (move!.action == 'move') Sound.foundation();
        this.autoAll();
        this.updateSession();
        this.redraw();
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
        this.cancelAuto();
        this.stopDemo('');
        var moves = this.cardGame.moves.slice();
        var removed: SolitaireMove[] = [];
        while (moves.length && moves[moves.length - 1].auto) removed.unshift(moves.pop() as SolitaireMove);
        if (!moves.length) return false;
        removed.unshift(moves.pop() as SolitaireMove);
        this.redoStack.push(removed);
        this.replaceGame(this.createGame(this.cardGame.type, this.cardGame.number, moves));
        this.updateSession();
        Sound.move();
        this.redraw();
        return false;
    }

    private redoMove() {
        this.flushAuto();
        if (this.paused || this.celebrating || !this.redoStack.length) return false;
        this.stopDemo('');
        var group = this.redoStack.pop() as SolitaireMove[];
        this.replaceGame(this.createGame(this.cardGame.type, this.cardGame.number, this.cardGame.moves.concat(group)));
        this.updateSession();
        Sound.move();
        this.redraw();
        return false;
    }

    // Undo and redo replay the deal, which makes new cards: they keep the ids of the cards they
    // replace, so the cards slide back (or forward) to their place.
    private replaceGame(next: SolitaireGame): void {
        var ids: { [serial: number]: number } = {};
        var stacks = this.cardGame.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            for (var j = 0; j < stacks[i].cards.length; j++) {
                var c = stacks[i].cards[j] as any;
                if (c._id) ids[c.serial] = c._id;
            }
        }
        stacks = next.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            for (var j = 0; j < stacks[i].cards.length; j++) {
                var card = stacks[i].cards[j] as any;
                if (ids[card.serial]) card._id = ids[card.serial];
            }
        }
        this.cardGame = next;
        this.markSeen();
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
        this.flushAuto();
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
            new AlertDialog(this, t('There is nothing to play in this position.'), function () { }, t('No moves found'));
            return;
        }
        new ConfirmDialog(this, t('There are no more moves. Do you want to undo the last move?'), function (confirmed: boolean) {
            if (confirmed) _this.undoMove();
        }, t('No more moves'), t('Undo'));
    }

    private highlight(move: SolitaireMove): void {
        this.clearHighlight();
        var root = $('#' + this.id);
        var stacks = this.cardGame.getStacks();
        if (move.action == 'move') {
            var first = stacks[move.source].cards.length - move.amount;
            var card = root.find('.stack[data-num="' + move.source + '"]').find('.card[data-num="' + first + '"]').first();
            card.addClass('hint');
            this.targetElement(move.target).addClass('hint-target');
            this.ghostMove(card, move.target);
        } else {
            this.targetElement(move.stack).addClass('hint-target');
        }
        var _this = this;
        this.hintTimer = setTimeout(function () { _this.clearHighlight(); }, 1600);
    }

    // A see-through copy of the cards of a hint flies from where they lie to where they can go.
    private ghostMove(card: JQuery<HTMLElement>, target: number): void {
        var board = $('#' + this.id).find('.c4w-board')[0];
        var img = card.children('img')[0];
        if (!board || !img) return;
        var area = board.getBoundingClientRect();
        var from = img.getBoundingClientRect();
        // where the cards land: on the top card of the target, as far down as the stack fans out, or in the empty place
        var stack = this.cardGame.getStacks()[target];
        var el = $('#' + this.id).find('.stack[data-num="' + target + '"]');
        var to: { left: number, top: number };
        if (stack.cards.length) {
            var top = el.find('.card.top > img')[0].getBoundingClientRect();
            var last = stack.cards[stack.cards.length - 1];
            var ox = last.open ? stack.openx : stack.closedx;
            var oy = last.open ? stack.openy : stack.closedy;
            to = { left: top.left + Math.max(0, ox) * this.zoom, top: top.top + Math.max(0, oy) * this.zoom };
        } else {
            var slot = el.children('.c4w-slot')[0] || el[0];
            var r = slot.getBoundingClientRect();
            to = { left: r.left, top: r.top };
        }
        var ghost = card[0].cloneNode(true) as HTMLElement;
        $(ghost).find('*').addBack().removeClass('hint hint-target flip-in drag').removeAttr('data-num data-id');
        ghost.className = 'hint-ghost';
        ghost.style.left = (from.left - area.left) + 'px';
        ghost.style.top = (from.top - area.top) + 'px';
        board.appendChild(ghost);
        ghost.getBoundingClientRect(); // start the flight from here
        ghost.style.transform = 'translate(' + (to.left - from.left) + 'px,' + (to.top - from.top) + 'px)';
        setTimeout(function () { ghost.style.opacity = '0'; }, 900);
        setTimeout(function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 1200);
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
        $('#' + this.id).find('.hint-ghost').remove();
    }

    private startDemo(): void {
        var _this = this;
        if (this.demoTimer || this.cardGame.won) return;
        if (Store.data.session) Store.data.session.demo = true;
        this.demoSeen = {};
        this.demoSeen[MoveFinder.stateKey(this.cardGame)] = true;
        this.demoTimer = setInterval(function () {
            _this.flushAuto();
            if (_this.cardGame.won) {
                _this.stopDemo('');
                return;
            }
            var move = MoveFinder.demoMove(_this.cardGame, _this.demoSeen, Store.data.options.autoplay);
            if (!move) {
                _this.stopDemo(t('The demo found no more moves.'));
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
        if (message) new AlertDialog(this, message, function () { }, t('Demo'));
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
        if (window.innerWidth < 600) {
            return t('{0} moves', this.userMoves()) + '  \u00b7  ' + this.formatTime(s ? s.elapsed : 0);
        }
        return t('Moves: {0}', this.userMoves()) + '    ' + t('Time: {0}', this.formatTime(s ? s.elapsed : 0));
    }

    private keyDown(e: JQuery.KeyDownEvent): boolean {
        if ($(e.target).is('input, textarea')) return true;
        if ($('#' + this.id + ' div.dialog').length) return true;
        var key = (e.key || '').toLowerCase();
        if (key == 'escape' && $('#' + this.id + ' .c4w-bar.burger-open').length) {
            $('#' + this.id + ' .c4w-bar').removeClass('burger-open');
            return false;
        }
        var ctrl = e.ctrlKey || e.metaKey;
        if (ctrl && key == 'z' && !e.shiftKey) { this.undoMove(); return false; }
        if (ctrl && (key == 'y' || (key == 'z' && e.shiftKey))) { this.redoMove(); return false; }
        if (ctrl || e.altKey) return true;
        switch (key) {
            case 'h': this.showHint(); return false;
            case 'p': this.togglePause(); return false;
            case 'n': case 'f2': this.newGame(); return false;
            case 'r': this.restartGame(); return false;
            case 'd': case ' ':
                var deck = this.deckIndex();
                if (deck >= 0) this.userMove(new SolitaireMove('click', deck));
                return false;
            case 'f3': this.showGames(); return false;
            case 'f4': this.showStatistics(); return false;
            case 'f7':
                Store.data.options.autoplay = Store.data.options.autoplay == 'off' ? 'safe' : 'off';
                Store.save();
                this.note(Store.data.options.autoplay == 'off' ? t('Automatic moves are off.') : t('Automatic moves are on.'));
                return false;
            case 'm': this.showMenu(); return false;
            case 'f1': this.runCommand('keys'); return false;
        }
        return true;
    }

    private togglePause(): void {
        var _this = this;
        if (this.celebrating) return;
        this.flushAuto();
        this.stopDemo('');
        this.paused = true;
        this.redraw();
        new PanelDialog(this, t('Paused'), t('The clock is stopped. The cards are hidden until you continue.') + PanelDialog.actions(PanelDialog.primary(t('Continue'), 'close')), {}, function () {
            _this.paused = false;
            _this.redraw();
        });
    }

    // ---------- drawing ----------

    private drawStacks(): string {
        var html = '';
        var stacks = this.cardGame.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            html += this.drawStack(stacks[i], i);
        }
        return html;
    }

    // the menus of the cards4win style: [label, command, key] or null for a line
    private menuItems(): { [menu: string]: (string[] | null)[] } {
        var o = Store.data.options;
        // the fourth field marks an item that can be ticked: 'on' or 'off'
        var check = function (on: boolean) { return on ? 'on' : 'off'; };
        var options: (string[] | null)[] = [
            [t('Turn Cards Automatically'), 'autoflip', '', check(o.autoflip)],
            [t('Card Animations'), 'effects', '', check(o.effects)],
            [t('Winning Animation'), 'animation', '', check(o.animation > 0)],
            [t('Sounds'), 'sound', '', check(o.sound)],
            [t('Show Status Bar'), 'counters', '', check(o.counters)],
            [t('Ask Before Restart and Exit'), 'confirm', '', check(o.confirm)],
            null,
            [t('No Automatic Moves'), 'autoplay-off', '', check(o.autoplay == 'off')],
            [t('Automatic Moves When Safe'), 'autoplay-safe', 'F7', check(o.autoplay == 'safe')],
            [t('Always Automatic Moves'), 'autoplay-all', '', check(o.autoplay == 'all')],
            null,
            [t('Blue Card Back'), 'back-blue', '', check(o.back != 'red')],
            [t('Red Card Back'), 'back-red', '', check(o.back == 'red')],
            null,
            [t('Language...'), 'language', ''],
        ];
        if ((document.documentElement as any).requestFullscreen) options.unshift([t('Full Screen'), 'fullscreen', '', check(this.isFullScreen())], null);
        options.push(null);
        // four players, each with their own statistics
        for (var i = 0; i < Store.data.players.length; i++) {
            var p = Store.data.players[i];
            options.push([Store.playerName(p.id), 'player-' + p.id, '', check(p.id == Store.data.player)]);
        }
        return {
            [t('Game')]: [
                [t('New Game'), 'new', 'F2'],
                [t('Restart Game'), 'restart', 'R'],
                [t('Select Game...'), 'games', 'F3'],
                [t('Game Number...'), 'number', ''],
                [t('Game of the Day...'), 'daily', ''],
                null,
                [t('Undo'), 'undo', t('Ctrl') + '+Z'],
                [t('Redo'), 'redo', t('Ctrl') + '+Y'],
                [t('Hint'), 'hint', 'H'],
                [t('Demo'), 'demo', ''],
                [t('Pause'), 'pause', 'P'],
                null,
                [t('Statistics...'), 'stats', 'F4'],
                null,
                [t('Exit'), 'exit', ''],
            ],
            [t('Options')]: options,
            [t('Help')]: [
                [t('Rules...'), 'rules', ''],
                [t('Keys...'), 'keys', 'F1'],
                [t('About...'), 'about', ''],
            ],
        };
    }

    private drawShell(): string {
        var html = '<div class="c4w-root">';
        html += '<div class="c4w-bar">';
        // in landscape on a phone the menu bar is a floating button that opens the menus full screen, side by side
        html += '<a href="#" class="c4w-burger" draggable="false" aria-label="' + t('Menu') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></a>';
        html += '<div class="c4w-menus">';
        html += '<a href="#" class="c4w-close" draggable="false" aria-label="' + t('Close menu') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a>';
        var menus = this.menuItems();
        for (var title in menus) {
            html += '<div class="c4w-menu"><a href="#" draggable="false">' + title + '</a><div class="c4w-drop">';
            var items = menus[title];
            for (var i = 0; i < items.length; i++) {
                var item = items[i];
                if (!item) html += '<hr>';
                // every item keeps room for a tick, so the labels line up
                else html += '<a href="#" draggable="false" data-cmd="' + item[1] + '"><i class="tick">' + (item[3] == 'on' ? '&#10003;' : '') + '</i><b class="lbl">' + item[0] + '</b>' + (item[2] ? '<span class="key">' + item[2] + '</span>' : '') + '</a>';
            }
            html += '</div></div>';
        }
        html += '</div></div>';
        html += '<div class="c4w-board"></div>';
        html += '<div class="c4w-status">';
        var title = t(GameCatalog.info(this.cardGame.type).title);
        var left = window.innerWidth < 600 ? title + ' #' + this.cardGame.number : title + '&nbsp;&nbsp; ' + t('Game {0}', this.cardGame.number);
        if (this.demoTimer) left = t('Demo') + '&nbsp;&nbsp; ' + left;
        html += '<span class="c4w-left">' + left + '</span>';
        html += '<span class="c4w-note">' + this.escape(this.noteText) + '</span>';
        html += '<span class="status">' + this.statusText() + '</span>';
        html += '</div></div>';
        return html;
    }

    // a remark in the status bar
    private note(text: string): void {
        var _this = this;
        this.noteText = text;
        $('#' + this.id + ' .c4w-note').text(text);
        if (this.noteTimer) clearTimeout(this.noteTimer);
        this.noteTimer = setTimeout(function () {
            _this.noteText = '';
            $('#' + _this.id + ' .c4w-note').text('');
        }, 4000);
    }

    private runCommand(cmd: string): void {
        var _this = this;
        this.flushAuto();
        var o = Store.data.options;
        var toggled = function (text: string) {
            Store.save();
            Sound.enabled = o.sound;
            _this.runAuto();
            _this.updateSession();
            _this.redraw();
            if (text) _this.note(text);
        };
        switch (cmd) {
            case 'new': this.newGame(); break;
            case 'restart': this.restartGame(); break;
            case 'games': this.showGames(); break;
            case 'number': this.chooseGameNumber(); break;
            case 'daily': this.showDaily(0); break;
            case 'undo': this.undoMove(); break;
            case 'redo': this.redoMove(); break;
            case 'hint': this.showHint(); break;
            case 'demo': this.startDemo(); break;
            case 'pause': this.togglePause(); break;
            case 'stats': this.showStatistics(); break;
            case 'fullscreen': this.toggleFullScreen(); break;
            case 'exit': this.endGame(); break;
            case 'autoplay': o.autoplay = o.autoplay == 'off' ? 'safe' : 'off'; toggled(o.autoplay == 'off' ? t('Automatic moves are off.') : t('Automatic moves are on.')); break;
            case 'autoplay-off': o.autoplay = 'off'; toggled(t('Automatic moves are off.')); break;
            case 'autoplay-safe': o.autoplay = 'safe'; toggled(t('Cards go to the foundations when it is safe.')); break;
            case 'autoplay-all': o.autoplay = 'all'; toggled(t('Cards always go to the foundations.')); break;
            case 'animation': o.animation = o.animation > 0 ? 0 : 8; toggled(o.animation ? t('The winning animation is on.') : t('The winning animation is off.')); break;
            case 'counters': o.counters = !o.counters; toggled(''); break;
            case 'confirm': o.confirm = !o.confirm; toggled(o.confirm ? t('Restart and exit ask first.') : t('Restart and exit no longer ask.')); break;
            case 'autoflip': o.autoflip = !o.autoflip; toggled(o.autoflip ? t('Turning cards automatically is on.') : t('Turning cards automatically is off.')); break;
            case 'effects': o.effects = !o.effects; toggled(o.effects ? t('Animations are on.') : t('Animations are off.')); break;
            case 'sound': o.sound = !o.sound; toggled(o.sound ? t('Sounds are on.') : t('Sounds are off.')); break;
            case 'back-blue': o.back = 'blue'; toggled(''); break;
            case 'back-red': o.back = 'red'; toggled(''); break;
            case 'keys':
                var keys = [['F2, N', t('New game')], ['R', t('Restart game')], ['F3', t('Select game')], ['F4', t('Statistics')],
                    [t('Ctrl') + '+Z / ' + t('Ctrl') + '+Y', t('Undo / redo')], ['H', t('Hint (again for the next)')], ['D, ' + t('Space'), t('Deal from the stock')],
                    ['P', t('Pause')], ['F7', t('Automatic moves on or off')], ['M', t('Menu')]];
                var rows = '';
                for (var k = 0; k < keys.length; k++) rows += '<tr><td>' + keys[k][0] + '</td><td>' + keys[k][1] + '</td></tr>';
                new PanelDialog(this, t('Keys'), '<table class="dlg-table">' + rows + '</table><div class="dlg-small" style="margin-top:8px;">' +
                    t('Double click (or tap on a touch screen) to put a card away.') + '</div>' +
                    PanelDialog.actions(PanelDialog.primary(t('Close'), 'close')), {});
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
                    if (id != Store.data.player) {
                        this.switchPlayer(id);
                        this.note(t('{0} plays now.', Store.playerName(id)));
                    }
                }
                break;
        }
    }

    private drawStack(stack: Stack, num: number): string {
        var classes = ['stack'];
        var html = '';
        if (stack.cards.length == 0) classes.push('empty');
        if (stack.type == 'deck') classes.push('deck');
        var pos = this.getPosition(stack.x, stack.y);
        if (this.paused) {
            html += this.addGraphic(pos, 'stack', classes, num);
            html += '</div>';
            return html;
        }
        var slot = 'stack';
        if (stack.type == 'ace' || stack.type == 'spider-ace') slot = 'object-stack';
        if (stack.type == 'deck' && !stack.cards.length) {
            // an arrow when the stock can be dealt again, like cards4win
            slot = MoveFinder.deckMove(this.cardGame) ? 'deck-slot' : 'done-slot';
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
            } else if (stack.bundle && (i + 1) % stack.bundle == 0) {
                // the next pile: to the right, back down to where the first pile starts
                dx = stack.bundlex;
                dy = -(stack.bundle - 1) * stack.closedy;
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

    private drawCard(x: number, y: number, card: PlayingCard, drag: boolean, top: boolean, num: number): string {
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
            html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num, id);
        } else {
            c._seen = false;
            classes.push('closed');
            html += this.addGraphic(this.getCardPosition(x, y), 'closed', classes, num, id);
        }
        return html;
    }

    private getPosition(x: number, y: number): Rectangle {
        var round = function (val: number, precision: number): number {
            var p = Math.pow(10, precision);
            return Math.round(p * val) / p;
        }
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

    private addGraphic(pos: Rectangle, name: string, classes: string[], num: number, id: number = 0) {
        var html = '';
        html += '<div style="left:' + pos.x + 'px;top:' + pos.y + 'px;';
        html += 'position:absolute;" data-num="' + num + '" ';
        if (id) html += 'data-id="' + id + '" ';
        html += 'class="' + classes.join(' ') + '">';
        if (name == 'stack' || name == 'object-stack' || name == 'deck-slot' || name == 'done-slot') {
            var kind = name == 'object-stack' ? ' ace' : '';
            var glyph = name == 'deck-slot' ? '&#8635;' : '';
            // a cross, like cards4win: there is nothing more to deal
            if (name == 'done-slot') glyph = '<svg class="c4w-cross" viewBox="0 0 150 210" aria-hidden="true"><path d="M47.7 77.7L102.3 132.3M102.3 77.7L47.7 132.3"/></svg>';
            html += '<div class="c4w-slot' + kind + '" style="width:' + pos.w + 'px;height:' + pos.h + 'px;font-size:' + (pos.w * 0.45) + 'px;">' + glyph + '</div>';
        } else {
            var file = name == 'closed' ? 'back-' + (Store.data.options.back == 'red' ? 'red' : 'blue') : name;
            if (this.measuring) return html;
            this.cardSize = { w: pos.w, h: pos.h };
            html += '<img src="' + this.images.url(file, pos.w, pos.h) + '" data-card="' + file + '" alt="" draggable="false" decoding="sync" ';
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
        var title = t(GameCatalog.info(this.cardGame.type).title);
        new PromptDialog(this, t('Every number deals the same {0} game each time.', this.escape(title)), "" + this.cardGame.number, function (number: string) {
            if (number.length && !isNaN(parseInt(number))) {
                _this.setGame(_this.createGame(_this.cardGame.type, Math.abs(parseInt(number))));
            }
        }, t('Game number'));
        return false;
    }

    private restartGame() {
        var _this = this;
        var restart = function () {
            var s = Store.data.session;
            _this.setGame(_this.createGame(_this.cardGame.type, _this.cardGame.number), s ? s.daily : '', true);
        };
        if (!Store.data.options.confirm) {
            restart();
            return false;
        }
        new ConfirmDialog(this, t('Deal this game again from the start?'), function (confirmed: boolean) {
            if (confirmed) restart();
        }, t('Restart game'), t('Restart'));
        return false;
    }

    private endGame() {
        var _this = this;
        if (!Store.data.options.confirm) {
            document.location = _this.returnUrl;
            return false;
        }
        new ConfirmDialog(this, t('Do you want to stop playing? A game you started counts as lost.'), function (confirmed: boolean) {
            if (!confirmed) return;
            Store.save();
            document.location = _this.returnUrl;
        }, t('Exit'), t('Exit'));
        return false;
    }

    private showMenu() {
        if (window.matchMedia(Styles.compact).matches) {
            $('#' + this.id + ' .c4w-bar').toggleClass('burger-open');
            return false;
        }
        var menu = $('#' + this.id + ' .c4w-menu').first();
        var open = menu.hasClass('open');
        $('#' + this.id + ' .c4w-menu').removeClass('open');
        if (!open) menu.addClass('open');
        return false;
    }

    // every game in a list that scrolls, in groups; every row shows how hard the game is
    private showGames(): void {
        var _this = this;
        var row = function (g: GameInfo): string {
            var current = !_this.picking && g.type == _this.cardGame.type;
            var html = '<div class="gl-row' + (current ? ' current' : '') + '" data-action="play" data-value="' + g.type + '" role="button" tabindex="0">';
            html += '<span class="gl-name">' + t(g.title) + (current ? '<span class="gl-tag">' + t('Playing') + '</span>' : '') + '</span>';
            html += '<span class="gl-level ' + g.difficulty.toLowerCase() + '">' + t(g.difficulty) + '</span>';
            html += '</div>';
            return html;
        };
        var first = true;
        var group = function (title: string, list: GameInfo[]): string {
            if (!list.length) return '';
            var html = '<div class="gl-head"><span>' + t(title) + '</span>' + (first ? '<span class="gl-head-level">' + t('Difficulty') + '</span>' : '') + '</div><div class="gl-group">';
            first = false;
            for (var i = 0; i < list.length; i++) html += row(list[i]);
            return html + '</div>';
        };
        var render = function (): string {
            // within a group the easiest game comes first
            first = true;
            var html = '<div class="game-list">';
            for (var k = 0; k < GameCatalog.groups.length; k++) {
                var name = GameCatalog.groups[k];
                html += group(name, GameCatalog.games.filter(function (g) { return g.group == name; }).sort(GameCatalog.easiest));
            }
            html += '</div>';
            html += PanelDialog.actions(PanelDialog.button(t('Close'), 'close'));
            return html;
        };
        var dialog = new PanelDialog(this, t('Select a game'), render(), {
            play: function (el) { var t = el.attr('data-value') as string; setTimeout(function () { _this.newGame(t); }, 0); },
        });
        // Enter on a focused row starts that game
        var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click'; // as the dialogs listen
        dialog.body.on('keydown', '.gl-row', function (e) {
            if (e.key == 'Enter' || e.key == ' ') { $(this).trigger(click); return false; }
            return true;
        });
    }

    // the Game of the Day of every game, from Daily.ts, by day from its first one
    private static dailyDays: number[][] | null = null;

    // The number of the Game of the Day of a game on a day, the same as in cards4win: a deal that
    // the solver of cards4win won. 0 when that game has none that day.
    private dailyNumber(type: string, date: string): number {
        if (!SolitairePlayer.dailyDays) {
            SolitairePlayer.dailyDays = Daily.days.split(';').map(function (line) {
                return line.split(',').map(function (n) { return n ? parseInt(n, 10) : 0; });
            });
        }
        var utc = function (s: string) { return Date.UTC(parseInt(s.substr(0, 4), 10), parseInt(s.substr(5, 2), 10) - 1, parseInt(s.substr(8, 2), 10)); };
        var day = Math.round((utc(date) - utc(Daily.start)) / 86400000);
        var game = Daily.games.indexOf(type);
        var row = SolitairePlayer.dailyDays[day];
        return row && game >= 0 ? row[game] || 0 : 0;
    }

    // The calendar of the Game of the Day of the game on the table. A day can be played when it has
    // come and the game has a Game of the Day then; the other days are off.
    private showDaily(monthOffset: number): void {
        var _this = this;
        var type = this.cardGame.type;
        var title = t(GameCatalog.info(type).title);
        var player = Store.data.player;
        var offset = monthOffset;
        var today = Store.today();
        var selected = today;
        var playable = function (date: string): boolean { return _this.dailyNumber(type, date) > 0; };
        // the names of the months and days come from the browser, in the language of the game
        var dateText = function (d: Date, how: Intl.DateTimeFormatOptions): string { var s = d.toLocaleDateString(I18n.lang, how); return s.charAt(0).toUpperCase() + s.slice(1); };
        var resultText: { [r: string]: string } = { won: t('Won'), played: t('Played, not won yet'), '': t('Not played yet') };
        var render = function (): string {
            var now = new Date();
            var first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
            var days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
            var html = '<div class="cal">';
            html += '<div class="cal-head">' + PanelDialog.button('&lsaquo;', 'prev', '', t('Previous month'));
            html += '<span class="cal-month">' + dateText(first, { month: 'long', year: 'numeric' }) + '</span>';
            html += PanelDialog.button('&rsaquo;', 'next', '', t('Next month')) + '</div>';
            html += '<div class="cal-grid">';
            // 1 January 2024 was a Monday
            for (var i = 0; i < 7; i++) html += '<span class="cal-wd">' + dateText(new Date(2024, 0, 1 + i), { weekday: 'short' }).replace(/\.$/, '') + '</span>';
            var lead = (first.getDay() + 6) % 7;
            for (var i = 0; i < lead; i++) html += '<span></span>';
            for (var d = 1; d <= days; d++) {
                var date = Store.dateString(new Date(first.getFullYear(), first.getMonth(), d));
                var cls = 'cal-day ' + Store.dailyResult(player, type, date);
                if (date == today) cls += ' today';
                if (date == selected) cls += ' selected';
                if (playable(date)) html += '<a href="#" class="' + cls + '" data-action="pick" data-value="' + date + '">' + d + '</a>';
                else html += '<span class="' + cls + ' off">' + d + '</span>'; // no game
            }
            html += '</div>';
            html += '<div class="cal-legend"><span><i class="dot won"></i>' + t('Won') + '</span><span><i class="dot played"></i>' + t('Played, not won yet') + '</span><span><i class="dot today"></i>' + t('Today') + '</span></div>';
            var parts = selected.split('-');
            var day = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            var number = _this.dailyNumber(type, selected);
            html += '<div class="cal-pick">';
            html += '<div class="cal-date">' + dateText(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (selected == today ? ' ' + t('(today)') : '') + '</div>';
            if (playable(selected)) {
                html += '<div class="cal-game">' + t('{0}, game {1}', title, number) + '</div>';
                html += '<div class="dlg-small">' + resultText[Store.dailyResult(player, type, selected)] + '</div>';
            } else {
                html += '<div class="cal-game">' + t('{0}: no Game of the Day', title) + '</div>';
            }
            html += '</div>';
            var buttons = playable(selected) ? PanelDialog.primary(t('Play'), 'play', selected) : '<span class="dlg-button on off">' + t('Play') + '</span>';
            if (offset != 0 || selected != today) buttons += PanelDialog.button(t('Today'), 'today');
            html += PanelDialog.actions(buttons + PanelDialog.button(t('Close'), 'close'));
            html += '</div>';
            return html;
        };
        var update = function () {
            dialog.setContent(render());
            return true;
        };
        var dialog = new PanelDialog(this, t('Game of the Day') + ' <span class="dlg-sub">(' + this.escape(Store.playerName(player)) + ')</span>', render(), {
            prev: function () { offset--; return update(); },
            next: function () { offset++; return update(); },
            today: function () { offset = 0; selected = today; return update(); },
            pick: function (el) { selected = el.attr('data-value') as string; return update(); },
            play: function (el) {
                var date = el.attr('data-value') as string;
                var number = _this.dailyNumber(type, date);
                if (!number) return true;
                setTimeout(function () { _this.setGame(_this.createGame(type, number), date); }, 0);
            },
        });
    }

    private percent(s: GameStats): string {
        return s.played ? Math.round(100 * s.won / s.played) + '%' : '-';
    }

    // the games, the most played first (games played as often keep their order)
    private byPlayed(list: GameInfo[]): GameInfo[] {
        var player = Store.data.player;
        return list.slice().sort(function (a, b) {
            return Store.stats(player, b.type).played - Store.stats(player, a.type).played || list.indexOf(a) - list.indexOf(b);
        });
    }

    // The About page, laid out like the one of cards4win: the logo on the left; on the right
    // the name, a one-line description, the copyright, the licence and a link to the project.
    // the rules of the game on the table, from RULES.md (compiled into Rules.ts when building)
    private showRules(): void {
        var title = GameCatalog.info(this.cardGame.type).title;
        var html = '<div class="rules">' + (I18n.rules(title) || Rules.games[title] || '') + '<div class="dlg-small">' + (I18n.rules('intro') || Rules.intro) + '</div></div>';
        html += PanelDialog.actions(PanelDialog.primary(t('Close'), 'close'));
        new PanelDialog(this, t('{0} rules', this.escape(t(title))), html, {}, function () { }, false);
    }

    // the languages in a list like the games; the first follows the language of the browser
    private showLanguages(): void {
        var _this = this;
        var o = Store.data.options;
        var row = function (code: string, name: string): string {
            var current = o.language == code;
            return '<div class="gl-row' + (current ? ' current' : '') + '" data-action="pick" data-value="' + code + '" role="button" tabindex="0">' +
                '<span class="gl-name">' + name + (current ? '<span class="gl-tag">' + t('Chosen') + '</span>' : '') + '</span></div>';
        };
        var html = '<div class="game-list"><div class="gl-group">' + row('', t('Language of the browser'));
        for (var code in I18n.languages) html += row(code, I18n.languages[code]);
        html += '</div></div>' + PanelDialog.actions(PanelDialog.button(t('Close'), 'close'));
        new PanelDialog(this, t('Language'), html, {
            pick: function (el) {
                o.language = el.attr('data-value') as string;
                I18n.use(o.language);
                Store.save();
                _this.redraw();
            },
        });
    }

    private showAbout(): void {
        var repo = 'https://github.com/maussoft/acecardgames';
        var year = Math.max(new Date().getFullYear(), 2026);
        var html = '<div class="about">' + SolitairePlayer.logo;
        html += '<div class="about-text">';
        html += '<div class="about-name">AceCardGames</div>';
        html += '<div>' + t('Thirteen classic solitaire card games in the browser.') + '</div>';
        html += '<div>&copy; ' + year + ' Maussoft B.V. (' + t('author: {0}', 'Maurits van der Schee') + ')</div>';
        html += '<div>' + t('Released under the MIT License.') + '</div>';
        html += '<a href="' + repo + '" target="_blank" rel="noopener">' + repo + '</a>';
        html += '</div></div>';
        html += PanelDialog.actions(PanelDialog.primary(t('Close'), 'close'));
        new PanelDialog(this, t('About AceCardGames'), html, {}, function () { }, false);
    }

    // the cards4win logo: a light blue and an amber card face down, on them a white card with a spade
    private static logo = '<svg class="about-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" aria-hidden="true">' +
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

    // the statistics of the current player for every game, like cards4win
    private showStatistics(): void {
        var _this = this;
        var player = Store.data.player;
        var render = function (): string {
            var html = '<table class="dlg-table stats-table"><tr><th>' + t('Game') + '</th><th class="num">' + t('Played') + '</th><th class="num">' + t('Won') + '</th><th class="num">' + t('Win %') + '</th>';
            // on a phone the headers are short, so that the table fits the width of the screen
            var head = function (long: string, short: string): string { return '<th class="num"><span class="th-long">' + long + '</span><span class="th-short">' + short + '</span></th>'; };
            html += '<th class="num">' + t('Streak') + '</th>' + head(t('Best streak'), t('Best')) + head(t('Best time'), t('Time')) + head(t('Fewest moves'), t('Moves')) + '</tr>';
            var games = _this.byPlayed(GameCatalog.games);
            for (var i = 0; i < games.length; i++) {
                var g = games[i];
                var s = Store.stats(player, g.type);
                var here = g.type == _this.cardGame.type ? ' style="font-weight:600;"' : '';
                html += '<tr' + here + '><td>' + t(g.title) + '</td><td class="num">' + s.played + '</td><td class="num">' + s.won + '</td><td class="num">' + _this.percent(s) + '</td>';
                html += '<td class="num">' + s.streak + '</td><td class="num">' + s.bestStreak + '</td>';
                html += '<td class="num">' + (s.won ? _this.formatTime(s.bestTime) : '-') + '</td><td class="num">' + (s.won && s.bestMoves !== null ? s.bestMoves : '-') + '</td></tr>';
            }
            html += '</table>';
            html += PanelDialog.actions(PanelDialog.button(t('Reset'), 'reset') + PanelDialog.button(t('Close'), 'close'));
            return html;
        };
        var title = t('Statistics') + ' <span class="dlg-sub">(' + this.escape(Store.playerName(player)) + ')</span>';
        var dialog = new PanelDialog(this, title, render(), {
            reset: function () {
                setTimeout(function () {
                    new ConfirmDialog(_this, t('Set the statistics of all games back to zero?'), function (ok: boolean) {
                        if (!ok) return;
                        Store.clearStats(player);
                        // the game on the table counts again from its next move
                        var s = Store.data.session;
                        if (s && !s.finished) s.started = false;
                        _this.updateSession();
                        Store.save();
                    }, t('Reset statistics'), t('Reset'));
                }, 0);
            },
        });
    }

    private escape(s: string): string {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // the unfinished game of the old player counts as lost, the new player starts a new deal
    private switchPlayer(id: string): void {
        this.abandonSession();
        Store.data.player = id;
        Store.save();
        Store.data.session = null;
        this.newGame();
    }

    // ---------- winning ----------

    private celebrate(): void {
        var _this = this;
        var s = Store.data.session;
        var counted = false;
        if (s && !s.finished) {
            this.updateSession();
            s.finished = true;
            if (s.started && !s.demo) {
                Store.win(s.player, this.cardGame.type, s.elapsed, s.moves);
                if (s.daily) Store.setDailyResult(s.player, this.cardGame.type, s.daily, 'won');
                counted = true;
            }
            Store.save();
        }
        this.celebrating = true;
        Sound.win();
        var message = function () {
            // like cards4win: the game, its time and moves, and how many games were won
            var g = GameCatalog.info(_this.cardGame.type);
            var text = s ? t('You won game {0} of {1} in {2}, with {3} moves.', _this.cardGame.number, t(g.title), _this.formatTime(s.elapsed), s.moves)
                : t('You won game {0} of {1}.', _this.cardGame.number, t(g.title));
            var st = Store.stats(Store.data.player, _this.cardGame.type);
            text += '<div class="dlg-stats">';
            text += '<div><b>' + t('{0} of {1}', st.won, st.played) + '</b><span>' + t('Games won') + '</span></div>';
            text += '<div><b>' + _this.percent(st) + '</b><span>' + t('Win %') + '</span></div>';
            text += '<div><b>' + st.streak + '</b><span>' + t('Won in a row') + '</span></div>';
            text += '</div>';
            if (!counted) text += '<div class="dlg-small">' + (s && s.demo ? t('The demo played, so this game does not count.') : t('This game was not counted.')) + '</div>';
            text += t('Deal a new game?');
            new ConfirmDialog(_this, text, function (yes: boolean) {
                // without a new deal the won game stays on the table (still celebrating, so it is not
                // celebrated again); the menu deals the next one
                if (!yes) return;
                _this.celebrating = false;
                Store.data.session = null;
                _this.newGame();
            }, t('You won!'), t('New game'), t('Not now'));
        };
        var root = document.getElementById(this.id) as HTMLElement;
        var board = root.querySelector('.c4w-board') as HTMLElement | null;
        if (!Store.data.options.animation || !board) {
            message();
            return;
        }
        // the top card of every foundation, then the cards under them
        var piles: HTMLImageElement[][] = [];
        var stacks = this.cardGame.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            if (!stacks[i].foundation) continue;
            var pile: HTMLImageElement[] = [];
            for (var j = 0; j < stacks[i].cards.length; j++) {
                var img = $(board).find('.stack[data-num="' + i + '"] .card[data-num="' + j + '"] > img')[0] as HTMLImageElement | undefined;
                if (img) pile.push(img);
            }
            piles.push(pile);
        }
        var cards: HTMLImageElement[] = [];
        for (var more = true; more;) {
            more = false;
            for (var i = 0; i < piles.length; i++) {
                var top = piles[i].pop();
                if (top) { cards.push(top); more = true; }
            }
        }
        new WinAnimation(root, board, cards, message);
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

    private tapCard(e: any) {
        var stack = parseInt($(e.currentTarget).parents('.stack').addBack('.stack').attr('data-num') as string);
        this.userMove(new SolitaireMove('doubleClick', stack));
        return false;
    }

    private bindMenus(): void {
        var _this = this;
        var root = $('#' + this.id);
        var click = this.click;
        var hovered = 0;
        root.find('.c4w-menu > a').on(click, function () {
            var menu = $(this).parent();
            var open = menu.hasClass('open') && Date.now() - hovered > 400;
            root.find('.c4w-menu').removeClass('open');
            if (!open) menu.addClass('open');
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
            _this.runCommand($(this).attr('data-cmd') as string);
            return false;
        });
    }

    private delayedResizeGame() {
        this.width = $(window).width()!
        this.height = $(window).height()!;
        this.redraw();
    }

    // remember where every stack and card is, and the zoom, so they can slide (and scale) from there
    private cardOffsets(): { zoom: number, at: { [key: string]: { left: number, top: number } } } {
        var at: { [key: string]: { left: number, top: number } } = {};
        $('#' + this.id + ' .stack[data-num], #' + this.id + ' .card[data-id]').each(function () {
            var o = $(this).offset();
            if (o) at[SolitairePlayer.slideKey(this as HTMLElement)] = { left: o.left, top: o.top };
        });
        return { zoom: this.zoom, at: at };
    }

    private static slideKey(el: HTMLElement): string {
        return el.classList.contains('card') ? 'c' + el.getAttribute('data-id') : 's' + el.getAttribute('data-num');
    }

    // Slide moved cards from their old place (FLIP: first, last, invert, play). When the zoom changed
    // (a long column makes the table smaller) the stacks and the cards also scale from their old size.
    // A card lies inside its stack, or inside the card under it, and moves with it: its own transform is
    // what is left after the transform of the element it lies in.
    private slideCards(before: { zoom: number, at: { [key: string]: { left: number, top: number } } }): void {
        var scale = before.zoom && this.zoom ? before.zoom / this.zoom : 1;
        var nodes = $('#' + this.id + ' .stack[data-num], #' + this.id + ' .card[data-id]').toArray() as HTMLElement[];
        // where every element is now, measured before any of them is moved
        var now: { x: number, y: number }[] = [];
        for (var i = 0; i < nodes.length; i++) {
            var o = $(nodes[i]).offset() || { left: 0, top: 0 };
            now.push({ x: o.left, y: o.top });
        }
        // for every element, where it starts on the screen and in which size (parents come first)
        var start: { [index: number]: { x: number, y: number, s: number } } = {};
        var moved: HTMLElement[] = [];
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            var parentEl = $(el).parent().closest('.card[data-id], .stack[data-num]')[0] as HTMLElement | undefined;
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
            if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(s - 1) < 0.001) continue;
            el.style.transition = 'none';
            el.style.transformOrigin = '0 0';
            el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)' + (Math.abs(s - 1) < 0.001 ? '' : ' scale(' + s + ')');
            moved.push(el);
            // a card that goes to another place passes over the other stacks
            if (el.classList.contains('card') && (Math.abs(dx) >= 1 || Math.abs(dy) >= 1)) {
                el.style.zIndex = '50';
                var stack = $(el).closest('.stack')[0] as HTMLElement | undefined;
                if (stack) { stack.style.zIndex = '50'; moved.push(stack); }
            }
        }
        if (!moved.length) return;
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
    }

    // a new game is dealt like in cards4win: row by row over the piles, every card flies from the
    // stock (or from above the table when there is none), showing its back until it leaves
    private dealCards(board: HTMLElement): void {
        var stacks = this.cardGame.getStacks();
        var area = board.getBoundingClientRect();
        var deck = -1;
        for (var i = 0; i < stacks.length; i++) if (stacks[i].type == 'deck') { deck = i; break; }
        var piles: HTMLElement[][] = [];
        var rows = 0;
        for (var i = 0; i < stacks.length; i++) {
            var cards: HTMLElement[] = [];
            if (i != deck) {
                $(board).find('.stack[data-num="' + i + '"] .card > img').each(function () { cards.push(this as HTMLElement); });
            }
            piles.push(cards);
            rows = Math.max(rows, cards.length);
        }
        var order: HTMLElement[] = [];
        for (var row = 0; row < rows; row++) {
            for (var i = 0; i < piles.length; i++) if (row < piles[i].length) order.push(piles[i][row]);
        }
        if (!order.length) return;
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
        var back = this.images.url('back-' + (Store.data.options.back == 'red' ? 'red' : 'blue'), this.cardSize.w, this.cardSize.h);
        var step = Math.min(22, 700 / order.length);
        var left = order.length;
        order.forEach(function (img, i) {
            var r = img.getBoundingClientRect();
            var face = (img as HTMLImageElement).src;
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
                    if (fly.parentNode) fly.parentNode.removeChild(fly);
                    if (--left == 0 && layer.parentNode) layer.parentNode.removeChild(layer);
                }, 270);
            }, 80 + i * step);
        });
    }

    // every card of the game as a bitmap in advance, the card back first
    private preloadCards(): void {
        if (!this.cardSize.w) return;
        var files = ['back-' + (Store.data.options.back == 'red' ? 'red' : 'blue')];
        var suits = ['spades', 'hearts', 'clubs', 'diamonds'];
        for (var s = 0; s < suits.length; s++) {
            for (var r = 1; r <= 13; r++) files.push(suits[s] + '-' + r);
        }
        this.images.preload(files, this.cardSize.w, this.cardSize.h);
    }

    private redraw(): void {
        var _this = this;
        this.clearHighlight();
        this.updating = true;
        if (!this.picking) {
            var state = this.cardGame.toHashString();
            history.replaceState(null, '', '#' + state);
            var session = Store.data.session;
            if (session && session.key == this.gameKey(this.cardGame) && session.state != state) {
                session.state = state;
                Store.save();
            }
        }
        window.setTimeout(function () {
            _this.updating = false;
        }, 0);
        var effects = Store.data.options.effects;
        var before = effects ? this.cardOffsets() : { zoom: 0, at: {} };
        var dealing = this.dealing;
        var idElement = document.querySelector("#" + this.id) as HTMLElement;
        $(idElement).toggleClass('fx', effects).toggleClass('no-status', !Store.data.options.counters).addClass('c4w');
        // keep an open dialog (a redraw after a resize must not close it)
        var dialog = $(idElement).find('div.dialog').detach();
        // the cards fill the space between the menu bar and the status bar
        idElement.innerHTML = this.drawShell();
        var board = idElement.querySelector('.c4w-board') as HTMLElement;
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
        if (dialog.length) $(idElement).find('div:first').prepend(dialog);
        this.dealing = false;
        if (effects && dealing) this.dealCards(board);
        if (effects && !dealing) this.slideCards(before);
        var click = this.click;
        // while the game moves by itself the cards wait (a redraw would drop a card in the hand)
        if (!this.paused && !this.demoTimer && !this.celebrating && !this.autoTimer) {
            $('.card.drag').draggable({ revert: true, scroll: false, revertDuration: 100 });
            if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
                // on a touch screen one tap puts a card away
                $('.card.open.top').on(click, this.tapCard.bind(this));
            } else {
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
    }
}
