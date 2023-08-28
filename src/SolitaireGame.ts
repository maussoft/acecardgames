import { Stack } from "./Stack.js";
import { PlayingCard } from "./PlayingCard.js";
import { SolitaireMove } from "./SolitaireMove.js";

abstract class SolitaireGame {

	public type: string;
	public number: number;
	public moves: SolitaireMove[];
	public won: boolean;
	public decks: number;
	public suites: number;

	protected stacks: Stack[] = [];
	protected indices: {
		[type: string]: number[];
	}

	public constructor(type: string, number: number, moves: SolitaireMove[]) {
		this.type = type;
		this.number = number;
		this.stacks = this.getStackLayout();
		this.indices = {};
		for (var i = 0; i < this.stacks.length; i++) {
			var stack = this.stacks[i];
			if (!this.indices[stack.type]) {
				this.indices[stack.type] = [];
			}
			this.indices[stack.type].push(i);

		}
		this.decks = 1;
		this.suites = 4;
		this.moves = [];
		this.won = false;
		this.onStartup();
		this.onTurn();
		for (var i = 0; i < moves.length; i++) {
			this.move(moves[i]);
		}
	}

	protected abstract getStackLayout(): Stack[];

	protected abstract onStartup(): void;

	protected onTurn(): void {
		// do nothing
	}

	protected onClick(stack: number): boolean {
		return this.stacks[stack].onClick();
	}

	protected onDoubleClick(stack: number): boolean {
		// implement later
		return false;
	}

	protected onMove(source: number, amount: number, target: number): boolean {
		if (this.stacks[target].accept(this.stacks[source].top(amount))) {
			this.stacks[target].push(this.stacks[source].pop(amount));
			return true;
		}
		return false;
	}

	public isWon(): boolean {
		var count = 0;
		for (var i = 0; i < this.stacks.length; i++) {
			if (this.stacks[i].foundation) {
				count += this.stacks[i].cards.length;
			}
		}
		return count == this.decks * 52;
	}

	protected createCards(stack: number): void {
		var cards: PlayingCard[] = [];
		for (var i = 0; i < 52; i++) {
			var color = (i % this.suites == 1 || i % this.suites == 2) ? 'red' : 'black';
			var suit = ['clubs', 'diamonds', 'hearts', 'spades'][i % this.suites];
			var rank = Math.floor(i / 4) + 1;
			var open = false;
			cards[i] = new PlayingCard(color, suit, rank, open);
		}
		this.stacks[stack].push(cards);
	}

	public getTitle(): string {
		var humanize = function (s: string): string {
			var w = s.split('-');
			for (var i = 0; i < w.length; i++) {
				w[i] = w[i].charAt(0).toUpperCase() + w[i].slice(1);
			}
			return w.join(' ');
		}
		return humanize(this.type);
	}

	public getStacks(): Stack[] {
		return this.stacks;
	}

	public move(move: SolitaireMove): boolean {
		var hasChanged = false;
		switch (move.action) {
			case 'click': hasChanged = this.onClick(move.stack); break;
			case 'doubleClick': hasChanged = this.onDoubleClick(move.stack); break;
			case 'move': hasChanged = this.onMove(move.source, move.amount, move.target); break;
		}
		if (hasChanged) {
			this.onTurn();
			this.moves.push(move);
			this.won = this.isWon();
		}
		return hasChanged;
	}

	public toHashString(): string {
		var s = '0123456789abcdefghijklmnopqrstuvwxyz';
		var str = this.type + '_' + this.number;
		for (var i = 0; i < this.moves.length; i++) {
			str += (i == 0 ? ':' : ',');
			var data = this.moves[i];
			str += data.action.charAt(0);
			switch (data.action) {
				case 'click': str += s.charAt(data.stack); break;
				case 'doubleClick': str += s.charAt(data.stack); break;
				case 'move': str += s.charAt(data.amount) + s.charAt(data.source) + s.charAt(data.target); break;
			}
		}
		return str;
	}

}

export { SolitaireGame };