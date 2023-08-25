import { SpiderFourSuits } from "./SpiderFourSuits.js";

class SpiderOneSuit extends SpiderFourSuits {

	constructor(data: any) {
		super(data)
	}

	suites = 1;
	decks = 2;
}

export { SpiderOneSuit };