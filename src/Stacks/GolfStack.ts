import { Stack } from "../Stack.js";

class GolfStack extends Stack {

	constructor(x: number, y: number) {
		super(x, y, 'golf');
		this.openy = 33;
		this.maxdrag = 1;
	}
}

export { GolfStack };