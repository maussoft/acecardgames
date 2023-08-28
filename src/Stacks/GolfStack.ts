import { Stack } from "../Stack.js";

export class GolfStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'golf');
		this.openy = 33;
		this.maxdrag = 1;
	}
}

