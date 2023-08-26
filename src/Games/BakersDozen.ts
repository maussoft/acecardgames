import { SolitaireGame } from "../SolitaireGame.js";

class BakersDozen extends SolitaireGame {
	constructor(data: any) {
		super(data);
	}

	getStacksData(): object {
		return [
			{ x: 0, y: 0, type: 'bakers-dozen' },
			{ x: 1, y: 0, type: 'bakers-dozen' },
			{ x: 2, y: 0, type: 'bakers-dozen' },
			{ x: 3, y: 0, type: 'bakers-dozen' },
			{ x: 4, y: 0, type: 'bakers-dozen' },
			{ x: 5, y: 0, type: 'bakers-dozen' },
			{ x: 6, y: 0, type: 'bakers-dozen' },
			{ x: 7, y: 0, type: 'ace' },
			{ x: 7, y: 1, type: 'ace' },
			{ x: 0, y: 2, type: 'bakers-dozen' },
			{ x: 1, y: 2, type: 'bakers-dozen' },
			{ x: 2, y: 2, type: 'bakers-dozen' },
			{ x: 3, y: 2, type: 'bakers-dozen' },
			{ x: 4, y: 2, type: 'bakers-dozen' },
			{ x: 5, y: 2, type: 'bakers-dozen' },
			{ x: 7, y: 2, type: 'ace' },
			{ x: 7, y: 3, type: 'ace' }
		];
	};

	onStartup(): void {
		var deck = this.indices['ace'][0];
		var dozen = this.indices['bakers-dozen'];
		var aces = this.indices['ace'];
		for (var i = 0; i < aces.length; i++) {
			var target = aces[i];
			this.stacks[target].maxdrag = 1;
		}
		this.createCards(deck);
		for (var c = 0; c < 4; c++) {
			var stack = dozen[c];
			var card = this.stacks[deck].pop();
			card[0].open = true;
			this.stacks[stack].push(card);
		}
		this.stacks[deck].shuffle(this.number);
		for (var c = 4; c < 52; c++) {
			var stack = dozen[c % dozen.length];
			var card = this.stacks[deck].pop();
			card[0].open = true;
			this.stacks[stack].push(card);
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

export { BakersDozen };