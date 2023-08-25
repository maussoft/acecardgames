import { Stack } from "../Stack.js";

class DeckStack extends Stack {
	constructor(data: any) {
		super(data);
		this.maxdrag = 1;
	}
}

export { DeckStack };