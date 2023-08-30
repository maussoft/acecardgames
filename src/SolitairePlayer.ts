import { Rectangle } from "./Rectangle.js";
import { PlayingCard } from "./PlayingCard.js";
import { AlertDialog } from "./Dialogs/AlertDialog.js";
import { PromptDialog } from "./Dialogs/PromptDialog.js";
import { ConfirmDialog } from "./Dialogs/ConfirmDialog.js";
import { SolitaireMove } from "./SolitaireMove.js";
import { SolitaireGame } from "./SolitaireGame.js";

import { Klondike } from "./Games/Klondike.js";
import { FreeCell } from "./Games/FreeCell.js";
import { BakersDozen } from "./Games/BakersDozen.js";
import { Yukon } from "./Games/Yukon.js";
import { Carpet } from "./Games/Carpet.js";
import { PasSeul } from "./Games/PasSeul.js";
import { Golf } from "./Games/Golf.js";
import { EightOff } from "./Games/EightOff.js";
import { Fortress } from "./Games/Fortress.js";
import { SpiderFourSuits } from "./Games/SpiderFourSuits.js";
import { SpiderTwoSuits } from "./Games/SpiderTwoSuits.js";
import { SpiderOneSuit } from "./Games/SpiderOneSuit.js";

export class SolitairePlayer {

    public id: string;
    public zoom = 2;

    private offsetx = 0;
    private measured = new Rectangle(0, 0, 0, 0);
    private updating = false;
    private returnUrl: string;
    private width: number;
    private height: number;
    private resizeTimer: ReturnType<typeof setTimeout>;
    private cardGame: SolitaireGame;

    public constructor(id: string, game: string, returnUrl: string) {
        var _this = this;
        this.id = id;
        this.returnUrl = returnUrl;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.cardGame = this.createGame(game);
        $(window).on('hashchange', function () { _this.hashChange(game, ''); });
        this.resizeTimer = 0;
        $(window).on('resize', function () { _this.resizeGame(); });
        this.redraw();
    }

    private createGame(type: string, number: number | false = false, moves: SolitaireMove[] = []): SolitaireGame {
        if (number === false) {
            number = Math.floor(Math.random() * 1000000);
        }
        switch (type) {
            case 'klondike': return new Klondike(type, number, moves);
            case 'free-cell': return new FreeCell(type, number, moves);
            case 'bakers-dozen': return new BakersDozen(type, number, moves);
            case 'yukon': return new Yukon(type, number, moves);
            case 'carpet': return new Carpet(type, number, moves);
            case 'pas-seul': return new PasSeul(type, number, moves);
            case 'golf': return new Golf(type, number, moves);
            case 'eight-off': return new EightOff(type, number, moves);
            case 'fortress': return new Fortress(type, number, moves);
            case 'spider-four-suits': return new SpiderFourSuits(type, number, moves);
            case 'spider-two-suits': return new SpiderTwoSuits(type, number, moves);
            case 'spider-one-suit': return new SpiderOneSuit(type, number, moves);
        }
        throw "Unknown solitaire game type: " + type;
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

    private hashChange(game: string, hash: string): void {
        if (this.updating) return;
        var hash = window.location.hash.substring(1);
        this.cardGame = this.createGameFromString(hash || game);
        this.redraw();
    }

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
        if (this.hasFullScreen()) {
            html += '<div style="position:absolute; left:' + (this.width / 2 - this.zoom * 120) + 'px;">';
            html += this.drawButton('toggle full screen', 'Full Screen', 'fullscreen') + ' ';
            html += '</div>';
        }
        html += '<div style="float:left;">';
        var title = this.cardGame.getTitle();
        html += this.drawButton(title + '&nbsp; #' + this.cardGame.number, 'Choose Game', 'number') + ' ';
        html += this.drawButton('&nbsp;&#9100;&nbsp;', 'Undo Move', 'undo') + ' ';
        html += '</div>';
        html += '<div style="float:right;">';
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

    private drawStack(stack: any, num: number): string {
        var classes = ['stack'];
        var html = '';
        if (stack.cards.length == 0) classes.push('empty');
        if (stack.type == 'deck') classes.push('deck');
        if (stack.type == 'ace') {
            html += this.addGraphic(this.getPosition(stack.x, stack.y), 'object-stack', classes, num);
        } else {
            html += this.addGraphic(this.getPosition(stack.x, stack.y), 'stack', classes, num);
        }
        var dx = 0, dy = 0;
        for (var i = 0; i < stack.cards.length; i++) {
            var card = stack.cards[i];
            var drag = i + stack.maxdrag >= stack.cards.length;
            var top = i == stack.cards.length - 1;
            html += this.drawCard(dx, dy, card, drag, top, i);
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

    private drawCard(x: number, y: number, card: PlayingCard, drag: boolean, top: boolean, num: number): string {
        var classes = ['card'];
        var html = '';
        if (top) classes.push('top');
        if (card.open) {
            if (drag) classes.push('drag');
            classes.push('open');
            html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num);
        } else {
            classes.push('closed');
            html += this.addGraphic(this.getCardPosition(x, y), 'closed', classes, num);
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
        var h = 200 * this.zoom; // card height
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
        var h = 200 * this.zoom; // card height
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

    private addGraphic(pos: Rectangle, name: string, classes: string[], num: number) {
        var html = '';
        html += '<div style="left:' + pos.x + 'px;top:' + pos.y + 'px;';
        //html += '<div style="left:' + pos.x + 'px;top:' + pos.y + 'px;width:' + pos.w + 'px;height:' + pos.h + 'px;';
        //html += 'background-image:url(\'/img/cards.svg#' + name + '\');';
        html += 'position:absolute;" data-num="' + num + '" ';
        html += 'class="' + classes.join(' ') + '">';
        html += '<svg role="img" viewBox="0,0,150,200" ';
        html += 'width="' + pos.w + '" height="' + pos.h + '">';
        html += '<use xlink:href="#' + name + '"/></svg>';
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
            if (this.cardGame.move(new SolitaireMove('move', 0, source, amount, bestTarget))) {
                this.redraw();
            }
        }
    }

    public clickCard(e: any) {
        var stack = parseInt($(e.currentTarget).parents('.stack').addBack('.stack').attr('data-num') as string);
        if (this.cardGame.move(new SolitaireMove('click', stack))) {
            this.redraw();
        }
        return false;
    }

    private doubleClickCard(e: any) {
        var target = e.currentTarget as EventTarget;
        if (parseInt($(target).attr('data-click') || '') == 1) {
            var stack = parseInt($(target).parents('.stack').addBack('.stack').attr('data-num') as string);
            if (this.cardGame.move(new SolitaireMove('doubleClick', stack))) {
                this.redraw();
            };
            $(target).attr('data-click', 0);
        } else {
            $(target).attr('data-click', 1);
            setTimeout(function () { $(target).attr('data-click', 0); }, 250);
        }
        return false;
    }

    private chooseGameNumber() {
        var _this = this;
        var title = this.cardGame.getTitle();
        new PromptDialog(this, title + ', game', "" + this.cardGame.number, function (number: string) {
            if (number.length) {
                _this.cardGame = _this.createGame(_this.cardGame.type, parseInt(number));
                _this.redraw();
            }
        });
        return false;
    }

    private restartGame() {
        var _this = this;
        new ConfirmDialog(this, 'Are you sure you want to restart?', function (confirmed: boolean) {
            if (!confirmed) return;
            _this.cardGame = _this.createGame(_this.cardGame.type, _this.cardGame.number);
            _this.redraw();
        });
        return false;
    }

    private endGame() {
        var _this = this;
        new ConfirmDialog(this, 'Are you sure you want to quit?', function (confirmed: boolean) {
            if (!confirmed) return;
            document.location = _this.returnUrl;
        });
        return false;
    }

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

    private hasFullScreen() {
        if (this.isFullScreen()) return true;
        if ($(window).height()! >= 500) return false;
        if (!window.document.fullscreenElement) return false;
        var doc = window.document;
        var docEl = doc.documentElement;
        return docEl.requestFullscreen;
    }

    private toggleFullScreen(): boolean {
        var doc = window.document;
        var docEl = doc.documentElement;

        var requestFullScreen = docEl.requestFullscreen;
        var cancelFullScreen = doc.exitFullscreen;

        if (!this.isFullScreen()) {
            requestFullScreen.call(docEl);
        }
        else {
            cancelFullScreen.call(doc);
        }
        return false;
    }

    private delayedResizeGame() {
        this.width = $(window).width()!
        this.height = $(window).height()!;
        this.redraw();
    }

    private undoMove() {
        if (this.cardGame.moves.length > 0) {
            this.cardGame = this.createGame(this.cardGame.type, this.cardGame.number, this.cardGame.moves.slice(0, -1));
            this.redraw();
        }
        return false;
    }

    private redraw(): void {
        var _this = this;
        this.updating = true;
        history.replaceState(null, '', '#' + this.cardGame.toHashString());
        window.setTimeout(function () {
            _this.updating = false;
        }, 0);
        this.zoom = 1;
        this.offsetx = 0;
        this.measured = { x: 0, y: 0, w: 0, h: 0 };
        this.drawGame();
        this.zoom = Math.min(this.width / (this.measured.w - this.offsetx), this.height / this.measured.h);
        this.offsetx = Math.max(0, (this.width - this.measured.w * this.zoom) / 2);
        var idElement = document.querySelector("#" + this.id) as HTMLElement;
        idElement.innerHTML = this.drawGame();
        var click = ('MouseEvent' in window) ? 'click' : 'touchend';
        $('.card.drag').draggable({ revert: true, scroll: false, revertDuration: 100 });
        $('.card.open.top').on(click, this.doubleClickCard.bind(this));
        $('.stack.empty,.card.open.top').droppable({ tolerance: "touch", drop: this.dropCards.bind(this) });
        $('.stack.empty,.card.closed.top').on(click, this.clickCard.bind(this));
        $('.stack.deck,.card.closed.top').css('cursor', 'pointer');
        $('.button.number').on(click, this.chooseGameNumber.bind(this));
        $('.button.undo').on(click, this.undoMove.bind(this));
        if (this.hasFullScreen()) {
            $('.button.fullscreen').on(click, this.toggleFullScreen.bind(this));
        }
        $('.button.restart').on(click, this.restartGame.bind(this));
        $('.button.end').on(click, this.endGame.bind(this));
        if (this.cardGame.won) {
            setTimeout(function () {
                new AlertDialog(_this, 'Congratulations, you\'ve won!', function () {
                    _this.cardGame = _this.createGame(_this.cardGame.type);
                    _this.redraw();
                });
            }.bind(this), 0);
        }
    }
}

