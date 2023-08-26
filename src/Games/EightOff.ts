import { SolitaireGame } from "../SolitaireGame.js";

class EightOff extends SolitaireGame {
	constructor(data: any) {
		super(data);
	}

	getStacksData = function () {
		return [
			{ x: 3, y: 0, type: 'ace' },
			{ x: 4, y: 0, type: 'ace' },
			{ x: 5, y: 0, type: 'ace' },
			{ x: 6, y: 0, type: 'ace' },
			{ x: 0, y: 0, type: 'free' },
			{ x: 0, y: 1, type: 'free' },
			{ x: 0, y: 2, type: 'free' },
			{ x: 0, y: 3, type: 'free' },
			{ x: 9, y: 0, type: 'free' },
			{ x: 9, y: 1, type: 'free' },
			{ x: 9, y: 2, type: 'free' },
			{ x: 9, y: 3, type: 'free' },
			{ x: 1, y: 1, type: 'eight-off' },
			{ x: 2, y: 1, type: 'eight-off' },
			{ x: 3, y: 1, type: 'eight-off' },
			{ x: 4, y: 1, type: 'eight-off' },
			{ x: 5, y: 1, type: 'eight-off' },
			{ x: 6, y: 1, type: 'eight-off' },
			{ x: 7, y: 1, type: 'eight-off' },
			{ x: 8, y: 1, type: 'eight-off' }
		];
	}

	onStartup(): void {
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

	onDoubleClick(stack: number): boolean {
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

export { EightOff };