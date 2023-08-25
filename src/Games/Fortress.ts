import { SolitaireGame } from "../SolitaireGame.js";

class Fortress extends SolitaireGame {
	constructor(data: any) {
		super(data);
	}

	getStacksData = function () {
		return [
			{ x: 3, y: 0, type: 'ace' },
			{ x: 4, y: 0, type: 'ace' },
			{ x: 5, y: 0, type: 'ace' },
			{ x: 6, y: 0, type: 'ace' },
			{ x: 0, y: 1, type: 'fortress' },
			{ x: 1, y: 1, type: 'fortress' },
			{ x: 2, y: 1, type: 'fortress' },
			{ x: 3, y: 1, type: 'fortress' },
			{ x: 4, y: 1, type: 'fortress' },
			{ x: 5, y: 1, type: 'fortress' },
			{ x: 6, y: 1, type: 'fortress' },
			{ x: 7, y: 1, type: 'fortress' },
			{ x: 8, y: 1, type: 'fortress' },
			{ x: 9, y: 1, type: 'fortress' }
		];
	};

	onStartup = function () {
		var deck = this.indices['ace'][0];
		var fortress = this.indices['fortress'];
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < fortress.length * 5 + 2; i++) {
			var stack = fortress[i == 51 ? 9 : i % fortress.length];
			var card = this.stacks[deck].pop();
			card[0].open = true;
			this.stacks[stack].push(card);
		}
	};

	onDoubleClick = function (stack: number) {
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

export { Fortress };