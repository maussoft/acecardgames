import { AceStack } from "../Stacks/AceStack.js";
import { EightOffStack } from "../Stacks/EightOffStack.js";
import { FreeStack } from "../Stacks/FreeStack.js";
import { SolitaireGame } from "../SolitaireGame.js";
import { Stack } from "../Stack.js";

export class EightOff extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new AceStack(3, 0),
			new AceStack(4, 0),
			new AceStack(5, 0),
			new AceStack(6, 0),
			new FreeStack(0, 0),
			new FreeStack(0, 1),
			new FreeStack(0, 2),
			new FreeStack(0, 3),
			new FreeStack(9, 0),
			new FreeStack(9, 1),
			new FreeStack(9, 2),
			new FreeStack(9, 3),
			new EightOffStack(1, 1),
			new EightOffStack(2, 1),
			new EightOffStack(3, 1),
			new EightOffStack(4, 1),
			new EightOffStack(5, 1),
			new EightOffStack(6, 1),
			new EightOffStack(7, 1),
			new EightOffStack(8, 1),
		];
	}

	public onStartup(): void {
		var free = this.indices['free'];
		var eight = this.indices['eight-off'];
		var deck = this.indices['ace'][0];
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < eight.length * 6; i++) {
			var stack = eight[i % eight.length];
			this.stacks[stack].push(this.stacks[deck].pop());
			this.stacks[stack].onClick();
		}
		for (var i = 0; i < free.length / 2; i++) {
			var stack = free[i > 1 ? i + 2 : i];
			this.stacks[stack].push(this.stacks[deck].pop());
			this.stacks[stack].onClick();
		}
	}

	onTurn(): void {
		var frees = this.indices['free'];
		var eight = this.indices['eight-off'];
		var freeStack = 0;
		for (var i = 0; i < frees.length; i++) {
			var stack = frees[i];
			if (this.stacks[stack].top().length == 0) freeStack++;
		}
		var maxdrag = freeStack + 1;
		for (var i = 0; i < eight.length; i++) {
			var stack = eight[i];
			this.stacks[stack].maxdrag = maxdrag;
			this.stacks[stack].maxaccept = maxdrag;
			for (var j = 1; j <= maxdrag; j++) {
				var cards = this.stacks[stack].pop(j);
				var accept = this.stacks[stack].accept(cards);
				this.stacks[stack].push(cards);
				if (!accept) {
					this.stacks[stack].maxdrag = j;
					break;
				}
			}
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

