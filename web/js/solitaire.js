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
define("SolitaireMove", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitaireMove = void 0;
    var SolitaireMove = /** @class */ (function () {
        function SolitaireMove(action, stack, source, amount, target) {
            if (stack === void 0) { stack = 0; }
            if (source === void 0) { source = 0; }
            if (amount === void 0) { amount = 0; }
            if (target === void 0) { target = 0; }
            this.action = action;
            this.stack = stack;
            this.source = source;
            this.amount = amount;
            this.target = target;
        }
        SolitaireMove.fromString = function (str) {
            var s = '0123456789abcdefghijklmnopqrstuvwxyz';
            var action = 'move';
            var stack = 0;
            var source = 0;
            var amount = 0;
            var target = 0;
            switch (str.charAt(0)) {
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
            return new SolitaireMove(action, stack, source, amount, target);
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
            this.decks = 1;
            this.suites = 4;
            this.moves = [];
            this.won = false;
            this.onStartup();
            this.onTurn();
            for (var i = 0; i < moves.length; i++) {
                this.move(moves[i]);
            }
        }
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
            for (var i = 0; i < 52; i++) {
                var color = (i % this.suites == 1 || i % this.suites == 2) ? 'red' : 'black';
                var suit = ['clubs', 'diamonds', 'hearts', 'spades'][i % this.suites];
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
                str += data.action.charAt(0);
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
            var _this = _super !== null && _super.apply(this, arguments) || this;
            _this.getStackLayout = function () {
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
            return _this;
        }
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
        function SpiderFourSuits(type, number, moves) {
            var _this = _super.call(this, type, number, moves) || this;
            _this.decks = 2;
            _this.suites = 4;
            return _this;
        }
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
        function SpiderTwoSuits(type, number, moves) {
            var _this = _super.call(this, type, number, moves) || this;
            _this.decks = 2;
            _this.suites = 1;
            return _this;
        }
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
        function SpiderOneSuit(type, number, moves) {
            var _this = _super.call(this, type, number, moves) || this;
            _this.decks = 2;
            _this.suites = 2;
            return _this;
        }
        return SpiderOneSuit;
    }(SpiderFourSuits_js_2.SpiderFourSuits));
    exports.SpiderOneSuit = SpiderOneSuit;
});
define("SolitairePlayer", ["require", "exports", "Rectangle", "Dialogs/AlertDialog", "Dialogs/PromptDialog", "Dialogs/ConfirmDialog", "SolitaireMove", "Games/Klondike", "Games/FreeCell", "Games/BakersDozen", "Games/Yukon", "Games/Carpet", "Games/PasSeul", "Games/Golf", "Games/EightOff", "Games/Fortress", "Games/SpiderFourSuits", "Games/SpiderTwoSuits", "Games/SpiderOneSuit"], function (require, exports, Rectangle_js_1, AlertDialog_js_1, PromptDialog_js_1, ConfirmDialog_js_1, SolitaireMove_js_1, Klondike_js_1, FreeCell_js_1, BakersDozen_js_1, Yukon_js_1, Carpet_js_1, PasSeul_js_1, Golf_js_1, EightOff_js_1, Fortress_js_1, SpiderFourSuits_js_3, SpiderTwoSuits_js_1, SpiderOneSuit_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitairePlayer = void 0;
    var SolitairePlayer = /** @class */ (function () {
        function SolitairePlayer(id, game, returnUrl) {
            this.zoom = 2;
            this.offsetx = 0;
            this.measured = new Rectangle_js_1.Rectangle(0, 0, 0, 0);
            this.updating = false;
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
        SolitairePlayer.prototype.createGame = function (type, number, moves) {
            if (number === void 0) { number = false; }
            if (moves === void 0) { moves = []; }
            if (number === false) {
                number = Math.floor(Math.random() * 1000000);
            }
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
                    moves[i] = SolitaireMove_js_1.SolitaireMove.fromString(moveParts[i]);
                }
            }
            return this.createGame(type, number, moves);
        };
        SolitairePlayer.prototype.hashChange = function (game, hash) {
            if (this.updating)
                return;
            var hash = window.location.hash.substring(1);
            this.cardGame = this.createGameFromString(hash || game);
            this.redraw();
        };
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
        };
        SolitairePlayer.prototype.drawStack = function (stack, num) {
            var classes = ['stack'];
            var html = '';
            if (stack.cards.length == 0)
                classes.push('empty');
            if (stack.type == 'deck')
                classes.push('deck');
            if (stack.type == 'ace') {
                html += this.addGraphic(this.getPosition(stack.x, stack.y), 'object-stack', classes, num);
            }
            else {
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
        SolitairePlayer.prototype.drawCard = function (x, y, card, drag, top, num) {
            var classes = ['card'];
            var html = '';
            if (top)
                classes.push('top');
            if (card.open) {
                if (drag)
                    classes.push('drag');
                classes.push('open');
                html += this.addGraphic(this.getCardPosition(x, y), card.suit + '-' + card.rank, classes, num);
            }
            else {
                classes.push('closed');
                html += this.addGraphic(this.getCardPosition(x, y), 'closed', classes, num);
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
            var h = 200 * this.zoom; // card height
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
            var h = 200 * this.zoom; // card height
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
        SolitairePlayer.prototype.addGraphic = function (pos, name, classes, num) {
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
                if (this.cardGame.move(new SolitaireMove_js_1.SolitaireMove('move', 0, source, amount, bestTarget))) {
                    this.redraw();
                }
            }
        };
        SolitairePlayer.prototype.clickCard = function (e) {
            var stack = parseInt($(e.currentTarget).parents('.stack').addBack('.stack').attr('data-num'));
            if (this.cardGame.move(new SolitaireMove_js_1.SolitaireMove('click', stack))) {
                this.redraw();
            }
            return false;
        };
        SolitairePlayer.prototype.doubleClickCard = function (e) {
            var target = e.currentTarget;
            if (parseInt($(target).attr('data-click') || '') == 1) {
                var stack = parseInt($(target).parents('.stack').addBack('.stack').attr('data-num'));
                if (this.cardGame.move(new SolitaireMove_js_1.SolitaireMove('doubleClick', stack))) {
                    this.redraw();
                }
                ;
                $(target).attr('data-click', 0);
            }
            else {
                $(target).attr('data-click', 1);
                setTimeout(function () { $(target).attr('data-click', 0); }, 250);
            }
            return false;
        };
        SolitairePlayer.prototype.chooseGameNumber = function () {
            var _this = this;
            var title = this.cardGame.getTitle();
            new PromptDialog_js_1.PromptDialog(this, title + ', game', "" + this.cardGame.number, function (number) {
                if (number.length) {
                    _this.cardGame = _this.createGame(_this.cardGame.type, parseInt(number));
                    _this.redraw();
                }
            });
            return false;
        };
        SolitairePlayer.prototype.restartGame = function () {
            var _this = this;
            new ConfirmDialog_js_1.ConfirmDialog(this, 'Are you sure you want to restart?', function (confirmed) {
                if (!confirmed)
                    return;
                _this.cardGame = _this.createGame(_this.cardGame.type, _this.cardGame.number);
                _this.redraw();
            });
            return false;
        };
        SolitairePlayer.prototype.endGame = function () {
            var _this = this;
            new ConfirmDialog_js_1.ConfirmDialog(this, 'Are you sure you want to quit?', function (confirmed) {
                if (!confirmed)
                    return;
                document.location = _this.returnUrl;
            });
            return false;
        };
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
        SolitairePlayer.prototype.hasFullScreen = function () {
            if (this.isFullScreen())
                return true;
            if ($(window).height() >= 500)
                return false;
            if (!window.document.fullscreenElement)
                return false;
            var doc = window.document;
            var docEl = doc.documentElement;
            return docEl.requestFullscreen;
        };
        SolitairePlayer.prototype.toggleFullScreen = function () {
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
        };
        SolitairePlayer.prototype.delayedResizeGame = function () {
            this.width = $(window).width();
            this.height = $(window).height();
            this.redraw();
        };
        SolitairePlayer.prototype.undoMove = function () {
            if (this.cardGame.moves.length > 0) {
                this.cardGame = this.createGame(this.cardGame.type, this.cardGame.number, this.cardGame.moves.slice(0, -1));
                this.redraw();
            }
            return false;
        };
        SolitairePlayer.prototype.redraw = function () {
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
            var idElement = document.querySelector("#" + this.id);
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
                    new AlertDialog_js_1.AlertDialog(_this, 'Congratulations, you\'ve won!', function () {
                        _this.cardGame = _this.createGame(_this.cardGame.type);
                        _this.redraw();
                    });
                }.bind(this), 0);
            }
        };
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
    $(function () {
        var game = $('#game').data("game");
        var returnUrl = $('#game').data("return-url");
        var sprites = $('#game').data("sprites");
        var svg = document.getElementById(sprites);
        svg.addEventListener("load", function () {
            var svgDoc = svg.contentDocument;
            $('#' + sprites).replaceWith(svgDoc.getElementsByTagNameNS('http://www.w3.org/2000/svg', 'svg')[0].outerHTML);
            new SolitairePlayer_js_1.SolitairePlayer('game', game, returnUrl);
        }, false);
    });
    $(document).on('touchmove', function (evt) {
        evt.preventDefault();
    });
});
//# sourceMappingURL=solitaire.js.map