import { SolitaireGame } from "../SolitaireGame.js";

class Yukon extends SolitaireGame {

	constructor(data: any) {
		super(data)
	}

	getStacksData(): object {
		return [
			{ x: 1.5, y: 0, type: 'ace' },
			{ x: 2.5, y: 0, type: 'ace' },
			{ x: 3.5, y: 0, type: 'ace' },
			{ x: 4.5, y: 0, type: 'ace' },
			{ x: 0, y: 1, type: 'yukon-king' },
			{ x: 1, y: 1, type: 'yukon-king' },
			{ x: 2, y: 1, type: 'yukon-king' },
			{ x: 3, y: 1, type: 'yukon-king' },
			{ x: 4, y: 1, type: 'yukon-king' },
			{ x: 5, y: 1, type: 'yukon-king' },
			{ x: 6, y: 1, type: 'yukon-king' }
		];
	};

	onStartup(): void {
		var deck = this.indices['ace'][0];
		var kings = this.indices['yukon-king'];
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
		for (var i = 1; i < kings.length; i++) {
			var stack = kings[i];
			for (var c = 0; c < 4; c++) {
				this.stacks[stack].push(this.stacks[deck].pop());
				this.stacks[stack].onClick();
			}
		}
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
		return false;
	};


}

export { Yukon };