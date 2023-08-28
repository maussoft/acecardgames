import { Stack } from "../Stack.js";
import { AceStack } from "../Stacks/AceStack.js";
import { DeckStack } from "../Stacks/DeckStack.js";
import { FreeKingStack } from "../Stacks/FreeKingStack.js";
import { WasteStack } from "../Stacks/WasteStack.js";
import { SolitaireGame } from "../SolitaireGame.js";

export class PasSeul extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new DeckStack(0, 0),
			new WasteStack(1, 0),
			new AceStack(3, 0),
			new AceStack(4, 0),
			new AceStack(5, 0),
			new AceStack(6, 0),
			new FreeKingStack(0.5, 1),
			new FreeKingStack(1.5, 1),
			new FreeKingStack(2.5, 1),
			new FreeKingStack(3.5, 1),
			new FreeKingStack(4.5, 1),
			new FreeKingStack(5.5, 1),
		];
	}

	public onStartup(): void {
		var deck = this.indices['deck'][0];
		var waste = this.indices['waste'][0];
		this.stacks[waste].openx = 0;
		var kings = this.indices['free-king'];
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < kings.length; i++) {
			var stack = kings[i];
			this.stacks[stack].push(this.stacks[deck].pop());
			this.stacks[stack].onClick();
		}
	}

	public onClick(stack: number): boolean {
		var deck = this.indices['deck'][0];
		var waste = this.indices['waste'][0];
		if (stack == deck) {
			var cards = this.stacks[deck].pop();
			if (cards.length > 0) {
				cards[0].open = true;
				this.stacks[waste].push(cards);
				return true;
			}
		} else {
			return this.stacks[stack].onClick();
		}
		return false;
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

