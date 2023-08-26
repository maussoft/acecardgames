import { SolitaireGame } from "../SolitaireGame.js";

class FreeCell extends SolitaireGame {
	constructor(data: any) {
		super(data);
	}

	getStacksData(): object {
		return [
			{ x: 0, y: 0, type: 'free' },
			{ x: 1, y: 0, type: 'free' },
			{ x: 2, y: 0, type: 'free' },
			{ x: 3, y: 0, type: 'free' },
			{ x: 4, y: 0, type: 'ace' },
			{ x: 5, y: 0, type: 'ace' },
			{ x: 6, y: 0, type: 'ace' },
			{ x: 7, y: 0, type: 'ace' },
			{ x: 0, y: 1, type: 'free-king' },
			{ x: 1, y: 1, type: 'free-king' },
			{ x: 2, y: 1, type: 'free-king' },
			{ x: 3, y: 1, type: 'free-king' },
			{ x: 4, y: 1, type: 'free-king' },
			{ x: 5, y: 1, type: 'free-king' },
			{ x: 6, y: 1, type: 'free-king' },
			{ x: 7, y: 1, type: 'free-king' }
		];
	};

	onStartup(): void {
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
	};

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
	};

}

export { FreeCell };