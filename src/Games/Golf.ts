import { SolitaireGame } from "../SolitaireGame.js";

class Golf extends SolitaireGame {
	constructor(data: any) {
		super(data);
	}

	getStacksData(): object {
		return [
			{ x: 2, y: 0, type: 'deck' },
			{ x: 3, y: 0, type: 'golf-waste' },
			{ x: 0, y: 1, type: 'golf' },
			{ x: 1, y: 1, type: 'golf' },
			{ x: 2, y: 1, type: 'golf' },
			{ x: 3, y: 1, type: 'golf' },
			{ x: 4, y: 1, type: 'golf' },
			{ x: 5, y: 1, type: 'golf' }
		];
	}

	onStartup(): void {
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

	onClick(stack: number): boolean {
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

	onDoubleClick(stack: number): boolean {
		var target = this.indices['golf-waste'][0];
		if (this.stacks[target].accept(this.stacks[stack].top())) {
			this.stacks[target].push(this.stacks[stack].pop());
			return true;
		}
		return false;
	};


}

export { Golf };