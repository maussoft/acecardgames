import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

class FreeStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'free');
	}

	accept(cards: PlayingCard[]): boolean {
		var top = this.top();
		if (top.length) return false;
		if (cards.length > 1) return false;
		return true;
	}
}

export { FreeStack };