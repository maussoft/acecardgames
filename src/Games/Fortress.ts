import { Stack } from "../Stack.js";
import { AceStack } from "../Stacks/AceStack.js";
import { FortressStack } from "../Stacks/FortressStack.js";
import { SolitaireGame } from "../SolitaireGame.js";

export class Fortress extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new AceStack(3, 0),
			new AceStack(4, 0),
			new AceStack(5, 0),
			new AceStack(6, 0),
			new FortressStack(0, 1),
			new FortressStack(1, 1),
			new FortressStack(2, 1),
			new FortressStack(3, 1),
			new FortressStack(4, 1),
			new FortressStack(5, 1),
			new FortressStack(6, 1),
			new FortressStack(7, 1),
			new FortressStack(8, 1),
			new FortressStack(9, 1),
		];
	}

	public onStartup(): void {
		var deck = this.indices['ace'][0];
		var fortress = this.indices['fortress'];
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < fortress.length * 5 + 2; i++) {
			var stack = fortress[i == 51 ? 9 : i % fortress.length];
			var card = this.stacks[deck].pop();
			card[0].open = true;
			this.stacks[stack].push(card);
		}
	}

	public onDoubleClick(stack: number): boolean {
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

