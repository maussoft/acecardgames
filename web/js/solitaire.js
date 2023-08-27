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
define("SolitaireMove", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitaireMove = void 0;
    var SolitaireMove = /** @class */ (function () {
        function SolitaireMove(str) {
            this.action = 'move';
            this.stack = 0;
            this.source = 0;
            this.amount = 0;
            this.target = 0;
            var s = '0123456789abcdefghijklmnopqrstuvwxyz';
            switch (str.charAt(0)) {
                case 'c':
                    this.action = 'click';
                    this.stack = s.indexOf(str.charAt(1));
                    break;
                case 'd':
                    this.action = 'doubleClick';
                    this.stack = s.indexOf(str.charAt(1));
                    break;
                case 'm':
                    this.action = 'move';
                    this.source = s.indexOf(str.charAt(2));
                    this.amount = s.indexOf(str.charAt(1));
                    this.target = s.indexOf(str.charAt(3));
            }
            ;
        }
        return SolitaireMove;
    }());
    exports.SolitaireMove = SolitaireMove;
});
define("PlayingCard", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.PlayingCard = void 0;
    var PlayingCard = /** @class */ (function () {
        function PlayingCard(data) {
            this.color = data.color;
            this.suit = data.suit;
            this.rank = data.rank;
            this.open = data.open;
        }
        PlayingCard.prototype.onClick = function () {
            if (!this.open) {
                this.open = true;
                return true;
            }
            return false;
        };
        PlayingCard.prototype.serialize = function (display) {
            if (display) {
                if (!this.open) {
                    return {};
                }
                else {
                    return {
                        color: this.color,
                        suit: this.suit,
                        rank: this.rank,
                    };
                }
            }
            return {
                color: this.color,
                suit: this.suit,
                rank: this.rank,
                open: this.open
            };
        };
        return PlayingCard;
    }());
    exports.PlayingCard = PlayingCard;
});
define("Stack", ["require", "exports", "PlayingCard"], function (require, exports, PlayingCard_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Stack = void 0;
    var Stack = /** @class */ (function () {
        function Stack(data) {
            this.x = data.x;
            this.y = data.y;
            this.type = data.type;
            this.openx = 0;
            this.openy = -1;
            this.closedx = 0;
            this.closedy = -1;
            this.maxdrag = 52;
            this.maxaccept = 52;
            this.foundation = false;
            if (!data.hasOwnProperty('cards')) {
                data.cards = [];
            }
            this.cards = [];
            for (var i = 0; i < data.cards.length; i++) {
                this.cards[i] = new PlayingCard_js_1.PlayingCard(data.cards[i]);
            }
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
            if (!amount)
                amount = 1;
            if (this.cards.length < amount)
                amount = this.cards.length;
            return this.cards.splice(this.cards.length - amount, amount);
        };
        Stack.prototype.top = function (amount) {
            if (!amount)
                amount = 1;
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
        Stack.prototype.serialize = function (display) {
            var cards = [];
            for (var i = 0; i < this.cards.length; i++) {
                cards[i] = this.cards[i].serialize(display);
            }
            return {
                x: this.x,
                y: this.y,
                type: this.type,
                cards: cards,
                openx: this.openx,
                openy: this.openy,
                closedx: this.closedx,
                closedy: this.closedy,
                maxdrag: this.maxdrag
            };
        };
        return Stack;
    }());
    exports.Stack = Stack;
});
define("Stacks/DeckStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.DeckStack = void 0;
    var DeckStack = /** @class */ (function (_super) {
        __extends(DeckStack, _super);
        function DeckStack(data) {
            var _this = _super.call(this, data) || this;
            _this.maxdrag = 1;
            return _this;
        }
        return DeckStack;
    }(Stack_js_1.Stack));
    exports.DeckStack = DeckStack;
});
define("Stacks/WasteStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.WasteStack = void 0;
    var WasteStack = /** @class */ (function (_super) {
        __extends(WasteStack, _super);
        function WasteStack(data) {
            var _this = _super.call(this, data) || this;
            _this.maxdrag = 1;
            return _this;
        }
        return WasteStack;
    }(Stack_js_2.Stack));
    exports.WasteStack = WasteStack;
});
define("Stacks/AceStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_3) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.AceStack = void 0;
    var AceStack = /** @class */ (function (_super) {
        __extends(AceStack, _super);
        function AceStack(data) {
            var _this = _super.call(this, data) || this;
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
    }(Stack_js_3.Stack));
    exports.AceStack = AceStack;
});
define("Stacks/KingStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_4) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.KingStack = void 0;
    var KingStack = /** @class */ (function (_super) {
        __extends(KingStack, _super);
        function KingStack(data) {
            var _this = _super.call(this, data) || this;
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
    }(Stack_js_4.Stack));
    exports.KingStack = KingStack;
});
define("Stacks/FreeStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_5) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.FreeStack = void 0;
    var FreeStack = /** @class */ (function (_super) {
        __extends(FreeStack, _super);
        function FreeStack(data) {
            return _super.call(this, data) || this;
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
    }(Stack_js_5.Stack));
    exports.FreeStack = FreeStack;
});
define("Stacks/FreeKingStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_6) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.FreeKingStack = void 0;
    var FreeKingStack = /** @class */ (function (_super) {
        __extends(FreeKingStack, _super);
        function FreeKingStack(data) {
            var _this = _super.call(this, data) || this;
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
    }(Stack_js_6.Stack));
    exports.FreeKingStack = FreeKingStack;
});
define("Stacks/BakersDozenStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_7) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.BakersDozenStack = void 0;
    var BakersDozenStack = /** @class */ (function (_super) {
        __extends(BakersDozenStack, _super);
        function BakersDozenStack(data) {
            var _this = _super.call(this, data) || this;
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
define("Stacks/YukonKingStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_8) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.YukonKingStack = void 0;
    var YukonKingStack = /** @class */ (function (_super) {
        __extends(YukonKingStack, _super);
        function YukonKingStack(data) {
            var _this = _super.call(this, data) || this;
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
define("Stacks/GolfWasteStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_9) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.GolfWasteStack = void 0;
    var GolfWasteStack = /** @class */ (function (_super) {
        __extends(GolfWasteStack, _super);
        function GolfWasteStack(data) {
            var _this = _super.call(this, data) || this;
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
    }(Stack_js_9.Stack));
    exports.GolfWasteStack = GolfWasteStack;
});
define("Stacks/GolfStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_10) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.GolfStack = void 0;
    var GolfStack = /** @class */ (function (_super) {
        __extends(GolfStack, _super);
        function GolfStack(data) {
            var _this = _super.call(this, data) || this;
            _this.openy = 33;
            _this.maxdrag = 1;
            return _this;
        }
        return GolfStack;
    }(Stack_js_10.Stack));
    exports.GolfStack = GolfStack;
});
define("Stacks/EightOffStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_11) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.EightOffStack = void 0;
    var EightOffStack = /** @class */ (function (_super) {
        __extends(EightOffStack, _super);
        function EightOffStack(data) {
            var _this = _super.call(this, data) || this;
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
define("Stacks/FortressStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_12) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.FortressStack = void 0;
    var FortressStack = /** @class */ (function (_super) {
        __extends(FortressStack, _super);
        function FortressStack(data) {
            var _this = _super.call(this, data) || this;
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
define("Stacks/SpiderAceStack", ["require", "exports", "Stack"], function (require, exports, Stack_js_13) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SpiderAceStack = void 0;
    var SpiderAceStack = /** @class */ (function (_super) {
        __extends(SpiderAceStack, _super);
        function SpiderAceStack(data) {
            var _this = _super.call(this, data) || this;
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
        function SpiderStack(data) {
            var _this = _super.call(this, data) || this;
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
define("SolitaireGame", ["require", "exports", "PlayingCard", "Stacks/DeckStack", "Stacks/WasteStack", "Stacks/AceStack", "Stacks/KingStack", "Stacks/FreeStack", "Stacks/FreeKingStack", "Stacks/BakersDozenStack", "Stacks/YukonKingStack", "Stacks/GolfWasteStack", "Stacks/GolfStack", "Stacks/EightOffStack", "Stacks/FortressStack", "Stacks/SpiderAceStack", "Stacks/SpiderStack"], function (require, exports, PlayingCard_js_2, DeckStack_js_1, WasteStack_js_1, AceStack_js_1, KingStack_js_1, FreeStack_js_1, FreeKingStack_js_1, BakersDozenStack_js_1, YukonKingStack_js_1, GolfWasteStack_js_1, GolfStack_js_1, EightOffStack_js_1, FortressStack_js_1, SpiderAceStack_js_1, SpiderStack_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitaireGame = void 0;
    var SolitaireGame = /** @class */ (function () {
        function SolitaireGame(data) {
            this.stacks = [];
            this.suites = 4;
            this.decks = 1;
            this.type = data.type;
            this.number = data.number;
            var humanize = function (s) {
                var w = s.split('-');
                for (var i = 0; i < w.length; i++) {
                    w[i] = w[i].charAt(0).toUpperCase() + w[i].slice(1);
                }
                return w.join(' ');
            };
            this.title = humanize(this.type);
            var startup = false;
            if (!data.hasOwnProperty('stacks')) {
                data.stacks = this.getStacksData();
                startup = true;
            }
            var stackTypes = {
                'deck': DeckStack_js_1.DeckStack,
                'waste': WasteStack_js_1.WasteStack,
                'ace': AceStack_js_1.AceStack,
                'king': KingStack_js_1.KingStack,
                'free': FreeStack_js_1.FreeStack,
                'free-king': FreeKingStack_js_1.FreeKingStack,
                'bakers-dozen': BakersDozenStack_js_1.BakersDozenStack,
                'yukon-king': YukonKingStack_js_1.YukonKingStack,
                'golf-waste': GolfWasteStack_js_1.GolfWasteStack,
                'golf': GolfStack_js_1.GolfStack,
                'eight-off': EightOffStack_js_1.EightOffStack,
                'fortress': FortressStack_js_1.FortressStack,
                'spider-ace': SpiderAceStack_js_1.SpiderAceStack,
                'spider': SpiderStack_js_1.SpiderStack
            };
            this.stacks = [];
            this.indices = {};
            for (var i = 0; i < data.stacks.length; i++) {
                var stack = data.stacks[i];
                if (stackTypes[stack.type]) {
                    this.stacks[i] = new stackTypes[stack.type](stack);
                    if (!this.indices[stack.type]) {
                        this.indices[stack.type] = [];
                    }
                    this.indices[stack.type].push(i);
                }
            }
            if (startup)
                this.onStartup();
        }
        SolitaireGame.prototype.getStacksData = function () {
            // implement later
            return {};
        };
        ;
        SolitaireGame.prototype.onStartup = function () {
            // implement later
        };
        ;
        SolitaireGame.prototype.onTurn = function () {
            // implement later
        };
        ;
        SolitaireGame.prototype.onClick = function (stack) {
            return this.stacks[stack].onClick();
        };
        ;
        SolitaireGame.prototype.onDoubleClick = function (stack) {
            // implement later
            return false;
        };
        ;
        SolitaireGame.prototype.onMove = function (source, amount, target) {
            if (this.stacks[target].accept(this.stacks[source].top(amount))) {
                this.stacks[target].push(this.stacks[source].pop(amount));
                return true;
            }
            return false;
        };
        ;
        SolitaireGame.prototype.isWon = function () {
            var count = 0;
            for (var i = 0; i < this.stacks.length; i++) {
                if (this.stacks[i].foundation) {
                    count += this.stacks[i].cards.length;
                }
            }
            return count == this.decks * 52;
        };
        ;
        SolitaireGame.prototype.createCards = function (stack) {
            var cards = [];
            for (var i = 0; i < 52; i++) {
                var card = {
                    color: (i % this.suites == 1 || i % this.suites == 2) ? 'red' : 'black',
                    suit: ['clubs', 'diamonds', 'hearts', 'spades'][i % this.suites],
                    rank: Math.floor(i / 4) + 1,
                    open: false
                };
                cards[i] = new PlayingCard_js_2.PlayingCard(card);
            }
            this.stacks[stack].push(cards);
        };
        ;
        SolitaireGame.prototype.serialize = function (display) {
            var stacks = [];
            for (var i = 0; i < this.stacks.length; i++) {
                stacks[i] = this.stacks[i].serialize(display);
            }
            return {
                type: this.type,
                number: this.number,
                title: this.title,
                won: this.isWon(),
                stacks: stacks
            };
        };
        ;
        return SolitaireGame;
    }());
    exports.SolitaireGame = SolitaireGame;
});
define("Games/Klondike", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Klondike = void 0;
    var Klondike = /** @class */ (function (_super) {
        __extends(Klondike, _super);
        function Klondike(data) {
            return _super.call(this, data) || this;
        }
        Klondike.prototype.getStacksData = function () {
            return [
                { x: 0, y: 0, type: 'deck' },
                { x: 1, y: 0, type: 'waste' },
                { x: 3, y: 0, type: 'ace' },
                { x: 4, y: 0, type: 'ace' },
                { x: 5, y: 0, type: 'ace' },
                { x: 6, y: 0, type: 'ace' },
                { x: 0, y: 1, type: 'king' },
                { x: 1, y: 1, type: 'king' },
                { x: 2, y: 1, type: 'king' },
                { x: 3, y: 1, type: 'king' },
                { x: 4, y: 1, type: 'king' },
                { x: 5, y: 1, type: 'king' },
                { x: 6, y: 1, type: 'king' }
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
define("Games/FreeCell", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.FreeCell = void 0;
    var FreeCell = /** @class */ (function (_super) {
        __extends(FreeCell, _super);
        function FreeCell(data) {
            return _super.call(this, data) || this;
        }
        FreeCell.prototype.getStacksData = function () {
            return [
                { x: 0, y: 0, type: 'free' },
                { x: 1, y: 0, type: 'free' },
                { x: 2, y: 0, type: 'free' },
                { x: 3, y: 0, type: 'free' },
                { x: 4, y: 0, type: 'ace' },
                { x: 5, y: 0, type: 'ace' },
                { x: 6, y: 0, type: 'ace' },
                { x: 7, y: 0, type: 'ace' },
                { x: 0, y: 1, type: 'free-king' },
                { x: 1, y: 1, type: 'free-king' },
                { x: 2, y: 1, type: 'free-king' },
                { x: 3, y: 1, type: 'free-king' },
                { x: 4, y: 1, type: 'free-king' },
                { x: 5, y: 1, type: 'free-king' },
                { x: 6, y: 1, type: 'free-king' },
                { x: 7, y: 1, type: 'free-king' }
            ];
        };
        ;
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
        ;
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
        ;
        return FreeCell;
    }(SolitaireGame_js_2.SolitaireGame));
    exports.FreeCell = FreeCell;
});
define("Games/BakersDozen", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_3) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.BakersDozen = void 0;
    var BakersDozen = /** @class */ (function (_super) {
        __extends(BakersDozen, _super);
        function BakersDozen(data) {
            return _super.call(this, data) || this;
        }
        BakersDozen.prototype.getStacksData = function () {
            return [
                { x: 0, y: 0, type: 'bakers-dozen' },
                { x: 1, y: 0, type: 'bakers-dozen' },
                { x: 2, y: 0, type: 'bakers-dozen' },
                { x: 3, y: 0, type: 'bakers-dozen' },
                { x: 4, y: 0, type: 'bakers-dozen' },
                { x: 5, y: 0, type: 'bakers-dozen' },
                { x: 6, y: 0, type: 'bakers-dozen' },
                { x: 7, y: 0, type: 'ace' },
                { x: 7, y: 1, type: 'ace' },
                { x: 0, y: 2, type: 'bakers-dozen' },
                { x: 1, y: 2, type: 'bakers-dozen' },
                { x: 2, y: 2, type: 'bakers-dozen' },
                { x: 3, y: 2, type: 'bakers-dozen' },
                { x: 4, y: 2, type: 'bakers-dozen' },
                { x: 5, y: 2, type: 'bakers-dozen' },
                { x: 7, y: 2, type: 'ace' },
                { x: 7, y: 3, type: 'ace' }
            ];
        };
        ;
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
define("Games/Yukon", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_4) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Yukon = void 0;
    var Yukon = /** @class */ (function (_super) {
        __extends(Yukon, _super);
        function Yukon(data) {
            return _super.call(this, data) || this;
        }
        Yukon.prototype.getStacksData = function () {
            return [
                { x: 1.5, y: 0, type: 'ace' },
                { x: 2.5, y: 0, type: 'ace' },
                { x: 3.5, y: 0, type: 'ace' },
                { x: 4.5, y: 0, type: 'ace' },
                { x: 0, y: 1, type: 'yukon-king' },
                { x: 1, y: 1, type: 'yukon-king' },
                { x: 2, y: 1, type: 'yukon-king' },
                { x: 3, y: 1, type: 'yukon-king' },
                { x: 4, y: 1, type: 'yukon-king' },
                { x: 5, y: 1, type: 'yukon-king' },
                { x: 6, y: 1, type: 'yukon-king' }
            ];
        };
        ;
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
        ;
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
        ;
        return Yukon;
    }(SolitaireGame_js_4.SolitaireGame));
    exports.Yukon = Yukon;
});
define("Games/Carpet", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_5) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Carpet = void 0;
    var Carpet = /** @class */ (function (_super) {
        __extends(Carpet, _super);
        function Carpet(data) {
            return _super.call(this, data) || this;
        }
        Carpet.prototype.getStacksData = function () {
            return [
                { x: 0, y: 1, type: 'deck' },
                { x: 0, y: 2, type: 'waste' },
                { x: 1.5, y: 0, type: 'free' },
                { x: 2.5, y: 0, type: 'free' },
                { x: 3.5, y: 0, type: 'free' },
                { x: 4.5, y: 0, type: 'free' },
                { x: 5.5, y: 0, type: 'free' },
                { x: 1.5, y: 1, type: 'free' },
                { x: 2.5, y: 1, type: 'free' },
                { x: 3.5, y: 1, type: 'free' },
                { x: 4.5, y: 1, type: 'free' },
                { x: 5.5, y: 1, type: 'free' },
                { x: 1.5, y: 2, type: 'free' },
                { x: 2.5, y: 2, type: 'free' },
                { x: 3.5, y: 2, type: 'free' },
                { x: 4.5, y: 2, type: 'free' },
                { x: 5.5, y: 2, type: 'free' },
                { x: 1.5, y: 3, type: 'free' },
                { x: 2.5, y: 3, type: 'free' },
                { x: 3.5, y: 3, type: 'free' },
                { x: 4.5, y: 3, type: 'free' },
                { x: 5.5, y: 3, type: 'free' },
                { x: 7, y: 0, type: 'ace' },
                { x: 7, y: 1, type: 'ace' },
                { x: 7, y: 2, type: 'ace' },
                { x: 7, y: 3, type: 'ace' }
            ];
        };
        ;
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
        ;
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
        ;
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
define("Games/PasSeul", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_6) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.PasSeul = void 0;
    var PasSeul = /** @class */ (function (_super) {
        __extends(PasSeul, _super);
        function PasSeul(data) {
            return _super.call(this, data) || this;
        }
        PasSeul.prototype.getStacksData = function () {
            return [
                { x: 0, y: 0, type: 'deck' },
                { x: 1, y: 0, type: 'waste' },
                { x: 3, y: 0, type: 'ace' },
                { x: 4, y: 0, type: 'ace' },
                { x: 5, y: 0, type: 'ace' },
                { x: 6, y: 0, type: 'ace' },
                { x: 0.5, y: 1, type: 'free-king' },
                { x: 1.5, y: 1, type: 'free-king' },
                { x: 2.5, y: 1, type: 'free-king' },
                { x: 3.5, y: 1, type: 'free-king' },
                { x: 4.5, y: 1, type: 'free-king' },
                { x: 5.5, y: 1, type: 'free-king' }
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
        ;
        return PasSeul;
    }(SolitaireGame_js_6.SolitaireGame));
    exports.PasSeul = PasSeul;
});
define("Games/Golf", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_7) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Golf = void 0;
    var Golf = /** @class */ (function (_super) {
        __extends(Golf, _super);
        function Golf(data) {
            return _super.call(this, data) || this;
        }
        Golf.prototype.getStacksData = function () {
            return [
                { x: 2, y: 0, type: 'deck' },
                { x: 3, y: 0, type: 'golf-waste' },
                { x: 0, y: 1, type: 'golf' },
                { x: 1, y: 1, type: 'golf' },
                { x: 2, y: 1, type: 'golf' },
                { x: 3, y: 1, type: 'golf' },
                { x: 4, y: 1, type: 'golf' },
                { x: 5, y: 1, type: 'golf' }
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
        ;
        return Golf;
    }(SolitaireGame_js_7.SolitaireGame));
    exports.Golf = Golf;
});
define("Games/EightOff", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_8) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.EightOff = void 0;
    var EightOff = /** @class */ (function (_super) {
        __extends(EightOff, _super);
        function EightOff(data) {
            var _this = _super.call(this, data) || this;
            _this.getStacksData = function () {
                return [
                    { x: 3, y: 0, type: 'ace' },
                    { x: 4, y: 0, type: 'ace' },
                    { x: 5, y: 0, type: 'ace' },
                    { x: 6, y: 0, type: 'ace' },
                    { x: 0, y: 0, type: 'free' },
                    { x: 0, y: 1, type: 'free' },
                    { x: 0, y: 2, type: 'free' },
                    { x: 0, y: 3, type: 'free' },
                    { x: 9, y: 0, type: 'free' },
                    { x: 9, y: 1, type: 'free' },
                    { x: 9, y: 2, type: 'free' },
                    { x: 9, y: 3, type: 'free' },
                    { x: 1, y: 1, type: 'eight-off' },
                    { x: 2, y: 1, type: 'eight-off' },
                    { x: 3, y: 1, type: 'eight-off' },
                    { x: 4, y: 1, type: 'eight-off' },
                    { x: 5, y: 1, type: 'eight-off' },
                    { x: 6, y: 1, type: 'eight-off' },
                    { x: 7, y: 1, type: 'eight-off' },
                    { x: 8, y: 1, type: 'eight-off' }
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
define("Games/Fortress", ["require", "exports", "SolitaireGame"], function (require, exports, SolitaireGame_js_9) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Fortress = void 0;
    var Fortress = /** @class */ (function (_super) {
        __extends(Fortress, _super);
        function Fortress(data) {
            return _super.call(this, data) || this;
        }
        Fortress.prototype.getStacksData = function () {
            return [
                { x: 3, y: 0, type: 'ace' },
                { x: 4, y: 0, type: 'ace' },
                { x: 5, y: 0, type: 'ace' },
                { x: 6, y: 0, type: 'ace' },
                { x: 0, y: 1, type: 'fortress' },
                { x: 1, y: 1, type: 'fortress' },
                { x: 2, y: 1, type: 'fortress' },
                { x: 3, y: 1, type: 'fortress' },
                { x: 4, y: 1, type: 'fortress' },
                { x: 5, y: 1, type: 'fortress' },
                { x: 6, y: 1, type: 'fortress' },
                { x: 7, y: 1, type: 'fortress' },
                { x: 8, y: 1, type: 'fortress' },
                { x: 9, y: 1, type: 'fortress' }
            ];
        };
        ;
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
        ;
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
define("Games/SpiderFourSuits", ["require", "exports", "SolitaireGame", "Stacks/SpiderStack"], function (require, exports, SolitaireGame_js_10, SpiderStack_js_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SpiderFourSuits = void 0;
    var SpiderFourSuits = /** @class */ (function (_super) {
        __extends(SpiderFourSuits, _super);
        function SpiderFourSuits(data) {
            var _this = _super.call(this, data) || this;
            _this.suites = 4;
            _this.decks = 2;
            return _this;
        }
        SpiderFourSuits.prototype.getStacksData = function () {
            return [
                { x: 0, y: 0, type: 'deck' },
                { x: 2, y: 0, type: 'spider-ace' },
                { x: 3, y: 0, type: 'spider-ace' },
                { x: 4, y: 0, type: 'spider-ace' },
                { x: 5, y: 0, type: 'spider-ace' },
                { x: 6, y: 0, type: 'spider-ace' },
                { x: 7, y: 0, type: 'spider-ace' },
                { x: 8, y: 0, type: 'spider-ace' },
                { x: 9, y: 0, type: 'spider-ace' },
                { x: 0, y: 1, type: 'spider' },
                { x: 1, y: 1, type: 'spider' },
                { x: 2, y: 1, type: 'spider' },
                { x: 3, y: 1, type: 'spider' },
                { x: 4, y: 1, type: 'spider' },
                { x: 5, y: 1, type: 'spider' },
                { x: 6, y: 1, type: 'spider' },
                { x: 7, y: 1, type: 'spider' },
                { x: 8, y: 1, type: 'spider' },
                { x: 9, y: 1, type: 'spider' }
            ];
        };
        ;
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
        ;
        SpiderFourSuits.prototype.onTurn = function () {
            var spiders = this.indices['spider'];
            for (var i = 0; i < spiders.length; i++) {
                var stack = spiders[i];
                var maxdrag = this.stacks[stack].height();
                this.stacks[stack].maxdrag = maxdrag;
                var dummy = new SpiderStack_js_2.SpiderStack({ x: 0, y: 0 });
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
        ;
        SpiderFourSuits.prototype.onDoubleClick = function (stack) {
            return false;
        };
        ;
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
        function SpiderTwoSuits(data) {
            var _this = _super.call(this, data) || this;
            _this.suites = 2;
            _this.decks = 2;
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
        function SpiderOneSuit(data) {
            var _this = _super.call(this, data) || this;
            _this.suites = 1;
            _this.decks = 2;
            return _this;
        }
        return SpiderOneSuit;
    }(SpiderFourSuits_js_2.SpiderFourSuits));
    exports.SpiderOneSuit = SpiderOneSuit;
});
define("CardGame", ["require", "exports", "SolitaireMove", "Games/Klondike", "Games/FreeCell", "Games/BakersDozen", "Games/Yukon", "Games/Carpet", "Games/PasSeul", "Games/Golf", "Games/EightOff", "Games/Fortress", "Games/SpiderFourSuits", "Games/SpiderTwoSuits", "Games/SpiderOneSuit"], function (require, exports, SolitaireMove_js_1, Klondike_js_1, FreeCell_js_1, BakersDozen_js_1, Yukon_js_1, Carpet_js_1, PasSeul_js_1, Golf_js_1, EightOff_js_1, Fortress_js_1, SpiderFourSuits_js_3, SpiderTwoSuits_js_1, SpiderOneSuit_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.CardGame = void 0;
    var CardGame = /** @class */ (function () {
        function CardGame(str) {
            var parts = str.split(':');
            var parts2 = parts[0].split('_');
            this.type = parts2[0];
            if (parts2.length > 1) {
                this.number = parseInt(parts2[1]);
            }
            else {
                this.number = Math.floor(Math.random() * 1000000);
            }
            this.moves = [];
            if (parts.length > 1) {
                var moves = parts[1].split(',');
                for (var i = 0; i < moves.length; i++) {
                    this.moves[i] = new SolitaireMove_js_1.SolitaireMove(moves[i]);
                }
            }
            this.restart(this.moves);
        }
        CardGame.prototype.restart = function (moves) {
            var data = { type: this.type, number: this.number };
            var gameTypes = {
                'klondike': Klondike_js_1.Klondike,
                'free-cell': FreeCell_js_1.FreeCell,
                'bakers-dozen': BakersDozen_js_1.BakersDozen,
                'yukon': Yukon_js_1.Yukon,
                'carpet': Carpet_js_1.Carpet,
                'pas-seul': PasSeul_js_1.PasSeul,
                'golf': Golf_js_1.Golf,
                'eight-off': EightOff_js_1.EightOff,
                'fortress': Fortress_js_1.Fortress,
                'spider-four-suits': SpiderFourSuits_js_3.SpiderFourSuits,
                'spider-two-suits': SpiderTwoSuits_js_1.SpiderTwoSuits,
                'spider-one-suit': SpiderOneSuit_js_1.SpiderOneSuit,
            };
            this.solitaire = new gameTypes[this.type](data);
            this.moves = [];
            this.solitaire.onTurn();
            for (var i = 0; i < moves.length; i++) {
                this.move(moves[i]);
            }
        };
        CardGame.prototype.undo = function () {
            this.restart(this.moves.slice(0, -1));
            return true;
        };
        CardGame.prototype.move = function (data) {
            var result = false;
            switch (data.action) {
                case 'click':
                    result = this.solitaire.onClick(data.stack);
                    break;
                case 'doubleClick':
                    result = this.solitaire.onDoubleClick(data.stack);
                    break;
                case 'move':
                    result = this.solitaire.onMove(data.source, data.amount, data.target);
                    break;
                case 'undo': result = this.undo();
            }
            if (result && data.action != 'undo') {
                this.solitaire.onTurn();
                this.moves.push(data);
            }
            return result;
        };
        ;
        CardGame.prototype.save = function () {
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
        CardGame.prototype.serialize = function () {
            return this.solitaire.serialize(true);
        };
        ;
        return CardGame;
    }());
    exports.CardGame = CardGame;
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
            cancel.on(click, _this.close.bind(_this, then, false));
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
define("SolitairePlayer", ["require", "exports", "Rectangle", "CardGame", "Dialogs/AlertDialog", "Dialogs/PromptDialog", "Dialogs/ConfirmDialog"], function (require, exports, Rectangle_js_1, CardGame_js_1, AlertDialog_js_1, PromptDialog_js_1, ConfirmDialog_js_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SolitairePlayer = void 0;
    var SolitairePlayer = /** @class */ (function () {
        function SolitairePlayer(id, game, returnUrl) {
            this.zoom = 2;
            this.offsetx = 0;
            this.measured = new Rectangle_js_1.Rectangle(0, 0, 0, 0);
            this.initialized = false;
            this.updating = false;
            var _this = this;
            this.id = id;
            this.returnUrl = returnUrl;
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.cardGame = new CardGame_js_1.CardGame(game);
            $(window).on('hashchange', function () { _this.hashChange(game, ''); });
            this.resizeTimer = 0;
            $(window).on('resize', function () { _this.resizeGame(); });
            this.move(false);
        }
        SolitairePlayer.prototype.hashChange = function (game, hash) {
            if (this.updating)
                return;
            var hash = window.location.hash.substring(1);
            this.cardGame = new CardGame_js_1.CardGame(hash || game);
            this.move(false);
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
        SolitairePlayer.prototype.drawGameState = function (gameState) {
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
                if (card.rank) {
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
        ;
        SolitairePlayer.prototype.drawCard = function (x, y, card, drag, top, num) {
            var classes = ['card'];
            var html = '';
            if (top)
                classes.push('top');
            if (card.rank) {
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
        ;
        SolitairePlayer.prototype.round = function (val, precision) {
            var p = Math.pow(10, precision);
            return Math.round(p * val) / p;
        };
        ;
        SolitairePlayer.prototype.getPosition = function (x, y) {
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
            if (r > this.measured.w)
                this.measured.w = r;
            if (b > this.measured.h)
                this.measured.h = b;
            return new Rectangle_js_1.Rectangle(x, y, w, h);
        };
        ;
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
        ;
        SolitairePlayer.prototype.addGraphic = function (pos, name, classes, num) {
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
        ;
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
                this.move({ action: 'move', source: source, target: bestTarget, amount: amount });
            }
        };
        ;
        SolitairePlayer.prototype.clickCard = function (e) {
            var stack = $(e.currentTarget).parents('.stack').addBack('.stack').attr('data-num');
            this.move({ action: 'click', stack: stack });
            return false;
        };
        ;
        SolitairePlayer.prototype.doubleClickCard = function (e) {
            var target = e.currentTarget;
            if (parseInt($(target).attr('data-click') || '') == 1) {
                var stack = $(target).parents('.stack').addBack('.stack').attr('data-num');
                this.move({ action: 'doubleClick', stack: stack });
                $(target).attr('data-click', 0);
            }
            else {
                $(target).attr('data-click', 1);
                setTimeout(function () { $(target).attr('data-click', 0); }, 250);
            }
            return false;
        };
        ;
        SolitairePlayer.prototype.chooseGameNumber = function () {
            var _this = this;
            var gameState = this.cardGame.serialize();
            new PromptDialog_js_1.PromptDialog(this, gameState.title + ', game', "" + gameState.number, function (number) {
                if (number !== false) {
                    var str = gameState.type;
                    if (number.length && !isNaN(parseInt(number))) {
                        str += '_' + parseInt(number);
                    }
                    _this.cardGame = new CardGame_js_1.CardGame(str);
                    _this.move(false);
                }
            });
            return false;
        };
        ;
        SolitairePlayer.prototype.restartGame = function () {
            var _this = this;
            new ConfirmDialog_js_1.ConfirmDialog(this, 'Are you sure you want to restart?', function (confirmed) {
                if (!confirmed)
                    return;
                var gameState = _this.cardGame.serialize();
                _this.cardGame = new CardGame_js_1.CardGame(gameState.type);
                _this.move(false);
            });
            return false;
        };
        ;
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
            return window.document.fullscreenElement;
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
            this.move(false);
        };
        SolitairePlayer.prototype.showHelp = function () {
            document.location = this.returnUrl;
            return false;
        };
        SolitairePlayer.prototype.undoMove = function () {
            this.move({ action: 'undo' });
            return false;
        };
        SolitairePlayer.prototype.move = function (data) {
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
                var idElement = document.querySelector("#" + this.id);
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
                        new AlertDialog_js_1.AlertDialog(_this, 'Congratulations, you\'ve won!', function () {
                            _this.cardGame = new CardGame_js_1.CardGame(gameState.type);
                            _this.move(false);
                        });
                    }.bind(this), 0);
                }
            }
        };
        ;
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
        //$.ajax({
        //    url: "/img/cards.svg",
        //    dataType: "text",
        //    success: function (response: string) {
        //        $(document.body).prepend('<div style="display:none">' + response + '</div>');
        //        var game: string = $('#game').data("game");
        //        var returnUrl: string = $('#game').data("return-url");
        //        new SolitairePlayer('game', game, returnUrl);
        //    }
        //});
        var game = $('#game').data("game");
        var returnUrl = $('#game').data("return-url");
        new SolitairePlayer_js_1.SolitairePlayer('game', game, returnUrl);
    });
    $(document).on('touchmove', function (evt) {
        evt.preventDefault();
    });
});
//# sourceMappingURL=solitaire.js.map