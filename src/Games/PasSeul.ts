import { SolitaireGame } from "../SolitaireGame.js";

class PasSeul extends SolitaireGame {

	constructor(data: any) {
		super(data)
	}

	getStacksData(): object {
		return [
			{ x: 0, y: 0, type: 'deck' },
			{ x: 1, y: 0, type: 'waste' },
			{ x: 3, y: 0, type: 'ace' },
			{ x: 4, y: 0, type: 'ace' },
			{ x: 5, y: 0, type: 'ace' },
			{ x: 6, y: 0, type: 'ace' },
			{ x: 0.5, y: 1, type: 'free-king' },
			{ x: 1.5, y: 1, type: 'free-king' },
			{ x: 2.5, y: 1, type: 'free-king' },
			{ x: 3.5, y: 1, type: 'free-king' },
			{ x: 4.5, y: 1, type: 'free-king' },
			{ x: 5.5, y: 1, type: 'free-king' }
		];
	}

	onStartup(): void {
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
	};

}

export { PasSeul };