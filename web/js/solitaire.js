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
define("Dialogs/AlertDialog", ["require", "exports", "Dialog"], function (require, exports, Dialog_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.AlertDialog = void 0;
    var AlertDialog = /** @class */ (function (_super) {
        __extends(AlertDialog, _super);
        function AlertDialog(parent, message, then) {
            var _this = this;
            var zoom = parent.zoom;
            var style = 'margin-left:' + (zoom * 10) + 'px; color: #333; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: ' + (zoom * 28) + 'px; border: ' + (zoom * 2) + 'px solid silver;';
            var label = $(document.createElement('label')).html(message + ' &nbsp;');
            var ok = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 100) + 'px; background-color: silver; -webkit-appearance: none;').val("Ok");
            var form = $(document.createElement('form')).append(label).append(ok);
            var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
            _this = _super.call(this, parent, form, then) || this;
            ok.on(click, _this.close.bind(_this, then, true));
            form.on("submit", _this.close.bind(_this, then, true));
            return _this;
        }
        return AlertDialog;
    }(Dialog_js_1.Dialog));
    exports.AlertDialog = AlertDialog;
});
define("Dialogs/PromptDialog", ["require", "exports", "Dialog"], function (require, exports, Dialog_js_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.PromptDialog = void 0;
    var PromptDialog = /** @class */ (function (_super) {
        __extends(PromptDialog, _super);
        function PromptDialog(parent, message, value, then) {
            var _this = this;
            var zoom = parent.zoom;
            var style = 'margin-left:' + (zoom * 10) + 'px; color: #333; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: ' + (zoom * 28) + 'px; border: ' + (zoom * 2) + 'px solid silver;';
            var input = $(document.createElement('input')).attr('style', style + ' width:' + (zoom * 150) + 'px;').val(value);
            var label = $(document.createElement('label')).html(message);
            var ok = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 100) + 'px; background-color: silver; -webkit-appearance: none;').val("Ok");
            var cancel = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 130) + 'px; background-color: silver; -webkit-appearance: none;').val("Cancel");
            var form = $(document.createElement('form')).append(label).append(input).append(ok).append(cancel);
            var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
            _this = _super.call(this, parent, form, then) || this;
            _this.input = input;
            ok.on(click, _this.onOk.bind(_this, then));
            cancel.on(click, _this.close.bind(_this, then, ''));
            form.on("submit", _this.onOk.bind(_this, then));
            return _this;
        }
        PromptDialog.prototype.onOk = function (then) {
            this.close(then, this.input.val());
        };
        return PromptDialog;
    }(Dialog_js_2.Dialog));
    exports.PromptDialog = PromptDialog;
});
define("Dialogs/ConfirmDialog", ["require", "exports", "Dialog"], function (require, exports, Dialog_js_3) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ConfirmDialog = void 0;
    var ConfirmDialog = /** @class */ (function (_super) {
        __extends(ConfirmDialog, _super);
        function ConfirmDialog(parent, message, then) {
            var _this = this;
            var zoom = parent.zoom;
            var style = 'margin-left:' + (zoom * 10) + 'px; color: #333; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: ' + (zoom * 28) + 'px; border: ' + (zoom * 2) + 'px solid silver;';
            var label = $(document.createElement('label')).html(message + ' &nbsp;');
            var ok = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 100) + 'px; background-color: silver; -webkit-appearance: none;').val("Ok");
            var cancel = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 130) + 'px; background-color: silver; -webkit-appearance: none;').val("Cancel");
            var form = $(document.createElement('form')).append(label).append(ok).append(cancel);
            var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
            _this = _super.call(this, parent, form, then) || this;
            ok.on(click, _this.close.bind(_this, then, true));
            cancel.on(click, _this.close.bind(_this, then, false));
            form.on("submit", _this.close.bind(_this, then, true));
            return _this;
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
    var PanelDialog = /** @class */ (function (_super) {
        __extends(PanelDialog, _super);
        function PanelDialog(parent, title, html, handlers, then) {
            var _this_1 = this;
            if (then === void 0) { then = function () { }; }
            var zoom = parent.zoom;
            var body = $(document.createElement('div'));
            body.html('<div style="margin-bottom:' + (zoom * 16) + 'px;">' + title + '</div><div class="panel-content">' + html + '</div>');
            var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
            _this_1 = _super.call(this, parent, body, then) || this;
            _this_1.body = body;
            _this_1.then = then;
            var width = Math.min(window.innerWidth * 0.95, Math.max(zoom * 800, window.innerWidth * 0.6));
            body.css({ 'width': width + 'px', 'max-height': (window.innerHeight * 0.85) + 'px', 'overflow-y': 'auto', 'margin-top': (window.innerHeight * 0.05) + 'px', 'box-sizing': 'border-box' });
            var _this = _this_1;
            body.on(click, '[data-action]', function (e) {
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
        PanelDialog.prototype.dismiss = function () {
            this.close(this.then, false);
        };
        PanelDialog.button = function (label, action, value, title) {
            if (value === void 0) { value = ''; }
            if (title === void 0) { title = ''; }
            return '<a href="#" class="dlg-button" data-action="' + action + '" data-value="' + value + '" title="' + title + '">' + label + '</a>';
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
define("Games/SpiderFourSuits", ["require", "exports", "Stacks/DeckStack", "Stacks/SpiderAceStack", "Stacks/SpiderStack", "SolitaireGame"], function (require, exports, DeckStack_js_5, SpiderAceStack_js_1, SpiderStack_js_1, SolitaireGame_js_10) {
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
            return [
                new DeckStack_js_5.DeckStack(0, 0),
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
                if (!this.stacks[deck].empty()) {
                    for (var i = 0; i < spiders.length; i++) {
                        var stack = spiders[i];
                        var cards = this.stacks[deck].pop();
                        cards[0].open = true;
                        this.stacks[stack].push(cards);
                    }
                }
                return true;
            }
            else {
                return this.stacks[stack].onClick();
            }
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
define("GameCatalog", ["require", "exports", "Games/Klondike", "Games/FreeCell", "Games/BakersDozen", "Games/Yukon", "Games/Carpet", "Games/PasSeul", "Games/Golf", "Games/EightOff", "Games/Fortress", "Games/SpiderFourSuits", "Games/SpiderTwoSuits", "Games/SpiderOneSuit"], function (require, exports, Klondike_js_1, FreeCell_js_1, BakersDozen_js_1, Yukon_js_1, Carpet_js_1, PasSeul_js_1, Golf_js_1, EightOff_js_1, Fortress_js_1, SpiderFourSuits_js_3, SpiderTwoSuits_js_1, SpiderOneSuit_js_1) {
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
            return { type: type, title: type, winRate: 0.1 };
        };
        GameCatalog.exists = function (type) {
            for (var i = 0; i < this.games.length; i++) {
                if (this.games[i].type == type)
                    return true;
            }
            return false;
        };
        // wins needed for each medal: gold is 50 wins for FreeCell and 30 for Klondike
        GameCatalog.medalLevels = function (type) {
            var gold = Math.round(10 + 120 * this.info(type).winRate);
            var factors = [0.1, 0.4, 1, 2, 4];
            var levels = [];
            for (var i = 0; i < factors.length; i++) {
                levels.push(Math.max(1, Math.round(gold * factors[i])));
            }
            return levels;
        };
        GameCatalog.create = function (type, number, moves) {
            switch (type) {
                case 'klondike': return new Klondike_js_1.Klondike(type, number, moves);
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
            { type: 'klondike', title: 'Klondike', winRate: 0.2 },
            { type: 'free-cell', title: 'FreeCell', winRate: 0.33 },
            { type: 'bakers-dozen', title: "Baker's Dozen", winRate: 0.2 },
            { type: 'yukon', title: 'Yukon', winRate: 0.04 },
            { type: 'carpet', title: 'Carpet', winRate: 0.5 },
            { type: 'pas-seul', title: 'Pas Seul', winRate: 0.1 },
            { type: 'golf', title: 'Golf', winRate: 0.04 },
            { type: 'eight-off', title: 'Eight Off', winRate: 0.33 },
            { type: 'fortress', title: 'Fortress', winRate: 0.01 },
            { type: 'spider-four-suits', title: 'Spider Four Suits', winRate: 0.05 },
            { type: 'spider-two-suits', title: 'Spider Two Suits', winRate: 0.2 },
            { type: 'spider-one-suit', title: 'Spider One Suit', winRate: 0.67 },
        ];
        GameCatalog.medals = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Titanium'];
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
        // count every card and where it is
        MoveFinder.cardLocations = function (game) {
            var stacks = game.getStacks();
            var result = {};
            for (var i = 0; i < stacks.length; i++) {
                var where = stacks[i].foundation ? 'F' : (stacks[i].type == 'deck' ? 'S' : '');
                for (var j = 0; j < stacks[i].cards.length; j++) {
                    var c = stacks[i].cards[j];
                    var key = c.suit + '-' + c.rank;
                    if (!result[key])
                        result[key] = [];
                    result[key].push(where || (c.open ? 'O' : 'H'));
                }
            }
            return result;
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
        // SolSuite style score: -1 for every card, +5 for every card on a foundation
        MoveFinder.score = function (game) {
            return -52 * game.decks + 5 * this.foundationCards(game);
        };
        return MoveFinder;
    }());
    exports.MoveFinder = MoveFinder;
});
// Everything that is kept between visits, in localStorage.
define("Store", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Store = void 0;
    var Store = /** @class */ (function () {
        function Store() {
        }
        Store.defaults = function () {
            return {
                players: [{ id: 'p1', name: 'Player 1' }],
                player: 'p1',
                multi: false,
                options: { autoplay: 'safe', autoflip: true, sound: true, counters: true, confirm: true, animation: 8, effects: true },
                favorites: [],
                stats: {},
                daily: {},
                hiscores: [],
                session: null,
                bookmark: null,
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
            if (!data.players.length)
                data.players = Store.defaults().players;
            if (!Store.findPlayer(data, data.player))
                data.player = data.players[0].id;
            return data;
        };
        Store.save = function () {
            try {
                window.localStorage.setItem(Store.storageKey, JSON.stringify(Store.data));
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
            return p ? p.name : '?';
        };
        Store.addPlayer = function (name) {
            var n = 1;
            while (Store.findPlayer(Store.data, 'p' + n))
                n++;
            var p = { id: 'p' + n, name: name };
            Store.data.players.push(p);
            Store.save();
            return p;
        };
        Store.removePlayer = function (id) {
            if (Store.data.players.length <= 1)
                return;
            Store.data.players = Store.data.players.filter(function (p) { return p.id != id; });
            delete Store.data.stats[id];
            delete Store.data.daily[id];
            Store.data.hiscores = Store.data.hiscores.filter(function (h) { return h.player != id; });
            if (Store.data.player == id)
                Store.data.player = Store.data.players[0].id;
            Store.save();
        };
        Store.nextPlayer = function () {
            var players = Store.data.players;
            for (var i = 0; i < players.length; i++) {
                if (players[i].id == Store.data.player) {
                    Store.data.player = players[(i + 1) % players.length].id;
                    break;
                }
            }
            Store.save();
            return Store.player();
        };
        Store.emptyStats = function () {
            return {
                played: 0, won: 0, lost: 0, streak: 0, bestStreak: 0, worstStreak: 0, history: '',
                bestScore: null, bestTime: null, fewestMoves: null, totalScore: 0,
            };
        };
        Store.stats = function (player, type) {
            var all = Store.data.stats[player] || {};
            return all[type] || Store.emptyStats();
        };
        Store.record = function (player, type, number, won, score, time, moves) {
            if (!Store.data.stats[player])
                Store.data.stats[player] = {};
            var s = Store.stats(player, type);
            s.played++;
            s.totalScore += score;
            s.history = (s.history + (won ? 'W' : 'L')).slice(-1000);
            if (won) {
                s.won++;
                s.streak = s.streak > 0 ? s.streak + 1 : 1;
                s.bestStreak = Math.max(s.bestStreak, s.streak);
                if (s.bestTime === null || time < s.bestTime)
                    s.bestTime = time;
                if (s.fewestMoves === null || moves < s.fewestMoves)
                    s.fewestMoves = moves;
            }
            else {
                s.lost++;
                s.streak = s.streak < 0 ? s.streak - 1 : -1;
                s.worstStreak = Math.max(s.worstStreak, -s.streak);
            }
            if (s.bestScore === null || score > s.bestScore)
                s.bestScore = score;
            Store.data.stats[player][type] = s;
            if (won) {
                var list = Store.data.hiscores;
                list.push({ player: player, type: type, number: number, score: score, time: time, moves: moves, date: Store.today() });
                list.sort(function (a, b) { return b.score - a.score || a.time - b.time || a.moves - b.moves; });
                Store.data.hiscores = list.slice(0, 20);
            }
            Store.save();
        };
        Store.clearStats = function (player) {
            delete Store.data.stats[player];
            delete Store.data.daily[player];
            Store.data.hiscores = Store.data.hiscores.filter(function (h) { return h.player != player; });
            Store.save();
        };
        // sum of the best scores of all games
        Store.overallScore = function (player) {
            var all = Store.data.stats[player] || {};
            var total = 0;
            for (var type in all) {
                if (all[type].bestScore !== null)
                    total += all[type].bestScore;
            }
            return total;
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
        Store.isFavorite = function (type) {
            return Store.data.favorites.indexOf(type) >= 0;
        };
        Store.toggleFavorite = function (type) {
            var i = Store.data.favorites.indexOf(type);
            if (i >= 0)
                Store.data.favorites.splice(i, 1);
            else
                Store.data.favorites.push(type);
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
        Store.data = Store.load();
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
                '#game .card.peek > img { opacity: 0.75; box-shadow: 0 0 0 2px #fc0; }',
                '#game .hint img, #game .hint-target > img, #game .hint-target > svg { box-shadow: 0 0 0 4px #ff0, 0 0 18px 4px rgba(255,255,0,0.7); }',
                '#game .status { font-weight: normal; }',
                '#game .dlg-button { display: inline-block; margin: 0.2em 0.3em 0.2em 0; padding: 0.15em 0.6em; background: #282; color: #fff; text-decoration: none; border-radius: 0.2em; }',
                '#game .dlg-button:hover { background: #3a3; }',
                '#game .dlg-button.on { background: #8b8; color: #030; }',
                '#game .dlg-table { border-collapse: collapse; font-weight: normal; }',
                '#game .dlg-table th, #game .dlg-table td { padding: 0.1em 0.5em; border-bottom: 1px solid #383; text-align: left; }',
                '#game .dlg-table td.num, #game .dlg-table th.num { text-align: right; }',
                '#game .dlg-small { font-size: 70%; font-weight: normal; }',
                '#game .cal td { width: 2.2em; height: 1.6em; text-align: center; padding: 0; }',
                '#game .cal a { display: block; color: #fff; text-decoration: none; border-radius: 0.2em; }',
                '#game .cal a.won { background: #2a2; }',
                '#game .cal a.played { background: #a22; }',
                '#game .cal a.today { box-shadow: 0 0 0 2px #ff0; }',
                // faux 3D, only when the effects are on
                '#game.fx .card.flip-in { animation: acg-flip 0.35s ease-out; transform-origin: 50% 50%; }',
                '@keyframes acg-flip { 0% { transform: perspective(900px) rotateY(-90deg) scale(1.08); } 60% { transform: perspective(900px) rotateY(12deg) scale(1.04); } 100% { transform: perspective(900px) rotateY(0) scale(1); } }',
                '#game.fx .stack.deal-in { animation: acg-deal 0.45s cubic-bezier(.2,.7,.3,1) backwards; }',
                '@keyframes acg-deal { 0% { transform: perspective(900px) translate(-30vw, -40vh) rotateX(60deg) rotateZ(-25deg); opacity: 0; } 100% { transform: none; opacity: 1; } }',
                '#game.fx .card > img { transition: transform 0.15s ease-out, box-shadow 0.15s ease-out; }',
                '#game.fx .ui-draggable-dragging img { transform: perspective(800px) rotateX(12deg) rotateZ(-2deg) scale(1.06); box-shadow: 0 0 0 1px rgba(0,0,0,0.45), 8px 18px 22px rgba(0,0,0,0.55); }',
                '@media (hover: hover) { #game.fx .card.drag.top:hover > img { transform: perspective(800px) translateZ(14px) rotateX(4deg); box-shadow: 0 0 0 1px rgba(0,0,0,0.45), 3px 8px 10px rgba(0,0,0,0.45); } }',
                '#game.fx .hint > img, #game.fx .hint-target > img, #game.fx .hint-target > svg { animation: acg-pulse 0.7s ease-in-out infinite alternate; }',
                '@keyframes acg-pulse { from { transform: perspective(800px) translateZ(0); } to { transform: perspective(800px) translateZ(30px) rotateX(6deg); } }',
                '#game.fx .dialog > * { animation: acg-pop 0.3s cubic-bezier(.2,.8,.3,1.2); transform-origin: 50% 0; }',
                '@keyframes acg-pop { from { transform: perspective(900px) rotateX(-70deg) scale(0.8); opacity: 0; } to { transform: none; opacity: 1; } }',
                '@media (prefers-reduced-motion: reduce) { #game.fx * { animation: none !important; transition: none !important; } }',
            ].join('\n');
            var style = document.createElement('style');
            style.appendChild(document.createTextNode(css));
            document.head.appendChild(style);
        };
        Styles.installed = false;
        return Styles;
    }());
    exports.Styles = Styles;
});
// The cards bounce off the foundations and leave a trail, drawn flat on a canvas.
define("WinAnimation", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.WinAnimation = void 0;
    var WinAnimation = /** @class */ (function () {
        function WinAnimation(container, cards, seconds, then) {
            this.running = true;
            var _this = this;
            this.then = then;
            this.canvas = document.createElement('canvas');
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
            this.canvas.setAttribute('style', 'position:absolute; left:0; top:0; z-index:90; cursor:pointer;');
            container.appendChild(this.canvas);
            var stop = function (e) {
                e.preventDefault();
                e.stopPropagation();
                _this.stop();
            };
            this.canvas.addEventListener('mousedown', stop);
            this.canvas.addEventListener('touchstart', stop);
            var ctx = this.canvas.getContext('2d');
            var floor = this.canvas.height;
            var queue = cards.slice();
            var flyers = [];
            var w = cards.length ? cards[0].w : 0;
            var h = cards.length ? cards[0].h : 0;
            var frame = 0;
            var step = function () {
                if (!_this.running)
                    return;
                if (frame % 12 == 0 && queue.length) {
                    var c = queue.pop();
                    var img = new Image();
                    img.src = c.src;
                    var speed = 3 + Math.random() * 5;
                    flyers.push({ img: img, x: c.x, y: c.y, vx: Math.random() < 0.5 ? -speed : speed, vy: -Math.random() * 8 });
                }
                for (var i = 0; i < flyers.length; i++) {
                    var f = flyers[i];
                    f.vy += 0.6;
                    f.x += f.vx;
                    f.y += f.vy;
                    if (f.y + h > floor) {
                        f.y = floor - h;
                        f.vy = -f.vy * 0.75;
                    }
                    if (f.img.complete)
                        ctx.drawImage(f.img, f.x, f.y, w, h);
                }
                flyers = flyers.filter(function (f) { return f.x + w > 0 && f.x < _this.canvas.width; });
                frame++;
                if (!queue.length && !flyers.length) {
                    _this.stop();
                    return;
                }
                window.requestAnimationFrame(step);
            };
            window.requestAnimationFrame(step);
            this.timer = setTimeout(function () { _this.stop(); }, seconds * 1000);
        }
        WinAnimation.prototype.stop = function () {
            if (!this.running)
                return;
            this.running = false;
            clearTimeout(this.timer);
            if (this.canvas.parentNode)
                this.canvas.parentNode.removeChild(this.canvas);
            this.then();
        };
        return WinAnimation;
    }());
    exports.WinAnimation = WinAnimation;
});
define("SolitairePlayer", ["require", "exports", "Rectangle", "Dialogs/AlertDialog", "Dialogs/PromptDialog", "Dialogs/ConfirmDialog", "Dialogs/PanelDialog", "SolitaireMove", "GameCatalog", "MoveFinder", "Store", "Sound", "Styles", "WinAnimation"], function (require, exports, Rectangle_js_1, AlertDialog_js_1, PromptDialog_js_1, ConfirmDialog_js_1, PanelDialog_js_1, SolitaireMove_js_2, GameCatalog_js_2, MoveFinder_js_1, Store_js_1, Sound_js_1, Styles_js_1, WinAnimation_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitairePlayer = void 0;
    var SolitairePlayer = /** @class */ (function () {
        function SolitairePlayer(id, game, returnUrl, spritesUrl, cardsUrl) {
            if (cardsUrl === void 0) { cardsUrl = ''; }
            this.zoom = 2;
            this.offsetx = 0;
            this.measured = new Rectangle_js_1.Rectangle(0, 0, 0, 0);
            this.updating = false;
            this.redoStack = [];
            this.hints = [];
            this.hintKey = '';
            this.hintIndex = 0;
            this.hintTimer = null;
            this.demoTimer = null;
            this.demoSeen = {};
            this.paused = false;
            this.peek = false;
            this.celebrating = false;
            this.dealing = false;
            this.saveCounter = 0;
            var _this = this;
            this.id = id;
            this.returnUrl = returnUrl;
            this.spritesUrl = spritesUrl;
            this.cardsUrl = cardsUrl || spritesUrl.replace(/[^\/]*$/, '') + 'cards/';
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.click = ('MouseEvent' in window) ? 'click' : 'touchend';
            Styles_js_1.Styles.install();
            Sound_js_1.Sound.enabled = Store_js_1.Store.data.options.sound;
            if (!GameCatalog_js_2.GameCatalog.exists(game))
                game = GameCatalog_js_2.GameCatalog.games[0].type;
            var hash = window.location.hash.substring(1);
            var loaded = null;
            if (hash) {
                try {
                    loaded = this.createGameFromString(hash);
                }
                catch (e) {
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
                if (_this.demoTimer && !$(e.target).closest('.dialog').length)
                    _this.stopDemo('');
            });
            $(window).on('beforeunload pagehide', function () { Store_js_1.Store.save(); });
            setInterval(function () { _this.tick(); }, 1000);
            this.redraw();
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
                started: this.userMoves() > 0, finished: false, demo: false, daily: daily,
                score: MoveFinder_js_1.MoveFinder.score(this.cardGame), moves: this.userMoves(),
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
        // Count a game that was started and not finished as lost.
        // Returns the name of the next player in multi-player mode.
        SolitairePlayer.prototype.abandonSession = function () {
            var s = Store_js_1.Store.data.session;
            if (!s || !s.started || s.finished || s.demo)
                return '';
            s.finished = true;
            var type = s.key.split('_')[0];
            var number = parseInt(s.key.split('_')[1]);
            Store_js_1.Store.record(s.player, type, number, false, s.score, s.elapsed, s.moves);
            if (s.daily)
                Store_js_1.Store.setDailyResult(s.player, s.daily, 'played');
            return Store_js_1.Store.data.multi ? Store_js_1.Store.nextPlayer().name : '';
        };
        SolitairePlayer.prototype.updateSession = function () {
            var s = Store_js_1.Store.data.session;
            if (!s)
                return;
            s.score = MoveFinder_js_1.MoveFinder.score(this.cardGame);
            s.moves = this.userMoves();
            if (s.moves > 0 && !s.started) {
                s.started = true;
                if (s.daily)
                    Store_js_1.Store.setDailyResult(s.player, s.daily, 'played');
            }
        };
        // Start another deal (not used for undo and redo, which keep the session).
        SolitairePlayer.prototype.setGame = function (game, daily) {
            if (daily === void 0) { daily = ''; }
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
            if (next)
                new AlertDialog_js_1.AlertDialog(this, next + ', it is your turn.', function () { });
        };
        SolitairePlayer.prototype.newGame = function (type, daily) {
            if (type === void 0) { type = ''; }
            if (daily === void 0) { daily = ''; }
            this.setGame(this.createGame(type || this.cardGame.type), daily);
        };
        SolitairePlayer.prototype.hashChange = function (game, hash) {
            if (this.updating)
                return;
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
            if (!fromDemo)
                this.stopDemo('');
            var stacks = this.cardGame.getStacks();
            var target = move.action == 'move' ? stacks[move.target] : null;
            var foundation = target ? target.foundation : false;
            if (!this.cardGame.move(move)) {
                if (move.action == 'move')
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
            this.runAuto();
            this.updateSession();
            this.redraw();
            return true;
        };
        // Turn face down cards and put cards on the foundations, as the options say.
        SolitairePlayer.prototype.runAuto = function () {
            var o = Store_js_1.Store.data.options;
            var game = this.cardGame;
            var played = false;
            for (var guard = 0; guard < 500; guard++) {
                if (o.autoflip) {
                    var flips = MoveFinder_js_1.MoveFinder.flipMoves(game);
                    if (flips.length) {
                        flips[0].auto = true;
                        game.move(flips[0]);
                        continue;
                    }
                }
                var move = o.autoplay != 'off' ? MoveFinder_js_1.MoveFinder.autoMove(game, o.autoplay) : null;
                if (!move || !game.move(move))
                    break;
                played = true;
            }
            // when everything is open, finish the game if that wins it
            if (o.autoplay == 'safe' && !game.won && this.allOpen()) {
                var copy = MoveFinder_js_1.MoveFinder.copy(game);
                MoveFinder_js_1.MoveFinder.finishAuto(copy, 'all');
                if (copy.won) {
                    var extra = copy.moves.slice(game.moves.length);
                    for (var i = 0; i < extra.length; i++)
                        game.move(extra[i]);
                    played = true;
                }
            }
            if (played)
                Sound_js_1.Sound.foundation();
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
            this.stopDemo('');
            var moves = this.cardGame.moves.slice();
            var removed = [];
            while (moves.length && moves[moves.length - 1].auto)
                removed.unshift(moves.pop());
            if (!moves.length)
                return false;
            removed.unshift(moves.pop());
            this.redoStack.push(removed);
            this.cardGame = this.createGame(this.cardGame.type, this.cardGame.number, moves);
            this.markSeen();
            this.updateSession();
            Sound_js_1.Sound.move();
            this.redraw();
            return false;
        };
        SolitairePlayer.prototype.redoMove = function () {
            if (this.paused || this.celebrating || !this.redoStack.length)
                return false;
            this.stopDemo('');
            var group = this.redoStack.pop();
            this.cardGame = this.createGame(this.cardGame.type, this.cardGame.number, this.cardGame.moves.concat(group));
            this.markSeen();
            this.updateSession();
            Sound_js_1.Sound.move();
            this.redraw();
            return false;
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
                new AlertDialog_js_1.AlertDialog(this, 'No moves found.', function () { });
                return;
            }
            new ConfirmDialog_js_1.ConfirmDialog(this, 'No more moves. Undo the last move?', function (confirmed) {
                if (confirmed)
                    _this.undoMove();
            });
        };
        SolitairePlayer.prototype.highlight = function (move) {
            this.clearHighlight();
            var root = $('#' + this.id);
            var stacks = this.cardGame.getStacks();
            if (move.action == 'move') {
                var first = stacks[move.source].cards.length - move.amount;
                root.find('.stack[data-num="' + move.source + '"]').find('.card[data-num="' + first + '"]').first().addClass('hint');
                this.targetElement(move.target).addClass('hint-target');
            }
            else {
                this.targetElement(move.stack).addClass('hint-target');
            }
            var _this = this;
            this.hintTimer = setTimeout(function () { _this.clearHighlight(); }, 1600);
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
                if (_this.cardGame.won) {
                    _this.stopDemo('');
                    return;
                }
                var move = MoveFinder_js_1.MoveFinder.demoMove(_this.cardGame, _this.demoSeen, Store_js_1.Store.data.options.autoplay);
                if (!move) {
                    _this.stopDemo('The demo found no more moves.');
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
                new AlertDialog_js_1.AlertDialog(this, message, function () { });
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
            var parts = [
                'Score ' + MoveFinder_js_1.MoveFinder.score(this.cardGame),
                this.formatTime(s ? s.elapsed : 0),
                this.userMoves() + ' moves',
            ];
            var text = parts.join(' &middot; ');
            if (Store_js_1.Store.data.players.length > 1 || Store_js_1.Store.data.multi)
                text = Store_js_1.Store.player().name + ' &middot; ' + text;
            if (this.demoTimer)
                text = 'Demo &middot; ' + text;
            return text;
        };
        SolitairePlayer.prototype.keyDown = function (e) {
            if ($(e.target).is('input, textarea'))
                return true;
            if ($('#' + this.id + ' div.dialog').length)
                return true;
            var key = (e.key || '').toLowerCase();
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
                case 'd':
                case ' ':
                    var deck = this.deckIndex();
                    if (deck >= 0)
                        this.userMove(new SolitaireMove_js_2.SolitaireMove('click', deck));
                    return false;
                case 'f4':
                    this.showStatistics('game');
                    return false;
                case 'f7':
                    Store_js_1.Store.data.options.autoplay = Store_js_1.Store.data.options.autoplay == 'off' ? 'safe' : 'off';
                    Store_js_1.Store.save();
                    new AlertDialog_js_1.AlertDialog(this, 'Autoplay is ' + Store_js_1.Store.data.options.autoplay + '.', function () { });
                    return false;
                case 'm':
                    this.showMenu();
                    return false;
            }
            return true;
        };
        SolitairePlayer.prototype.togglePause = function () {
            var _this = this;
            if (this.celebrating)
                return;
            this.stopDemo('');
            this.paused = true;
            this.redraw();
            new PanelDialog_js_1.PanelDialog(this, 'Paused', PanelDialog_js_1.PanelDialog.button('Continue', 'close'), {}, function () {
                _this.paused = false;
                _this.redraw();
            });
        };
        // ---------- drawing ----------
        SolitairePlayer.prototype.drawButton = function (text, title, className) {
            var html = '';
            html += '<a title="' + title + '" href="#" style="text-decoration: none; padding: ' + (this.zoom * 5) + 'px ' + (this.zoom * 10) + 'px; color: #8b8"';
            html += 'class="button ' + className + '" ';
            html += 'onMouseOver="this.style.color=\'white\'; this.style.backgroundColor=\'#282\'" ';
            html += 'onMouseOut="this.style.color=\'inherit\'; this.style.backgroundColor=\'inherit\'">';
            html += text + '</a>';
            return html;
        };
        SolitairePlayer.prototype.drawGame = function () {
            var html = '';
            html += '<div style="-webkit-touch-callout: none;-webkit-user-select: none;-khtml-user-select: none;-moz-user-select: none;-ms-user-select: none;';
            html += 'user-select: none; background-color: #060; position: absolute;width: ' + this.width + 'px; height: ' + this.height + 'px;">';
            html += '<div style="margin: ' + (this.zoom * 12) + 'px ' + (this.offsetx + this.zoom * 8) + 'px; color: #8b8; font-weight:bold; ';
            html += 'font-family: Arial, Helvetica, sans-serif; font-size: ' + (this.zoom * 28) + 'px;">';
            if (Store_js_1.Store.data.options.counters) {
                html += '<div class="status" style="position:absolute; left:0; width:' + this.width + 'px; text-align:center; pointer-events:none; ';
                html += 'margin-top:' + (this.zoom * 5) + 'px; font-size: ' + (this.zoom * 20) + 'px;">' + this.statusText() + '</div>';
            }
            html += '<div style="float:left; position:relative;">';
            var title = GameCatalog_js_2.GameCatalog.info(this.cardGame.type).title;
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
        };
        SolitairePlayer.prototype.drawStack = function (stack, num) {
            var classes = ['stack'];
            var html = '';
            if (stack.cards.length == 0)
                classes.push('empty');
            if (stack.type == 'deck')
                classes.push('deck');
            if (this.dealing)
                classes.push('deal-in');
            var pos = this.getPosition(stack.x, stack.y);
            if (this.paused) {
                html += this.addGraphic(pos, 'stack', classes, num);
                html += '</div>';
                return html;
            }
            if (stack.type == 'ace') {
                html += this.addGraphic(pos, 'object-stack', classes, num, this.dealing ? num * 0.04 : 0);
            }
            else {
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
        SolitairePlayer.prototype.drawCard = function (x, y, card, drag, top, num, peekable) {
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
                html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num, 0, id);
            }
            else {
                c._seen = false;
                classes.push('closed');
                if (this.peek && peekable) {
                    classes.push('peek');
                    html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num, 0, id);
                }
                else {
                    html += this.addGraphic(this.getCardPosition(x, y), 'closed', classes, num, 0, id);
                }
            }
            return html;
        };
        SolitairePlayer.prototype.getPosition = function (x, y) {
            var round = function (val, precision) {
                var p = Math.pow(10, precision);
                return Math.round(p * val) / p;
            };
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
        SolitairePlayer.prototype.addGraphic = function (pos, name, classes, num, delay, id) {
            if (delay === void 0) { delay = 0; }
            if (id === void 0) { id = 0; }
            var html = '';
            html += '<div style="left:' + pos.x + 'px;top:' + pos.y + 'px;';
            if (delay)
                html += 'animation-delay:' + delay.toFixed(2) + 's;';
            html += 'position:absolute;" data-num="' + num + '" ';
            if (id)
                html += 'data-id="' + id + '" ';
            html += 'class="' + classes.join(' ') + '">';
            if (name == 'stack' || name == 'object-stack') {
                html += '<svg role="img" viewBox="0,0,150,200" preserveAspectRatio="none" ';
                html += 'width="' + pos.w + '" height="' + pos.h + '">';
                html += '<use xlink:href="' + this.spritesUrl + '#' + name + '"/></svg>';
            }
            else {
                var file = name == 'closed' ? 'back-red' : name;
                html += '<img src="' + this.cardsUrl + file + '.svg" alt="" draggable="false" ';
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
            var title = GameCatalog_js_2.GameCatalog.info(this.cardGame.type).title;
            new PromptDialog_js_1.PromptDialog(this, title + ', game', "" + this.cardGame.number, function (number) {
                if (number.length && !isNaN(parseInt(number))) {
                    _this.setGame(_this.createGame(_this.cardGame.type, Math.abs(parseInt(number))));
                }
            });
            return false;
        };
        SolitairePlayer.prototype.restartGame = function () {
            var _this = this;
            var restart = function () {
                var s = Store_js_1.Store.data.session;
                _this.setGame(_this.createGame(_this.cardGame.type, _this.cardGame.number), s ? s.daily : '');
            };
            if (!Store_js_1.Store.data.options.confirm) {
                restart();
                return false;
            }
            new ConfirmDialog_js_1.ConfirmDialog(this, 'Are you sure you want to restart?', function (confirmed) {
                if (confirmed)
                    restart();
            });
            return false;
        };
        SolitairePlayer.prototype.endGame = function () {
            var _this = this;
            if (!Store_js_1.Store.data.options.confirm) {
                document.location = _this.returnUrl;
                return false;
            }
            new ConfirmDialog_js_1.ConfirmDialog(this, 'Are you sure you want to quit?', function (confirmed) {
                if (!confirmed)
                    return;
                Store_js_1.Store.save();
                document.location = _this.returnUrl;
            });
            return false;
        };
        SolitairePlayer.prototype.showMenu = function () {
            var _this = this;
            var b = PanelDialog_js_1.PanelDialog.button;
            var fs = document.documentElement.requestFullscreen ? b('Full screen', 'fullscreen') : '';
            var html = '';
            html += '<div>' + b('Select game', 'games') + b('Solitaire of the day', 'daily') + b('Random game', 'random') + b('New game (N)', 'new') + b('Game number', 'number') + '</div>';
            html += '<div>' + b('Undo', 'undo') + b('Redo', 'redo') + b('Hint (H)', 'hint') + b('Demo', 'demo', '', 'The computer plays; this game will not count') + b('Pause (P)', 'pause') + '</div>';
            html += '<div>' + b('Set bookmark', 'bookmark') + b('Go to bookmark', 'goto') + b('Show hidden cards', 'peek') + b('Card counter', 'counter') + '</div>';
            html += '<div>' + b('Statistics', 'stats') + b('Players', 'players') + b('Options', 'options') + fs + '</div>';
            html += '<div class="dlg-small" style="margin-top:1em;">Keys: Ctrl+Z undo, Ctrl+Y redo, H hint, D deal, N new game, P pause, F4 statistics, F7 autoplay, M menu</div>';
            new PanelDialog_js_1.PanelDialog(this, 'Menu', html, {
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
        };
        SolitairePlayer.prototype.randomGame = function (favorites) {
            var list = favorites ? Store_js_1.Store.data.favorites.slice() : GameCatalog_js_2.GameCatalog.games.map(function (g) { return g.type; });
            if (!list.length) {
                new AlertDialog_js_1.AlertDialog(this, 'You have no favorites yet.', function () { });
                return;
            }
            this.newGame(list[Math.floor(Math.random() * list.length)]);
        };
        SolitairePlayer.prototype.showGames = function () {
            var _this = this;
            var render = function () {
                var html = '<table class="dlg-table" style="width:100%;">';
                html += '<tr><th></th><th>Game</th><th class="num">Won</th><th class="num">Played</th><th>Medal</th></tr>';
                for (var i = 0; i < GameCatalog_js_2.GameCatalog.games.length; i++) {
                    var g = GameCatalog_js_2.GameCatalog.games[i];
                    var s = Store_js_1.Store.stats(Store_js_1.Store.data.player, g.type);
                    var star = Store_js_1.Store.isFavorite(g.type) ? '&#9733;' : '&#9734;';
                    html += '<tr><td><a href="#" class="dlg-button" data-action="fav" data-value="' + g.type + '" title="Favorite">' + star + '</a></td>';
                    html += '<td><a href="#" class="dlg-button" data-action="play" data-value="' + g.type + '">' + g.title + '</a></td>';
                    html += '<td class="num">' + s.won + '</td><td class="num">' + s.played + '</td><td>' + _this.medal(g.type, s.won) + '</td></tr>';
                }
                html += '</table><div style="margin-top:0.5em;">' + PanelDialog_js_1.PanelDialog.button('Random game', 'random') + PanelDialog_js_1.PanelDialog.button('Random favorite', 'randomfav') + PanelDialog_js_1.PanelDialog.button('Close', 'close') + '</div>';
                return html;
            };
            var dialog = new PanelDialog_js_1.PanelDialog(this, 'Select a game', render(), {
                fav: function (el) {
                    Store_js_1.Store.toggleFavorite(el.attr('data-value'));
                    dialog.body.find('.panel-content').html(render());
                    return true;
                },
                play: function (el) { var t = el.attr('data-value'); setTimeout(function () { _this.newGame(t); }, 0); },
                random: function () { setTimeout(function () { _this.randomGame(false); }, 0); },
                randomfav: function () { setTimeout(function () { _this.randomGame(true); }, 0); },
            });
        };
        // the same game for everybody on a day
        SolitairePlayer.prototype.dailyGame = function (date) {
            var h = 2166136261;
            for (var i = 0; i < date.length; i++) {
                h ^= date.charCodeAt(i);
                h = (h * 16777619) >>> 0;
            }
            var games = GameCatalog_js_2.GameCatalog.games;
            return { type: games[h % games.length].type, number: Math.floor(h / games.length) % 1000000 };
        };
        SolitairePlayer.prototype.showDaily = function (monthOffset) {
            var _this = this;
            var offset = monthOffset;
            var render = function () {
                var now = new Date();
                var first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
                var days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
                var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                var html = '<div>' + PanelDialog_js_1.PanelDialog.button('&lsaquo;', 'prev') + ' ' + months[first.getMonth()] + ' ' + first.getFullYear() + ' ' + PanelDialog_js_1.PanelDialog.button('&rsaquo;', 'next') + '</div>';
                html += '<table class="cal dlg-small"><tr><th>Mo</th><th>Tu</th><th>We</th><th>Th</th><th>Fr</th><th>Sa</th><th>Su</th></tr><tr>';
                var lead = (first.getDay() + 6) % 7;
                for (var i = 0; i < lead; i++)
                    html += '<td></td>';
                var today = Store_js_1.Store.today();
                for (var d = 1; d <= days; d++) {
                    var date = Store_js_1.Store.dateString(new Date(first.getFullYear(), first.getMonth(), d));
                    var result = Store_js_1.Store.dailyResult(Store_js_1.Store.data.player, date);
                    var g = _this.dailyGame(date);
                    var cls = result + (date == today ? ' today' : '');
                    html += '<td><a href="#" class="' + cls + '" data-action="play" data-value="' + date + '" title="' + GameCatalog_js_2.GameCatalog.info(g.type).title + ' #' + g.number + '">' + d + '</a></td>';
                    if ((lead + d) % 7 == 0 && d < days)
                        html += '</tr><tr>';
                }
                html += '</tr></table>';
                var g2 = _this.dailyGame(today);
                html += '<div class="dlg-small">Today: ' + GameCatalog_js_2.GameCatalog.info(g2.type).title + ' #' + g2.number + '. Green: won, red: played and not won yet.</div>';
                html += '<div style="margin-top:0.5em;">' + PanelDialog_js_1.PanelDialog.button("Play today's game", 'play', today) + PanelDialog_js_1.PanelDialog.button('Close', 'close') + '</div>';
                return html;
            };
            var dialog = new PanelDialog_js_1.PanelDialog(this, 'Solitaire of the day', render(), {
                prev: function () { offset--; dialog.body.find('.panel-content').html(render()); return true; },
                next: function () { offset++; dialog.body.find('.panel-content').html(render()); return true; },
                play: function (el) {
                    var date = el.attr('data-value');
                    var g = _this.dailyGame(date);
                    setTimeout(function () { _this.setGame(_this.createGame(g.type, g.number), date); }, 0);
                },
            });
        };
        SolitairePlayer.prototype.setBookmark = function () {
            var s = Store_js_1.Store.data.session;
            Store_js_1.Store.data.bookmark = { key: s ? s.key : this.gameKey(this.cardGame), hash: this.cardGame.toHashString() };
            Store_js_1.Store.save();
            new AlertDialog_js_1.AlertDialog(this, 'Bookmark set.', function () { });
        };
        SolitairePlayer.prototype.gotoBookmark = function () {
            var b = Store_js_1.Store.data.bookmark;
            if (!b || b.key != this.gameKey(this.cardGame)) {
                new AlertDialog_js_1.AlertDialog(this, 'There is no bookmark in this game.', function () { });
                return;
            }
            this.stopDemo('');
            this.cardGame = this.createGameFromString(b.hash);
            this.redoStack = [];
            this.markSeen();
            this.updateSession();
            this.redraw();
        };
        SolitairePlayer.prototype.showHidden = function () {
            var _this = this;
            this.peek = true;
            this.redraw();
            setTimeout(function () {
                _this.peek = false;
                _this.redraw();
            }, 2500);
        };
        SolitairePlayer.prototype.showCardCounter = function () {
            var where = MoveFinder_js_1.MoveFinder.cardLocations(this.cardGame);
            var suits = ['clubs', 'diamonds', 'hearts', 'spades'];
            var symbols = { clubs: '&clubs;', diamonds: '<span style="color:#f66">&diams;</span>', hearts: '<span style="color:#f66">&hearts;</span>', spades: '&spades;' };
            var ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
            var html = '<table class="dlg-table dlg-small"><tr><th></th>';
            for (var r = 0; r < 13; r++)
                html += '<th>' + ranks[r] + '</th>';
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
            html += '<div style="margin-top:0.5em;">' + PanelDialog_js_1.PanelDialog.button('Close', 'close') + '</div>';
            new PanelDialog_js_1.PanelDialog(this, 'Card counter', html, {});
        };
        SolitairePlayer.prototype.medal = function (type, won) {
            var levels = GameCatalog_js_2.GameCatalog.medalLevels(type);
            var best = '';
            for (var i = 0; i < levels.length; i++) {
                if (won >= levels[i])
                    best = GameCatalog_js_2.GameCatalog.medals[i];
            }
            return best || '&ndash;';
        };
        SolitairePlayer.prototype.winGraph = function (history) {
            var list = history.slice(-200);
            if (list.length < 2)
                return '<div class="dlg-small">Play at least two games to see the graph.</div>';
            var w = 600, h = 160, won = 0, points = [];
            for (var i = 0; i < list.length; i++) {
                if (list.charAt(i) == 'W')
                    won++;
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
        };
        SolitairePlayer.prototype.percent = function (s) {
            return s.played ? Math.round(100 * s.won / s.played) + '%' : '-';
        };
        SolitairePlayer.prototype.showStatistics = function (tab) {
            var _this = this;
            var current = tab;
            var player = Store_js_1.Store.data.player;
            var type = this.cardGame.type;
            var render = function () {
                var tabs = [['game', 'This game'], ['all', 'All games'], ['players', 'Players'], ['hiscores', 'High scores'], ['medals', 'Achievements']];
                var html = '<div>';
                for (var i = 0; i < tabs.length; i++) {
                    html += '<a href="#" class="dlg-button' + (tabs[i][0] == current ? ' on' : '') + '" data-action="tab" data-value="' + tabs[i][0] + '">' + tabs[i][1] + '</a>';
                }
                html += '</div><div class="dlg-small" style="margin-top:0.5em;">';
                if (current == 'game') {
                    var s = Store_js_1.Store.stats(player, type);
                    html += '<b>' + GameCatalog_js_2.GameCatalog.info(type).title + '</b>, ' + Store_js_1.Store.playerName(player) + '<table class="dlg-table">';
                    var rows = [
                        ['Played', s.played], ['Won', s.won], ['Lost', s.lost], ['Won %', _this.percent(s)],
                        ['Current streak', s.streak > 0 ? s.streak + ' won' : (s.streak < 0 ? (-s.streak) + ' lost' : '-')],
                        ['Longest winning streak', s.bestStreak], ['Longest losing streak', s.worstStreak],
                        ['Best score', s.bestScore === null ? '-' : s.bestScore], ['Total score', s.totalScore],
                        ['Best time', _this.formatTime(s.bestTime)], ['Fewest moves', s.fewestMoves === null ? '-' : s.fewestMoves],
                        ['Medal', _this.medal(type, s.won)],
                    ];
                    for (var i = 0; i < rows.length; i++)
                        html += '<tr><td>' + rows[i][0] + '</td><td class="num">' + rows[i][1] + '</td></tr>';
                    html += '</table>' + _this.winGraph(s.history);
                }
                else if (current == 'all') {
                    html += '<table class="dlg-table"><tr><th>Game</th><th class="num">Played</th><th class="num">Won</th><th class="num">%</th><th class="num">Streak</th><th class="num">Best</th><th class="num">Time</th></tr>';
                    for (var i = 0; i < GameCatalog_js_2.GameCatalog.games.length; i++) {
                        var g = GameCatalog_js_2.GameCatalog.games[i];
                        var s = Store_js_1.Store.stats(player, g.type);
                        html += '<tr><td>' + g.title + '</td><td class="num">' + s.played + '</td><td class="num">' + s.won + '</td><td class="num">' + _this.percent(s) + '</td>';
                        html += '<td class="num">' + s.bestStreak + '</td><td class="num">' + (s.bestScore === null ? '-' : s.bestScore) + '</td><td class="num">' + _this.formatTime(s.bestTime) + '</td></tr>';
                    }
                    html += '</table>';
                }
                else if (current == 'players') {
                    html += '<table class="dlg-table"><tr><th>Player</th><th class="num">Played</th><th class="num">Won</th><th class="num">Overall score</th></tr>';
                    for (var i = 0; i < Store_js_1.Store.data.players.length; i++) {
                        var p = Store_js_1.Store.data.players[i];
                        var played = 0, won = 0;
                        var all = Store_js_1.Store.data.stats[p.id] || {};
                        for (var t in all) {
                            played += all[t].played;
                            won += all[t].won;
                        }
                        html += '<tr><td>' + _this.escape(p.name) + '</td><td class="num">' + played + '</td><td class="num">' + won + '</td><td class="num">' + Store_js_1.Store.overallScore(p.id) + '</td></tr>';
                    }
                    html += '</table><div>The overall score is the sum of the best scores of all games.</div>';
                }
                else if (current == 'hiscores') {
                    var list = Store_js_1.Store.data.hiscores;
                    if (!list.length)
                        html += 'No games won yet.';
                    else {
                        html += '<table class="dlg-table"><tr><th>#</th><th>Player</th><th>Game</th><th class="num">Score</th><th class="num">Time</th><th class="num">Moves</th><th>Date</th></tr>';
                        for (var i = 0; i < list.length; i++) {
                            var hs = list[i];
                            html += '<tr><td>' + (i + 1) + '</td><td>' + _this.escape(Store_js_1.Store.playerName(hs.player)) + '</td><td>' + GameCatalog_js_2.GameCatalog.info(hs.type).title + ' #' + hs.number + '</td>';
                            html += '<td class="num">' + hs.score + '</td><td class="num">' + _this.formatTime(hs.time) + '</td><td class="num">' + hs.moves + '</td><td>' + hs.date + '</td></tr>';
                        }
                        html += '</table>';
                    }
                }
                else {
                    html += '<table class="dlg-table"><tr><th>Game</th><th class="num">Won</th>';
                    for (var m = 0; m < GameCatalog_js_2.GameCatalog.medals.length; m++)
                        html += '<th class="num">' + GameCatalog_js_2.GameCatalog.medals[m] + '</th>';
                    html += '</tr>';
                    for (var i = 0; i < GameCatalog_js_2.GameCatalog.games.length; i++) {
                        var g = GameCatalog_js_2.GameCatalog.games[i];
                        var s = Store_js_1.Store.stats(player, g.type);
                        var levels = GameCatalog_js_2.GameCatalog.medalLevels(g.type);
                        html += '<tr><td>' + g.title + '</td><td class="num">' + s.won + '</td>';
                        for (var m = 0; m < levels.length; m++) {
                            html += '<td class="num" style="' + (s.won >= levels[m] ? 'color:#ff6;' : '') + '">' + levels[m] + '</td>';
                        }
                        html += '</tr>';
                    }
                    html += '</table><div>Wins needed for each medal; easier games need more wins.</div>';
                }
                html += '</div><div style="margin-top:0.5em;">' + PanelDialog_js_1.PanelDialog.button('Clear my statistics', 'clear') + PanelDialog_js_1.PanelDialog.button('Close', 'close') + '</div>';
                return html;
            };
            var dialog = new PanelDialog_js_1.PanelDialog(this, 'Statistics', render(), {
                tab: function (el) { current = el.attr('data-value'); dialog.body.find('.panel-content').html(render()); return true; },
                clear: function () {
                    setTimeout(function () {
                        new ConfirmDialog_js_1.ConfirmDialog(_this, 'Clear all statistics of ' + _this.escape(Store_js_1.Store.player().name) + '?', function (ok) {
                            if (ok)
                                Store_js_1.Store.clearStats(Store_js_1.Store.data.player);
                        });
                    }, 0);
                },
            });
        };
        SolitairePlayer.prototype.escape = function (s) {
            return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        };
        SolitairePlayer.prototype.showPlayers = function () {
            var _this = this;
            var render = function () {
                var html = '<table class="dlg-table">';
                for (var i = 0; i < Store_js_1.Store.data.players.length; i++) {
                    var p = Store_js_1.Store.data.players[i];
                    var on = p.id == Store_js_1.Store.data.player;
                    html += '<tr><td><a href="#" class="dlg-button' + (on ? ' on' : '') + '" data-action="select" data-value="' + p.id + '">' + _this.escape(p.name) + '</a></td>';
                    html += '<td>' + PanelDialog_js_1.PanelDialog.button('Rename', 'rename', p.id) + (Store_js_1.Store.data.players.length > 1 ? PanelDialog_js_1.PanelDialog.button('Delete', 'delete', p.id) : '') + '</td></tr>';
                }
                html += '</table><div style="margin-top:0.5em;">' + PanelDialog_js_1.PanelDialog.button('Add player', 'add');
                html += '<a href="#" class="dlg-button' + (Store_js_1.Store.data.multi ? ' on' : '') + '" data-action="multi" title="Players take turns, one game each">Multi-player mode: ' + (Store_js_1.Store.data.multi ? 'on' : 'off') + '</a>';
                html += PanelDialog_js_1.PanelDialog.button('Close', 'close') + '</div>';
                html += '<div class="dlg-small">Each player has their own statistics. In multi-player mode the next player takes over after every game.</div>';
                return html;
            };
            var dialog = new PanelDialog_js_1.PanelDialog(this, 'Players', render(), {
                select: function (el) {
                    var id = el.attr('data-value');
                    if (id == Store_js_1.Store.data.player)
                        return true;
                    setTimeout(function () { _this.switchPlayer(id); }, 0);
                },
                rename: function (el) {
                    var id = el.attr('data-value');
                    setTimeout(function () {
                        new PromptDialog_js_1.PromptDialog(_this, 'Name: ', Store_js_1.Store.playerName(id), function (name) {
                            name = (name || '').trim();
                            for (var i = 0; i < Store_js_1.Store.data.players.length; i++) {
                                if (Store_js_1.Store.data.players[i].id == id && name)
                                    Store_js_1.Store.data.players[i].name = name.slice(0, 30);
                            }
                            Store_js_1.Store.save();
                            setTimeout(function () { _this.showPlayers(); }, 0);
                        });
                    }, 0);
                },
                delete: function (el) {
                    var id = el.attr('data-value');
                    setTimeout(function () {
                        new ConfirmDialog_js_1.ConfirmDialog(_this, 'Delete ' + _this.escape(Store_js_1.Store.playerName(id)) + ' and their statistics?', function (ok) {
                            if (ok) {
                                var wasCurrent = id == Store_js_1.Store.data.player;
                                Store_js_1.Store.removePlayer(id);
                                if (wasCurrent)
                                    _this.switchPlayer(Store_js_1.Store.data.player);
                            }
                            setTimeout(function () { _this.showPlayers(); }, 0);
                        });
                    }, 0);
                },
                add: function () {
                    setTimeout(function () {
                        new PromptDialog_js_1.PromptDialog(_this, 'Name: ', 'Player ' + (Store_js_1.Store.data.players.length + 1), function (name) {
                            name = (name || '').trim();
                            if (name)
                                Store_js_1.Store.addPlayer(name.slice(0, 30));
                            setTimeout(function () { _this.showPlayers(); }, 0);
                        });
                    }, 0);
                },
                multi: function () {
                    Store_js_1.Store.data.multi = !Store_js_1.Store.data.multi;
                    Store_js_1.Store.save();
                    dialog.body.find('.panel-content').html(render());
                    _this.redraw();
                    return true;
                },
            });
        };
        // the unfinished game of the old player counts as lost, the new player starts a new deal
        SolitairePlayer.prototype.switchPlayer = function (id) {
            this.abandonSession();
            Store_js_1.Store.data.player = id;
            Store_js_1.Store.save();
            Store_js_1.Store.data.session = null;
            this.newGame();
        };
        SolitairePlayer.prototype.showOptions = function () {
            var _this = this;
            var render = function () {
                var o = Store_js_1.Store.data.options;
                var row = function (label, action, value, on) {
                    return '<tr><td>' + label + '</td><td><a href="#" class="dlg-button' + (on ? ' on' : '') + '" data-action="' + action + '">' + value + '</a></td></tr>';
                };
                var auto = { off: 'off', safe: 'when safe', all: 'always' };
                var html = '<table class="dlg-table">';
                html += row('Move cards to the foundations automatically', 'autoplay', auto[o.autoplay], o.autoplay != 'off');
                html += row('Turn face down cards automatically', 'autoflip', o.autoflip ? 'on' : 'off', o.autoflip);
                html += row('Sounds', 'sound', o.sound ? 'on' : 'off', o.sound);
                html += row('Card animations (flip, slide, tilt)', 'effects', o.effects ? 'on' : 'off', o.effects);
                html += row('Winning animation', 'animation', o.animation ? o.animation + ' seconds' : 'off', o.animation > 0);
                html += row('Show score, time and moves', 'counters', o.counters ? 'on' : 'off', o.counters);
                html += row('Ask before restart and quit', 'confirm', o.confirm ? 'on' : 'off', o.confirm);
                html += '</table><div style="margin-top:0.5em;">' + PanelDialog_js_1.PanelDialog.button('Close', 'close') + '</div>';
                return html;
            };
            var update = function () {
                Store_js_1.Store.save();
                Sound_js_1.Sound.enabled = Store_js_1.Store.data.options.sound;
                dialog.body.find('.panel-content').html(render());
                return true;
            };
            var o = Store_js_1.Store.data.options;
            var dialog = new PanelDialog_js_1.PanelDialog(this, 'Options', render(), {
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
        };
        // ---------- winning ----------
        SolitairePlayer.prototype.celebrate = function () {
            var _this = this;
            var s = Store_js_1.Store.data.session;
            var next = '';
            var counted = false;
            if (s && !s.finished) {
                s.finished = true;
                this.updateSession();
                if (!s.demo) {
                    Store_js_1.Store.record(s.player, this.cardGame.type, this.cardGame.number, true, s.score, s.elapsed, s.moves);
                    if (s.daily)
                        Store_js_1.Store.setDailyResult(s.player, s.daily, 'won');
                    counted = true;
                    if (Store_js_1.Store.data.multi)
                        next = Store_js_1.Store.nextPlayer().name;
                }
                Store_js_1.Store.save();
            }
            this.celebrating = true;
            Sound_js_1.Sound.win();
            var message = function () {
                var text = 'Congratulations, you\'ve won!';
                if (s) {
                    text += '<div class="dlg-small">Score ' + s.score + ', time ' + _this.formatTime(s.elapsed) + ', ' + s.moves + ' moves.';
                    if (counted) {
                        var st = Store_js_1.Store.stats(s.player, _this.cardGame.type);
                        text += ' Won ' + st.won + ' of ' + st.played + ' (' + _this.percent(st) + '), medal: ' + _this.medal(_this.cardGame.type, st.won) + '.';
                    }
                    else if (s.demo) {
                        text += ' The demo played, so this game does not count.';
                    }
                    if (next)
                        text += '<br>' + _this.escape(next) + ' is next.';
                    text += '</div>';
                }
                new AlertDialog_js_1.AlertDialog(_this, text, function () {
                    _this.celebrating = false;
                    Store_js_1.Store.data.session = null;
                    _this.newGame();
                });
            };
            var seconds = Store_js_1.Store.data.options.animation;
            if (!seconds) {
                message();
                return;
            }
            var cards = [];
            var stacks = this.cardGame.getStacks();
            var root = $('#' + this.id);
            for (var i = 0; i < stacks.length; i++) {
                if (!stacks[i].foundation)
                    continue;
                var el = root.find('.stack[data-num="' + i + '"]');
                if (!el.length)
                    continue;
                var off = el.offset();
                var rootOff = root.offset();
                for (var j = 0; j < stacks[i].cards.length; j++) {
                    var c = stacks[i].cards[j];
                    cards.push({ src: this.cardsUrl + c.suit + '-' + c.rank + '.svg', x: off.left - rootOff.left, y: off.top - rootOff.top, w: el.width(), h: el.height() });
                }
            }
            new WinAnimation_js_1.WinAnimation(document.getElementById(this.id), cards, seconds, message);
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
        SolitairePlayer.prototype.delayedResizeGame = function () {
            this.width = $(window).width();
            this.height = $(window).height();
            this.redraw();
        };
        // remember where every card is, so moved cards can slide from there
        SolitairePlayer.prototype.cardOffsets = function () {
            var result = {};
            $('#' + this.id + ' .card[data-id]').each(function () {
                var o = $(this).offset();
                if (o)
                    result[$(this).attr('data-id')] = { left: o.left, top: o.top };
            });
            return result;
        };
        // slide moved cards from their old place (FLIP: first, last, invert, play)
        SolitairePlayer.prototype.slideCards = function (before) {
            var moved = {};
            $('#' + this.id + ' .card[data-id]').each(function () {
                var el = $(this);
                var id = el.attr('data-id');
                var old = before[id];
                var now = el.offset();
                if (!old || !now)
                    return;
                var dx = old.left - now.left;
                var dy = old.top - now.top;
                if (Math.abs(dx) < 1 && Math.abs(dy) < 1)
                    return;
                var delta = Math.round(dx) + ',' + Math.round(dy);
                moved[id] = delta;
                // a card inside a card that moves the same way already moves with its parent
                var parent = el.parent().closest('.card[data-id]');
                if (parent.length && moved[parent.attr('data-id')] == delta)
                    return;
                var node = this;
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
        };
        SolitairePlayer.prototype.redraw = function () {
            var _this = this;
            this.clearHighlight();
            this.updating = true;
            history.replaceState(null, '', '#' + this.cardGame.toHashString());
            window.setTimeout(function () {
                _this.updating = false;
            }, 0);
            var effects = Store_js_1.Store.data.options.effects;
            var before = effects ? this.cardOffsets() : {};
            var dealing = this.dealing;
            this.zoom = 1;
            this.offsetx = 0;
            this.measured = { x: 0, y: 0, w: 0, h: 0 };
            this.drawGame();
            this.zoom = Math.min(this.width / (this.measured.w - this.offsetx), this.height / this.measured.h);
            this.offsetx = Math.max(0, (this.width - this.measured.w * this.zoom) / 2);
            var idElement = document.querySelector("#" + this.id);
            $(idElement).toggleClass('fx', effects);
            // keep an open dialog (a redraw after a resize must not close it)
            var dialog = $(idElement).find('div.dialog').detach();
            idElement.innerHTML = this.drawGame();
            if (dialog.length)
                $(idElement).find('div:first').prepend(dialog);
            this.dealing = false;
            if (effects && !dealing)
                this.slideCards(before);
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
        };
        SolitairePlayer.cardIds = 0;
        return SolitairePlayer;
    }());
    exports.SolitairePlayer = SolitairePlayer;
});
define("Dialog", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Dialog = void 0;
    var Dialog = /** @class */ (function () {
        function Dialog(parent, body, then) {
            var zoom = parent.zoom;
            this.element = $(document.createElement('div'));
            if ($('#' + parent.id + ' div.dialog').length)
                return;
            var style = 'position:absolute; width:100%; height:100%; background-color: rgba(0,0,0,0.7); z-index:100; ';
            style += 'color: #8b8; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: ' + (zoom * 28) + 'px;';
            body.attr("style", 'margin: auto; padding: ' + (zoom * 24) + 'px ' + (zoom * 40) + 'px; width:' + (zoom * 800) + 'px; background: #060; color: #8b8;');
            var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
            body.on(click, function () { return false; });
            this.element.attr("class", "dialog").attr("style", style).append(body);
            this.element.on(click, this.close.bind(this, then, false));
            $('#' + parent.id + ' div:first').prepend(this.element);
            var input = this.element.find("input:first");
            if (input.length)
                input.focus();
        }
        Dialog.prototype.close = function (then, argument) {
            this.element.remove();
            then(argument);
            window.dispatchEvent(new Event('resize'));
        };
        return Dialog;
    }());
    exports.Dialog = Dialog;
});
define("index", ["require", "exports", "SolitairePlayer"], function (require, exports, SolitairePlayer_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var game = $('#game').data("game");
    var returnUrl = $('#game').data("return-url");
    var spritesUrl = $('#game').data("sprites-url");
    var cardsUrl = $('#game').data("cards-url") || '';
    new SolitairePlayer_js_1.SolitairePlayer('game', game, returnUrl, spritesUrl, cardsUrl);
    $(document).on('touchmove', function (evt) {
        evt.preventDefault();
    });
});
//# sourceMappingURL=solitaire.js.map