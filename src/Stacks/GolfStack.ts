import { Stack } from "../Stack.js";

class GolfStack extends Stack {

	constructor(data: any) {
		super(data);
		this.openy = 33;
		this.maxdrag = 1;
	}
}

export { GolfStack };