import { Stack } from "../Stack.js";
import { AceStack } from "../Stacks/AceStack.js";
import { BakersDozenStack } from "../Stacks/BakersDozenStack.js";
import { SolitaireGame } from "../SolitaireGame.js";

class BakersDozen extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new BakersDozenStack(0, 0),
			new BakersDozenStack(1, 0),
			new BakersDozenStack(2, 0),
			new BakersDozenStack(3, 0),
			new BakersDozenStack(4, 0),
			new BakersDozenStack(5, 0),
			new BakersDozenStack(6, 0),
			new AceStack(7, 0),
			new AceStack(7, 1),
			new BakersDozenStack(0, 2),
			new BakersDozenStack(1, 2),
			new BakersDozenStack(2, 2),
			new BakersDozenStack(3, 2),
			new BakersDozenStack(4, 2),
			new BakersDozenStack(5, 2),
			new AceStack(7, 2),
			new AceStack(7, 3),
		];
	}

	onStartup(): void {
		var deck = this.indices['ace'][0];
		var dozen = this.indices['bakers-dozen'];
		var aces = this.indices['ace'];
		for (var i = 0; i < aces.length; i++) {
			var target = aces[i];
			this.stacks[target].maxdrag = 1;
		}
		this.createCards(deck);
		for (var c = 0; c < 4; c++) {
			var stack = dozen[c];
			var card = this.stacks[deck].pop();
			card[0].open = true;
			this.stacks[stack].push(card);
		}
		this.stacks[deck].shuffle(this.number);
		for (var c = 4; c < 52; c++) {
			var stack = dozen[c % dozen.length];
			var card = this.stacks[deck].pop();
			card[0].open = true;
			this.stacks[stack].push(card);
		}
	}

	onDoubleClick(stack: number): boolean {
		var aces = this.indices['ace'];
		for (var i = 0; i < aces.length; i++) {
			var target = aces[i];
			if (this.stacks[target].accept(this.stacks[stack].top())) {
				this.stacks[target].push(this.stacks[stack].pop());
				return true;
			}
		}
		return false;
	}
}

export { BakersDozen };