import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

class YukonKingStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'yukon-king');
		this.closedy = 10;
		this.openy = 33;
	}

	accept(cards: PlayingCard[]): boolean {
		var top = this.top();
		if (top.length == 0) {
			if (cards[0].rank != 13) return false;
		} else {
			if (cards[0].rank != top[0].rank - 1) return false;
			if (cards[0].color == top[0].color) return false;
		}
		return true;
	}
}

export { YukonKingStack };