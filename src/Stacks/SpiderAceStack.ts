import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

class SpiderAceStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'spider-ace');
		this.maxdrag = -1;
		this.foundation = true;
	}

	accept(cards: PlayingCard[]): boolean {
		if (cards.length != 13) return false;
		var top = this.top();
		for (var i = 0; i < cards.length; i++) {
			if (!cards[i].open) return false;
			if (!top.length) {
				if (cards[i].rank != 13) return false;
			} else {
				if (!top[0].open) return false;
				if (cards[i].rank != top[0].rank - 1 || cards[i].suit != cards[0].suit) return false;
			}
			top = [cards[i]];
		}
		return true;
	}
}

export { SpiderAceStack };