import { Stack } from "../Stack.js";
import { DeckStack } from "../Stacks/DeckStack.js";
import { GolfStack } from "../Stacks/GolfStack.js";
import { GolfWasteStack } from "../Stacks/GolfWasteStack.js";
import { SolitaireGame } from "../SolitaireGame.js";

export class Golf extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new DeckStack(2, 0),
			new GolfWasteStack(3, 0),
			new GolfStack(0, 1),
			new GolfStack(1, 1),
			new GolfStack(2, 1),
			new GolfStack(3, 1),
			new GolfStack(4, 1),
			new GolfStack(5, 1),
		];
	}

	public onStartup(): void {
		var deck = this.indices['deck'][0];
		var golfs = this.indices['golf'];
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < golfs.length * 5; i++) {
			var stack = golfs[i % golfs.length];
			this.stacks[stack].push(this.stacks[deck].pop());
			this.stacks[stack].onClick();
		}
	}

	public onClick(stack: number): boolean {
		var deck = this.indices['deck'][0];
		var waste = this.indices['golf-waste'][0];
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
		var target = this.indices['golf-waste'][0];
		if (this.stacks[target].accept(this.stacks[stack].top())) {
			this.stacks[target].push(this.stacks[stack].pop());
			return true;
		}
		return false;
	}


}

