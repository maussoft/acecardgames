import { SolitaireGame } from "../SolitaireGame.js";
import { SpiderStack } from "../Stacks/SpiderStack.js"

class SpiderFourSuits extends SolitaireGame {

	constructor(data: any) {
		super(data)
	}

	suites = 4;
	decks = 2;

	getStacksData(): object {
		return [
			{ x: 0, y: 0, type: 'deck' },
			{ x: 2, y: 0, type: 'spider-ace' },
			{ x: 3, y: 0, type: 'spider-ace' },
			{ x: 4, y: 0, type: 'spider-ace' },
			{ x: 5, y: 0, type: 'spider-ace' },
			{ x: 6, y: 0, type: 'spider-ace' },
			{ x: 7, y: 0, type: 'spider-ace' },
			{ x: 8, y: 0, type: 'spider-ace' },
			{ x: 9, y: 0, type: 'spider-ace' },
			{ x: 0, y: 1, type: 'spider' },
			{ x: 1, y: 1, type: 'spider' },
			{ x: 2, y: 1, type: 'spider' },
			{ x: 3, y: 1, type: 'spider' },
			{ x: 4, y: 1, type: 'spider' },
			{ x: 5, y: 1, type: 'spider' },
			{ x: 6, y: 1, type: 'spider' },
			{ x: 7, y: 1, type: 'spider' },
			{ x: 8, y: 1, type: 'spider' },
			{ x: 9, y: 1, type: 'spider' }
		];
	};

	onStartup(): void {
		var deck = this.indices['deck'][0];
		var spiders = this.indices['spider'];
		this.createCards(deck);
		this.createCards(deck);
		this.stacks[deck].shuffle(this.number);
		for (var i = 0; i < 54; i++) {
			var stack = spiders[i % spiders.length];
			this.stacks[stack].push(this.stacks[deck].pop());
		}
		for (var i = 0; i < spiders.length; i++) {
			var stack = spiders[i];
			this.stacks[stack].onClick();
		}
	};

	onTurn(): void {
		var spiders = this.indices['spider'];
		for (var i = 0; i < spiders.length; i++) {
			var stack = spiders[i];
			var maxdrag = this.stacks[stack].height();
			this.stacks[stack].maxdrag = maxdrag;
			var dummy = new SpiderStack({ x: 0, y: 0 });
			for (var j = 1; j <= maxdrag; j++) {
				var cards = this.stacks[stack].pop(j);
				var accept = dummy.accept(cards);
				this.stacks[stack].push(cards);
				if (!accept) {
					this.stacks[stack].maxdrag = Math.max(1, j - 1);
					break;
				}
			}
		}
	}

	onClick(stack: number): boolean {
		var deck = this.indices['deck'][0];
		var spiders = this.indices['spider'];
		if (stack == deck) {
			if (!this.stacks[deck].empty()) {
				for (var i = 0; i < spiders.length; i++) {
					var stack = spiders[i];
					var cards = this.stacks[deck].pop();
					cards[0].open = true;
					this.stacks[stack].push(cards);
				}
			}
			return true;
		} else {
			return this.stacks[stack].onClick();
		}
	};

	onDoubleClick(stack: number): boolean {
		return false;
	};

}

export { SpiderFourSuits };