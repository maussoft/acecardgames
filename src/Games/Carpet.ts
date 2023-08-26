import { SolitaireGame } from "../SolitaireGame.js";

class Carpet extends SolitaireGame {
	constructor(data: any) {
		super(data);
	}

	getStacksData(): object {
		return [
			{ x: 0, y: 1, type: 'deck' },
			{ x: 0, y: 2, type: 'waste' },
			{ x: 1.5, y: 0, type: 'free' },
			{ x: 2.5, y: 0, type: 'free' },
			{ x: 3.5, y: 0, type: 'free' },
			{ x: 4.5, y: 0, type: 'free' },
			{ x: 5.5, y: 0, type: 'free' },
			{ x: 1.5, y: 1, type: 'free' },
			{ x: 2.5, y: 1, type: 'free' },
			{ x: 3.5, y: 1, type: 'free' },
			{ x: 4.5, y: 1, type: 'free' },
			{ x: 5.5, y: 1, type: 'free' },
			{ x: 1.5, y: 2, type: 'free' },
			{ x: 2.5, y: 2, type: 'free' },
			{ x: 3.5, y: 2, type: 'free' },
			{ x: 4.5, y: 2, type: 'free' },
			{ x: 5.5, y: 2, type: 'free' },
			{ x: 1.5, y: 3, type: 'free' },
			{ x: 2.5, y: 3, type: 'free' },
			{ x: 3.5, y: 3, type: 'free' },
			{ x: 4.5, y: 3, type: 'free' },
			{ x: 5.5, y: 3, type: 'free' },
			{ x: 7, y: 0, type: 'ace' },
			{ x: 7, y: 1, type: 'ace' },
			{ x: 7, y: 2, type: 'ace' },
			{ x: 7, y: 3, type: 'ace' }
		];
	};

	onStartup(): void {
		var deck = this.indices['deck'][0];
		var free = this.indices['free'];
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < free.length; i++) {
			var stack = free[i];
			this.stacks[stack].push(this.stacks[deck].pop());
			this.stacks[stack].onClick();
		}
	};

	onClick(stack: number): boolean {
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
	};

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

export { Carpet };