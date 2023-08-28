import { Stack } from "../Stack.js";

export class WasteStack extends Stack {

	public constructor(x: number, y: number) {
		super(x, y, 'waste');
		this.maxdrag = 1;
	}

}

