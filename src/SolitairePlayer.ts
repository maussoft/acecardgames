import { Rectangle } from "./Rectangle.js";
import { PlayingCard } from "./PlayingCard.js";
import { CardGame } from "./CardGame.js";
import { AlertDialog } from "./Dialogs/AlertDialog.js";
import { PromptDialog } from "./Dialogs/PromptDialog.js";
import { ConfirmDialog } from "./Dialogs/ConfirmDialog.js";

class SolitairePlayer {

    id: string;
    zoom = 2;
    offsetx = 0;
    measured = new Rectangle(0, 0, 0, 0);
    initialized = false;
    updating = false;
    returnUrl: string;
    width: number;
    height: number;
    resizeTimer: ReturnType<typeof setTimeout>;
    cardGame: CardGame;

    constructor(id: string, game: string, returnUrl: string) {
        var _this = this;
        this.id = id;
        this.returnUrl = returnUrl;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.cardGame = new CardGame(game);
        $(window).on('hashchange', function () { _this.hashChange(game, ''); });
        this.resizeTimer = 0;
        $(window).on('resize', function () { _this.resizeGame(); });
        this.move(false);
    }

    hashChange(game: string, hash: string): void {
        if (this.updating) return;
        var hash = window.location.hash.substring(1);
        this.cardGame = new CardGame(hash || game);
        this.move(false);
    }

    drawButton(text: string, title: string, className: string): string {
        var html = '';
        html += '<a title="' + title + '" href="#" style="text-decoration: none; padding: ' + (this.zoom * 5) + 'px ' + (this.zoom * 10) + 'px; color: #8b8"';
        html += 'class="button ' + className + '" ';
        html += 'onMouseOver="this.style.color=\'white\'; this.style.backgroundColor=\'#282\'" ';
        html += 'onMouseOut="this.style.color=\'inherit\'; this.style.backgroundColor=\'inherit\'">';
        html += text + '</a>';
        return html;
    }

    drawGameState(gameState: any): string {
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
        html += this.drawButton(gameState.title + '&nbsp; #' + gameState.number, 'Choose Game', 'number') + ' ';
        html += this.drawButton('&nbsp;<i class="icon-reply"></i>&nbsp;', 'Undo Move', 'undo') + ' ';
        html += '</div>';
        html += '<div style="float:right;">';
        html += this.drawButton('&nbsp;<i class="icon-reload"></i>&nbsp;', 'Restart Game', 'restart') + ' ';
        html += this.drawButton('&nbsp;<i class="icon-cross_mark"></i>&nbsp;', 'Exit Game', 'end') + ' ';
        html += '</div></div>';
        for (var i = 0; i < gameState.stacks.length; i++) {
            html += this.drawStack(gameState.stacks[i], i);
        }
        html += '</div>';
        return html;
    }

    drawStack(stack: any, num: number): string {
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
            if (card.rank) {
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
    };

    drawCard(x: number, y: number, card: PlayingCard, drag: boolean, top: boolean, num: number): string {
        var classes = ['card'];
        var html = '';
        if (top) classes.push('top');
        if (card.rank) {
            if (drag) classes.push('drag');
            classes.push('open');
            html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num);
        } else {
            classes.push('closed');
            html += this.addGraphic(this.getCardPosition(x, y), 'closed', classes, num);
        }
        return html;
    };

    round(val: number, precision: number): number {
        var p = Math.pow(10, precision);
        return Math.round(p * val) / p;
    };

    getPosition(x: number, y: number): Rectangle {
        var mx = 40 * this.zoom; // horizontal stack spacing
        var my = 50 * this.zoom; // vertical stack spacing
        var w = 150 * this.zoom; // card width
        var h = 200 * this.zoom; // card height
        var ox = this.offsetx; // x offset
        var oy = 65 * this.zoom; // y offset
        var x = ox + this.round(mx / 2 + x * (w + mx), 2);
        var y = oy + this.round(my / 2 + y * (h + my), 2);
        var r = x + w + mx / 2;
        var b = y + h + my / 2;
        this.measured.x = x;
        this.measured.y = y;
        if (r > this.measured.w) this.measured.w = r;
        if (b > this.measured.h) this.measured.h = b;
        return new Rectangle(x, y, w, h);
    };

    getCardPosition(x: number, y: number): Rectangle {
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
    };

    addGraphic(pos: Rectangle, name: string, classes: string[], num: number) {
        var html = '';
        html += '<div style="left:' + pos.x + 'px;top:' + pos.y + 'px;width:' + pos.w + 'px;height:' + pos.h + 'px;';
        html += 'background-image: url(\'img/cards.svg#' + name + '-view\'); background-size: contain;';
        html += 'position:absolute;" data-num="' + num + '" ';
        html += 'class="' + classes.join(' ') + '">';
        /*html += '<img src="img/cards.svg#' + name + '-view" alt="three circles" style="width:' + pos.w + 'px;height:' + pos.h + 'px;" />';
        html += '<svg role="img" viewBox="0,0,150,200" ';
        html += 'width="' + pos.w + '" height="' + pos.h + '">';
        html += '<use xlink:href="#' + name + '"/></svg>';
        */
        return html;
    };

    bestDropTarget(card: HTMLElement, source: number): any {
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

    dropCards(e: any, ui: any) {
        var amount = ui.draggable.find(".card").length + 1;
        var source = ui.draggable.parents('.stack').attr('data-num');
        var target = $(e.target).parents('.stack').addBack('.stack').attr('data-num');
        var bestTarget = this.bestDropTarget(ui.draggable, source);
        if (target == bestTarget) {
            this.move({ action: 'move', source: source, target: bestTarget, amount: amount });
        }
    };

    clickCard(e: any) {
        var stack = $(e.currentTarget).parents('.stack').addBack('.stack').attr('data-num');
        this.move({ action: 'click', stack: stack });
        return false;
    };

    doubleClickCard(e: any) {
        var target = e.currentTarget as EventTarget;
        if (parseInt($(target).attr('data-click') || '') == 1) {
            var stack = $(target).parents('.stack').addBack('.stack').attr('data-num');
            this.move({ action: 'doubleClick', stack: stack });
            $(target).attr('data-click', 0);
        } else {
            $(target).attr('data-click', 1);
            setTimeout(function () { $(target).attr('data-click', 0); }, 250);
        }
        return false;
    };

    chooseGameNumber() {
        var _this = this;
        var gameState = this.cardGame.serialize();
        new PromptDialog(this, gameState.title + ', game', "" + gameState.number, function (number: any | false) {
            if (number !== false) {
                var str = gameState.type;
                if (number.length && !isNaN(parseInt(number))) {
                    str += '_' + parseInt(number);
                }
                _this.cardGame = new CardGame(str);
                _this.move(false);
            }
        });
        return false;
    };

    restartGame() {
        var _this = this;
        new ConfirmDialog(this, 'Are you sure you want to restart?', function (confirmed: boolean) {
            if (!confirmed) return;
            var gameState = _this.cardGame.serialize();
            _this.cardGame = new CardGame(gameState.type);
            _this.move(false);
        });
        return false;
    };

    endGame() {
        var _this = this;
        new ConfirmDialog(this, 'Are you sure you want to quit?', function (confirmed: boolean) {
            if (!confirmed) return;
            document.location = _this.returnUrl;
        });
        return false;
    }

    resizeGame() {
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

    isFullScreen() {
        return window.document.fullscreenElement;
    }

    hasFullScreen() {
        if (this.isFullScreen()) return true;
        if ($(window).height()! >= 500) return false;
        if (!window.document.fullscreenElement) return false;
        var doc = window.document;
        var docEl = doc.documentElement;
        return docEl.requestFullscreen;
    }

    toggleFullScreen() {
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

    delayedResizeGame() {
        this.width = $(window).width()!
        this.height = $(window).height()!;
        this.move(false);
    }

    showHelp() {
        document.location = this.returnUrl;
        return false;
    }

    undoMove() {
        this.move({ action: 'undo' });
        return false;
    }

    move(data: any) {
        var _this = this;
        if (!data || this.cardGame.move(data)) {
            this.updating = true;
            var state = this.cardGame.save();
            history.replaceState(null, '', '#' + state);
            window.setTimeout(function () {
                _this.updating = false;
            }, 0);
            var gameState = this.cardGame.serialize();
            this.zoom = 1;
            this.offsetx = 0;
            this.measured = { x: 0, y: 0, w: 0, h: 0 };
            this.drawGameState(gameState);
            this.zoom = Math.min(this.width / (this.measured.w - this.offsetx), this.height / this.measured.h);
            this.offsetx = Math.max(0, (this.width - this.measured.w * this.zoom) / 2);
            var idElement = document.querySelector("#" + this.id) as HTMLElement;
            idElement.innerHTML = this.drawGameState(gameState);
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
            if (gameState.won) {
                setTimeout(function () {
                    new AlertDialog(_this, 'Congratulations, you\'ve won!', function () {
                        _this.cardGame = new CardGame(gameState.type);
                        _this.move(false);
                    });
                }.bind(this), 0);
            }
        }
    };
}

export { SolitairePlayer };