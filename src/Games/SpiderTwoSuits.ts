import { SolitaireMove } from "../SolitaireMove.js";
import { SpiderFourSuits } from "./SpiderFourSuits.js";

export class SpiderTwoSuits extends SpiderFourSuits {

	public constructor(type: string, number: number, moves: SolitaireMove[]) {
		super(type, number, moves);
		this.decks = 2;
		this.suites = 1;
	}

}

