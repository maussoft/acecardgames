import { PlayingCard } from "./PlayingCard.js";

export abstract class Stack {

	public x: number;
	public y: number;
	public openx: number;
	public openy: number;
	public closedx: number;
	public closedy: number;
	public maxdrag: number;
	public maxaccept: number;
	public foundation: boolean;
	// closed cards lie in piles of `bundle` cards, each pile `bundlex` to the right of the one before (0: one pile)
	public bundle: number;
	public bundlex: number;
	public cards: PlayingCard[];
	public type: string;

	public constructor(x: number, y: number, type: string) {
		this.x = x;
		this.y = y;

		this.openx = 0;
		this.openy = -1;
		this.closedx = 0;
		this.closedy = -1;
		this.maxdrag = 52;
		this.maxaccept = 52;

		this.foundation = false;
		this.bundle = 0;
		this.bundlex = 0;

		this.cards = [];
		this.type = type;
	}

	public onClick(): boolean {
		if (!this.cards.length) return false;
		return this.cards[this.cards.length - 1].onClick();
	}

	public empty(): boolean {
		return this.cards.length == 0;
	}

	public height(): number {
		return this.cards.length;
	}

	public accept(cards: PlayingCard[]): boolean {
		return false;
	}

	public push(cards: PlayingCard[]) {
		for (var i = 0; i < cards.length; i++) {
			if (cards[i]) this.cards.push(cards[i]);
		}
	}

	public pop(amount: number = 1): PlayingCard[] {
		if (this.cards.length < amount) amount = this.cards.length;
		return this.cards.splice(this.cards.length - amount, amount);
	}

	public top(amount: number = 1) {
		if (this.cards.length < amount) amount = this.cards.length;
		return this.cards.slice(this.cards.length - amount, this.cards.length);
	}

	public shuffle(seed: number): void {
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

