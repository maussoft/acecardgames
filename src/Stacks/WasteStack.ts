import { Stack } from "../Stack.js";

class WasteStack extends Stack {

	constructor(data: any) {
		super(data);
		this.maxdrag = 1;
	}

}

export { WasteStack };