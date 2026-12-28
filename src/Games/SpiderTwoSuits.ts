import { SpiderFourSuits } from "./SpiderFourSuits.js";

export class SpiderTwoSuits extends SpiderFourSuits {

	protected getSuites(): number {
		return 2;
	}

}
