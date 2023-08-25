import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

class FreeStack extends Stack {

	constructor(data: any) {
		super(data);
	}

	accept(cards: PlayingCard[]): boolean {
		var top = this.top();
		if (top.length) return false;
		if (cards.length > 1) return false;
		return true;
	}
}

export { FreeStack };