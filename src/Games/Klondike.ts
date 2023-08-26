import { SolitaireGame } from "../SolitaireGame.js";

class Klondike extends SolitaireGame {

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
			{ x: 0, y: 1, type: 'king' },
			{ x: 1, y: 1, type: 'king' },
			{ x: 2, y: 1, type: 'king' },
			{ x: 3, y: 1, type: 'king' },
			{ x: 4, y: 1, type: 'king' },
			{ x: 5, y: 1, type: 'king' },
			{ x: 6, y: 1, type: 'king' }
		];
	}

	onStartup(): void {
		var deck = this.indices['deck'][0];
		var waste = this.indices['waste'][0];
		this.stacks[waste].openx = 27;
		var kings = this.indices['king'];
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < kings.length * 7; i++) {
			var stack = kings[i % kings.length];
			if (i % kings.length + 1 > i / kings.length) {
				this.stacks[stack].push(this.stacks[deck].pop());
			}
		}
		for (var i = 0; i < kings.length; i++) {
			var stack = kings[i];
			this.stacks[stack].onClick();
		}
	}

	onClick(stack: number): boolean {
		var deck = this.indices['deck'][0];
		var waste = this.indices['waste'][0];
		if (stack == deck) {
			if (this.stacks[deck].empty()) {
				var cards = this.stacks[waste].pop(52);
				for (var i = 0; i < cards.length; i++) cards[i].open = false;
				this.stacks[deck].push(cards.reverse());
				return true;
			} else {
				var cards = this.stacks[deck].pop(3);
				for (var i = 0; i < cards.length; i++) cards[i].open = true;
				if (cards) {
					var old = this.stacks[waste].pop(3);
					for (var i = 0; i < old.length; i++) old[i].open = false;
					this.stacks[waste].push(old);
					this.stacks[waste].push(cards.reverse());
				}
				return true;
			}
		} else {
			return this.stacks[stack].onClick();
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
		return false;
	}

}

export { Klondike };