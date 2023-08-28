import { Stack } from "../Stack.js";

export class DeckStack extends Stack {
	constructor(x: number, y: number) {
		super(x, y, 'deck');
		this.maxdrag = 1;
	}
}

