import { Klondike } from "./Klondike.js";

// Klondike that takes one card at a time from the deck instead of three
export class KlondikeDrawOne extends Klondike {

	public onStartup(): void {
		super.onStartup();
		this.stacks[this.indices['waste'][0]].openx = 0;
	}

	public onClick(stack: number): boolean {
		var deck = this.indices['deck'][0];
		var waste = this.indices['waste'][0];
		if (stack == deck && !this.stacks[deck].empty()) {
			var cards = this.stacks[deck].pop();
			cards[0].open = true;
			this.stacks[waste].push(cards);
			return true;
		}
		return super.onClick(stack);
	}

}
