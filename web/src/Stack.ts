import { PlayingCard } from "./PlayingCard.js";

class Stack {
	x: number;
	y: number;
	type: string;
	openx: number;
	openy: number;
	closedx: number;
	closedy: number;
	maxdrag: number;
	maxaccept: number;
	foundation: boolean;
	cards: PlayingCard[];

	constructor(data: any) {
		this.x = data.x;
		this.y = data.y;
		this.type = data.type;

		this.openx = this.openx || 0;
		this.openy = this.openy || -1;
		this.closedx = this.closedx || 0;
		this.closedy = this.closedy || -1;
		this.maxdrag = this.maxdrag || 52;
		this.maxaccept = this.maxaccept || 52;

		this.foundation = this.foundation || false;

		if (!data.hasOwnProperty('cards')) {
			data.cards = [];
		}

		this.cards = [];
		for (var i = 0; i < data.cards.length; i++) {
			this.cards[i] = new PlayingCard(data.cards[i]);
		}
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

	pop(amount?: number): PlayingCard[] {
		if (!amount) amount = 1;
		if (this.cards.length < amount) amount = this.cards.length;
		return this.cards.splice(this.cards.length - amount, amount);
	}

	top(amount?: number) {
		if (!amount) amount = 1;
		if (this.cards.length < amount) amount = this.cards.length;
		return this.cards.slice(this.cards.length - amount, this.cards.length);
	}

	shuffle(seed: number) {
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

	serialize(display: boolean): object {
		var cards: object[] = [];
		for (var i = 0; i < this.cards.length; i++) {
			cards[i] = this.cards[i].serialize(display);
		}

		return {
			x: this.x,
			y: this.y,
			type: this.type,
			cards: cards,
			openx: this.openx,
			openy: this.openy,
			closedx: this.closedx,
			closedy: this.closedy,
			maxdrag: this.maxdrag
		}
	}
}

export { Stack };