import { Stack } from "../Stack.js";
import { AceStack } from "../Stacks/AceStack.js";
import { DeckStack } from "../Stacks/DeckStack.js";
import { KingStack } from "../Stacks/KingStack.js";
import { WasteStack } from "../Stacks/WasteStack.js";
import { SolitaireGame } from "../SolitaireGame.js";

export class Klondike extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new DeckStack(0, 0),
			new WasteStack(1, 0),
			new AceStack(3, 0),
			new AceStack(4, 0),
			new AceStack(5, 0),
			new AceStack(6, 0),
			new KingStack(0, 1),
			new KingStack(1, 1),
			new KingStack(2, 1),
			new KingStack(3, 1),
			new KingStack(4, 1),
			new KingStack(5, 1),
			new KingStack(6, 1),
		];
	}

	public onStartup(): void {
		var deck = this.indices['deck'][0];
		var waste = this.indices['waste'][0];
		this.stacks[waste].openx = 27;
		var kings = this.indices['king'];
		// like cards4win (and Microsoft Solitaire) a card may come back from a foundation to the columns
		var aces = this.indices['ace'];
		for (var i = 0; i < aces.length; i++) this.stacks[aces[i]].maxdrag = 1;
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

	public onClick(stack: number): boolean {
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

	public onDoubleClick(stack: number): boolean {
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

