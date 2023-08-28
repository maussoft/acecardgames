import { Stack } from "../Stack.js";

class WasteStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'waste');
		this.maxdrag = 1;
	}

}

export { WasteStack };