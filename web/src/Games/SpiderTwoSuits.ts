import { SpiderFourSuits } from "./SpiderFourSuits.js";

class SpiderTwoSuits extends SpiderFourSuits {

	constructor(data: any) {
		super(data)
	}

	suites = 2;
	decks = 2;
}

export { SpiderTwoSuits };