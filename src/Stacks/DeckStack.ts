import { Stack } from "../Stack.js";

class DeckStack extends Stack {
	constructor(x: number, y: number) {
		super(x, y, 'deck');
		this.maxdrag = 1;
	}
}

export { DeckStack };