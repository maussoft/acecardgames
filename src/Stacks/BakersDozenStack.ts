import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

class BakersDozenStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'bakers-dozen');
		this.maxdrag = 1;
		this.openy = 33;
	}

	accept(cards: PlayingCard[]): boolean {
		var top = this.top();
		if (top.length < 1) return false;
		for (var i = 0; i < cards.length; i++) {
			if (cards[i].rank != top[0].rank - 1) return false;
			top = [cards[i]];
		}
		return true;
	}
}

export { BakersDozenStack };