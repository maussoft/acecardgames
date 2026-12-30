import { Stack } from "../Stack.js";
import { AceStack } from "../Stacks/AceStack.js";
import { DeckStack } from "../Stacks/DeckStack.js";
import { FreeStack } from "../Stacks/FreeStack.js";
import { WasteStack } from "../Stacks/WasteStack.js";
import { SolitaireGame } from "../SolitaireGame.js";

export class Carpet extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new DeckStack(0, 1),
			new WasteStack(0, 2),
			new FreeStack(1.5, 0),
			new FreeStack(2.5, 0),
			new FreeStack(3.5, 0),
			new FreeStack(4.5, 0),
			new FreeStack(5.5, 0),
			new FreeStack(1.5, 1),
			new FreeStack(2.5, 1),
			new FreeStack(3.5, 1),
			new FreeStack(4.5, 1),
			new FreeStack(5.5, 1),
			new FreeStack(1.5, 2),
			new FreeStack(2.5, 2),
			new FreeStack(3.5, 2),
			new FreeStack(4.5, 2),
			new FreeStack(5.5, 2),
			new FreeStack(1.5, 3),
			new FreeStack(2.5, 3),
			new FreeStack(3.5, 3),
			new FreeStack(4.5, 3),
			new FreeStack(5.5, 3),
			new AceStack(7, 0),
			new AceStack(7, 1),
			new AceStack(7, 2),
			new AceStack(7, 3),
		];
	}

	public onStartup(): void {
		var deck = this.indices['deck'][0];
		var free = this.indices['free'];
		this.createCards(deck);
		// the Aces start on the foundations
		var aces = this.indices['ace'];
		var cards = this.stacks[deck].cards;
		for (var i = cards.length - 1, a = 0; i >= 0; i--) {
			if (cards[i].rank != 1) continue;
			var ace = cards.splice(i, 1)[0];
			ace.open = true;
			this.stacks[aces[a++]].push([ace]);
		}
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < free.length; i++) {
			var stack = free[i];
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
		var frees = this.indices['free'];
		for (var i = 0; i < frees.length; i++) {
			var target = frees[i];
			if (this.stacks[target].accept(this.stacks[stack].top())) {
				this.stacks[target].push(this.stacks[stack].pop());
				return true;
			}
		}
		return false;
	}

}

