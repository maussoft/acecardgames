import { SolitaireGame } from "./SolitaireGame.js";
import { SolitaireMove } from "./SolitaireMove.js";
import { GameCatalog } from "./GameCatalog.js";
import { Stack } from "./Stack.js";

export interface Hint {
    move: SolitaireMove;
    score: number;
}

// Finds moves without changing the rules: a move is legal when the player could make it
// with the mouse, so it uses the same checks as the drag and drop and the game itself.
export class MoveFinder {

    public static copy(game: SolitaireGame, extra: SolitaireMove[] = []): SolitaireGame {
        return GameCatalog.create(game.type, game.number, game.moves.concat(extra));
    }

    public static stateKey(game: SolitaireGame): string {
        var stacks = game.getStacks();
        var parts: string[] = [];
        for (var i = 0; i < stacks.length; i++) {
            var s = '';
            for (var j = 0; j < stacks[i].cards.length; j++) {
                var c = stacks[i].cards[j];
                s += c.suit.charAt(0) + c.rank + (c.open ? '' : '_') + '.';
            }
            parts.push(s);
        }
        return parts.join('|');
    }

    public static canMove(stacks: Stack[], source: number, amount: number, target: number): boolean {
        if (source == target) return false;
        var src = stacks[source];
        var dst = stacks[target];
        if (amount < 1 || amount > src.cards.length || amount > src.maxdrag) return false;
        var cards = src.top(amount);
        for (var i = 0; i < cards.length; i++) {
            if (!cards[i].open) return false;
        }
        // you can only drop on an empty stack or on an open top card
        if (dst.cards.length > 0 && !dst.cards[dst.cards.length - 1].open) return false;
        return dst.accept(cards);
    }

    public static dragMoves(game: SolitaireGame): SolitaireMove[] {
        var stacks = game.getStacks();
        var moves: SolitaireMove[] = [];
        for (var s = 0; s < stacks.length; s++) {
            var max = Math.min(stacks[s].maxdrag, stacks[s].cards.length);
            for (var amount = 1; amount <= max; amount++) {
                for (var t = 0; t < stacks.length; t++) {
                    if (this.canMove(stacks, s, amount, t)) {
                        moves.push(new SolitaireMove('move', 0, s, amount, t));
                    }
                }
            }
        }
        return moves;
    }

    private static isFoundation(stack: Stack): boolean {
        return stack.foundation && (stack.type == 'ace' || stack.type == 'spider-ace');
    }

    // stacks with a face down card on top that is turned by clicking it
    public static flipMoves(game: SolitaireGame): SolitaireMove[] {
        var stacks = game.getStacks();
        var moves: SolitaireMove[] = [];
        for (var i = 0; i < stacks.length; i++) {
            var cards = stacks[i].cards;
            if (stacks[i].type == 'deck' || !cards.length || cards[cards.length - 1].open) continue;
            moves.push(new SolitaireMove('click', i));
        }
        return moves;
    }

    private static highestOnFoundation(stacks: Stack[], suit: string): number {
        var best = 0;
        for (var i = 0; i < stacks.length; i++) {
            if (stacks[i].type != 'ace' || !stacks[i].cards.length) continue;
            var top = stacks[i].cards[stacks[i].cards.length - 1];
            if (top.suit == suit && top.rank > best) best = top.rank;
        }
        return best;
    }

    // A card is safe to put up when no card of another suit could still need it to build on.
    private static isSafe(stacks: Stack[], move: SolitaireMove): boolean {
        if (stacks[move.target].type != 'ace') return true;
        var card = stacks[move.source].cards[stacks[move.source].cards.length - 1];
        if (card.rank <= 2) return true;
        var suits = ['clubs', 'diamonds', 'hearts', 'spades'];
        for (var i = 0; i < suits.length; i++) {
            if (suits[i] == card.suit) continue;
            if (this.highestOnFoundation(stacks, suits[i]) < card.rank - 1) return false;
        }
        return true;
    }

    // mode is 'safe' (only cards nobody needs any more) or 'all' (every card that fits)
    public static autoMove(game: SolitaireGame, mode: string): SolitaireMove | null {
        var stacks = game.getStacks();
        for (var s = 0; s < stacks.length; s++) {
            if (this.isFoundation(stacks[s]) || !stacks[s].cards.length) continue;
            for (var t = 0; t < stacks.length; t++) {
                if (!this.isFoundation(stacks[t])) continue;
                var amount = stacks[t].type == 'spider-ace' ? 13 : 1;
                if (!this.canMove(stacks, s, amount, t)) continue;
                var move = new SolitaireMove('move', 0, s, amount, t, true);
                if (mode == 'all' || this.isSafe(stacks, move)) return move;
            }
        }
        return null;
    }

    // true when the run being moved already lies on a card it belongs on
    private static isLateral(stacks: Stack[], move: SolitaireMove): boolean {
        var src = stacks[move.source];
        var rest = src.cards.length - move.amount;
        if (rest <= 0 || !src.cards[rest - 1].open) return false;
        var cards = src.pop(move.amount);
        var fits = src.accept(cards);
        src.push(cards);
        return fits;
    }

    private static scoreMove(stacks: Stack[], move: SolitaireMove): number {
        var src = stacks[move.source];
        var dst = stacks[move.target];
        var rest = src.cards.length - move.amount;
        if (dst.foundation) return dst.type == 'golf-waste' ? 80 : 90;
        if (rest == 0 && dst.cards.length == 0) return 0; // moving a whole pile to an empty spot
        var score = 20;
        if (rest > 0 && !src.cards[rest - 1].open) score += 50;
        else if (rest == 0 && src.type != 'free' && src.type != 'waste') score += 30;
        if (this.isLateral(stacks, move)) score -= 40;
        if (src.type == 'waste') score += 25;
        if (src.type == 'free') score += 20;
        if (dst.type == 'free') score -= 15;
        if (dst.cards.length == 0 && dst.type != 'free') score -= 10;
        score += Math.min(move.amount, 12) / 2;
        return score;
    }

    public static deckMove(game: SolitaireGame): SolitaireMove | null {
        var stacks = game.getStacks();
        for (var i = 0; i < stacks.length; i++) {
            if (stacks[i].type != 'deck') continue;
            var move = new SolitaireMove('click', i);
            var copy = this.copy(game);
            var before = this.stateKey(copy);
            if (copy.move(move) && this.stateKey(copy) != before) return move;
        }
        return null;
    }

    // All useful moves, best first.
    public static hints(game: SolitaireGame): Hint[] {
        var stacks = game.getStacks();
        var hints: Hint[] = [];
        var flips = this.flipMoves(game);
        for (var i = 0; i < flips.length; i++) {
            hints.push({ move: flips[i], score: 100 });
        }
        var moves = this.dragMoves(game);
        for (var i = 0; i < moves.length; i++) {
            var score = this.scoreMove(stacks, moves[i]);
            if (score > 0) hints.push({ move: moves[i], score: score });
        }
        var deck = this.deckMove(game);
        if (deck) hints.push({ move: deck, score: 1 });
        hints.sort(function (a, b) { return b.score - a.score; });
        return hints;
    }

    // The next move for the demo: the best hint that does not lead back to a position seen before.
    public static demoMove(game: SolitaireGame, seen: { [key: string]: boolean }, autoplay: string): SolitaireMove | null {
        var hints = this.hints(game);
        for (var i = 0; i < hints.length; i++) {
            var copy = this.copy(game);
            if (!copy.move(hints[i].move)) continue;
            this.finishAuto(copy, autoplay);
            if (!seen[this.stateKey(copy)]) return hints[i].move;
        }
        return null;
    }

    // play the automatic moves on a game (used on copies)
    public static finishAuto(game: SolitaireGame, autoplay: string): void {
        for (var guard = 0; guard < 500; guard++) {
            var flips = this.flipMoves(game);
            if (flips.length) {
                flips[0].auto = true;
                game.move(flips[0]);
                continue;
            }
            var move = autoplay != 'off' ? this.autoMove(game, autoplay) : null;
            if (!move || !game.move(move)) break;
        }
    }

    // count every card and where it is
    public static cardLocations(game: SolitaireGame): { [card: string]: string[] } {
        var stacks = game.getStacks();
        var result: { [card: string]: string[] } = {};
        for (var i = 0; i < stacks.length; i++) {
            var where = stacks[i].foundation ? 'F' : (stacks[i].type == 'deck' ? 'S' : '');
            for (var j = 0; j < stacks[i].cards.length; j++) {
                var c = stacks[i].cards[j];
                var key = c.suit + '-' + c.rank;
                if (!result[key]) result[key] = [];
                result[key].push(where || (c.open ? 'O' : 'H'));
            }
        }
        return result;
    }

    public static foundationCards(game: SolitaireGame): number {
        var stacks = game.getStacks();
        var count = 0;
        for (var i = 0; i < stacks.length; i++) {
            if (stacks[i].foundation) count += stacks[i].cards.length;
        }
        return count;
    }

    // SolSuite style score: -1 for every card, +5 for every card on a foundation
    public static score(game: SolitaireGame): number {
        return -52 * game.decks + 5 * this.foundationCards(game);
    }
}
