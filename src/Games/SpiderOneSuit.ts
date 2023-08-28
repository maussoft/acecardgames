import { SolitaireMove } from "../SolitaireMove.js";
import { SpiderFourSuits } from "./SpiderFourSuits.js";

class SpiderOneSuit extends SpiderFourSuits {

	public constructor(type: string, number: number, moves: SolitaireMove[]) {
		super(type, number, moves);
		this.decks = 2;
		this.suites = 2;
	}

}

export { SpiderOneSuit };