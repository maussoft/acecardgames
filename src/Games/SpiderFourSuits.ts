import { t } from "../I18n.js";
import { Stack } from "../Stack.js";
import { DeckStack } from "../Stacks/DeckStack.js";
import { SpiderAceStack } from "../Stacks/SpiderAceStack.js";
import { SpiderStack } from "../Stacks/SpiderStack.js"
import { SolitaireGame } from "../SolitaireGame.js";

export class SpiderFourSuits extends SolitaireGame {

	protected getDecks(): number {
		return 2;
	}

	protected getStackLayout(): Stack[] {
		// like cards4win, the stock lies in a pile for every deal
		var deck = new DeckStack(0, 0);
		deck.bundle = 10;
		deck.bundlex = 21;
		return [
			deck,
			new SpiderAceStack(2, 0),
			new SpiderAceStack(3, 0),
			new SpiderAceStack(4, 0),
			new SpiderAceStack(5, 0),
			new SpiderAceStack(6, 0),
			new SpiderAceStack(7, 0),
			new SpiderAceStack(8, 0),
			new SpiderAceStack(9, 0),
			new SpiderStack(0, 1),
			new SpiderStack(1, 1),
			new SpiderStack(2, 1),
			new SpiderStack(3, 1),
			new SpiderStack(4, 1),
			new SpiderStack(5, 1),
			new SpiderStack(6, 1),
			new SpiderStack(7, 1),
			new SpiderStack(8, 1),
			new SpiderStack(9, 1),
		];
	}

	public onStartup(): void {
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
	}

	onTurn(): void {
		var spiders = this.indices['spider'];
		for (var i = 0; i < spiders.length; i++) {
			var stack = spiders[i];
			var maxdrag = this.stacks[stack].height();
			this.stacks[stack].maxdrag = maxdrag;
			var dummy = new SpiderStack(0, 0);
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

	public onClick(stack: number): boolean {
		var deck = this.indices['deck'][0];
		var spiders = this.indices['spider'];
		if (stack == deck) {
			// a deal puts a card on every column, so no column may be empty
			if (this.stacks[deck].empty() || this.emptyColumns() > 0) return false;
			for (var i = 0; i < spiders.length; i++) {
				var cards = this.stacks[deck].pop();
				cards[0].open = true;
				this.stacks[spiders[i]].push(cards);
			}
			return true;
		} else {
			return this.stacks[stack].onClick();
		}
	}

	private emptyColumns(): number {
		var spiders = this.indices['spider'];
		var n = 0;
		for (var i = 0; i < spiders.length; i++) if (this.stacks[spiders[i]].empty()) n++;
		return n;
	}

	public refused(stack: number): string {
		var deck = this.indices['deck'][0];
		if (stack == deck && !this.stacks[deck].empty() && this.emptyColumns() > 0) {
			return t('Put a card on every empty column before you deal');
		}
		return '';
	}

	public onDoubleClick(stack: number): boolean {
		return false;
	}

}

