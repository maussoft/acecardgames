import { SpiderFourSuits } from "./SpiderFourSuits.js";

export class SpiderOneSuit extends SpiderFourSuits {

	protected getSuites(): number {
		return 1;
	}

}
