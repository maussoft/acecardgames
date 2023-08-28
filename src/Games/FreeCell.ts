import { Stack } from "../Stack.js";
import { AceStack } from "../Stacks/AceStack.js";
import { FreeKingStack } from "../Stacks/FreeKingStack.js";
import { FreeStack } from "../Stacks/FreeStack.js";
import { SolitaireGame } from "../SolitaireGame.js";

export class FreeCell extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new FreeStack(0, 0),
			new FreeStack(1, 0),
			new FreeStack(2, 0),
			new FreeStack(3, 0),
			new AceStack(4, 0),
			new AceStack(5, 0),
			new AceStack(6, 0),
			new AceStack(7, 0),
			new FreeKingStack(0, 1),
			new FreeKingStack(1, 1),
			new FreeKingStack(2, 1),
			new FreeKingStack(3, 1),
			new FreeKingStack(4, 1),
			new FreeKingStack(5, 1),
			new FreeKingStack(6, 1),
			new FreeKingStack(7, 1),
		];
	}

	public onStartup(): void {
		var deck = this.indices['free'][0];
		var kings = this.indices['free-king'];
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);

		for (var c = 0; c < 52; c++) {
			var stack = kings[c % kings.length];
			var card = this.stacks[deck].pop();
			card[0].open = true;
			this.stacks[stack].push(card);
		}
	}

	onTurn(): void {
		var frees = this.indices['free'];
		var kings = this.indices['free-king'];
		var freeStack = 0;
		for (var i = 0; i < frees.length; i++) {
			var stack = frees[i];
			if (this.stacks[stack].top().length == 0) freeStack++;
		}
		var freeKingStack = 0;
		for (var i = 0; i < kings.length; i++) {
			var stack = kings[i];
			if (this.stacks[stack].top().length == 0) freeKingStack++;
		}
		var calcFS = function (fk: number, fs: number): number {
			if (fk <= 0) return fs + 1;
			else return fs + fk + calcFS(fk - 1, fs);
		};
		var maxdrag = calcFS(freeKingStack, freeStack);
		var maxaccept = calcFS(freeKingStack - 1, freeStack);
		for (var i = 0; i < kings.length; i++) {
			var stack = kings[i];
			if (this.stacks[stack].top().length == 0) {
				this.stacks[stack].maxdrag = maxdrag;
				this.stacks[stack].maxaccept = maxaccept;
			} else {
				this.stacks[stack].maxdrag = maxdrag;
				this.stacks[stack].maxaccept = maxdrag;
			}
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

