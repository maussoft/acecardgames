import { PlayingCard } from "./PlayingCard.js";

class Stack {

	x: number;
	y: number;
	openx: number;
	openy: number;
	closedx: number;
	closedy: number;
	maxdrag: number;
	maxaccept: number;
	foundation: boolean;
	cards: PlayingCard[];
	type: string;

	constructor(x: number, y: number, type: string) {
		this.x = x;
		this.y = y;

		this.openx = 0;
		this.openy = -1;
		this.closedx = 0;
		this.closedy = -1;
		this.maxdrag = 52;
		this.maxaccept = 52;

		this.foundation = false;

		this.cards = [];
		this.type = type;
	}

	onClick() {
		if (!this.cards.length) return false;
		return this.cards[this.cards.length - 1].onClick();
	}

	empty(): boolean {
		return this.cards.length == 0;
	}

	height(): number {
		return this.cards.length;
	}

	accept(cards: PlayingCard[]): boolean {
		return false;
	}

	push(cards: PlayingCard[]) {
		for (var i = 0; i < cards.length; i++) {
			if (cards[i]) this.cards.push(cards[i]);
		}
	}

	pop(amount: number = 1): PlayingCard[] {
		if (this.cards.length < amount) amount = this.cards.length;
		return this.cards.splice(this.cards.length - amount, amount);
	}

	top(amount: number = 1) {
		if (this.cards.length < amount) amount = this.cards.length;
		return this.cards.slice(this.cards.length - amount, this.cards.length);
	}

	shuffle(seed: number): void {
		// magic constants
		var rand = function (max: number) {
			seed = (seed * 214013 + 2531011) & 0x7fffffff;
			return ((seed >> 16) & 0x7fff) % max;
		}
		var i = this.cards.length;
		while (--i) {
			var j = rand(i + 1);
			var tmp = this.cards[i];
			this.cards[i] = this.cards[j];
			this.cards[j] = tmp;
		}
	}

}

export { Stack };