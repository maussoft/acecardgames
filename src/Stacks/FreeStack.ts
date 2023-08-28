import { PlayingCard } from "../PlayingCard.js";
import { Stack } from "../Stack.js";

export class FreeStack extends Stack {

	public constructor(x: number, y: number) {
		super(x, y, 'free');
	}

	public accept(cards: PlayingCard[]): boolean {
		var top = this.top();
		if (top.length) return false;
		if (cards.length > 1) return false;
		return true;
	}
}

