import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

export class KingStack extends Stack {

	public constructor(x: number, y: number) {
		super(x, y, 'king');
		this.closedy = 10;
		this.openy = 33;
	}

	public accept(cards: PlayingCard[]): boolean {
		var top = this.top();
		for (var i = 0; i < cards.length; i++) {
			if (!cards[i].open) return false;
			if (!top.length) {
				if (cards[i].rank != 13) return false;
			} else {
				if (!top[0].open) return false;
				if (cards[i].rank != top[0].rank - 1 || cards[i].color == top[0].color) return false;
			}
			top = [cards[i]];
		}
		return true;
	}
}

