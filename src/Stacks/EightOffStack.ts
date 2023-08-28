import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

class EightOffStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'eight-off');
		this.openy = 33;
	}

	accept(cards: PlayingCard[]): boolean {
		var top = this.top();
		for (var i = 0; i < cards.length; i++) {
			if (!cards[i].open) return false;
			if (top.length) {
				if (!top[0].open) return false;
				if (cards[i].rank != top[0].rank - 1 || cards[i].suit != top[0].suit) return false;
			}
			top = [cards[i]];
		}
		return true;
	}
}

export { EightOffStack };