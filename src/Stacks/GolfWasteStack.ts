import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

class GolfWasteStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'golf-waste');
		this.maxdrag = 0;
		this.foundation = true;
	}

	accept(cards: PlayingCard[]): boolean {
		var top = this.top();
		if (top.length == 0) {
			return false;
		} else {
			if (cards[0].rank != top[0].rank - 1 && cards[0].rank != top[0].rank + 1) return false;
		}
		return true;
	}
}

export { GolfWasteStack };