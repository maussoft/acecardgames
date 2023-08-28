import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

export class FreeKingStack extends Stack {

	public constructor(x: number, y: number) {
		super(x, y, 'free-king');
		this.closedy = 10;
		this.openy = 33;
	}

	public accept(cards: PlayingCard[]): boolean {
		if (cards.length > this.maxaccept) return false;
		var top = this.top();
		for (var i = 0; i < cards.length; i++) {
			if (!cards[i].open) return false;
			if (top.length) {
				if (!top[0].open) return false;
				if (cards[i].rank != top[0].rank - 1 || cards[i].color == top[0].color) return false;
			}
			top = [cards[i]];
		}
		return true;
	}
}

