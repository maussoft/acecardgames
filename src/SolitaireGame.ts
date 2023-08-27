import { Stack } from "./Stack.js";
import { PlayingCard } from "./PlayingCard.js";

import { DeckStack } from "./Stacks/DeckStack.js";
import { WasteStack } from "./Stacks/WasteStack.js";
import { AceStack } from "./Stacks/AceStack.js";
import { KingStack } from "./Stacks/KingStack.js";
import { FreeStack } from "./Stacks/FreeStack.js";
import { FreeKingStack } from "./Stacks/FreeKingStack.js";
import { BakersDozenStack } from "./Stacks/BakersDozenStack.js";
import { YukonKingStack } from "./Stacks/YukonKingStack.js";
import { GolfWasteStack } from "./Stacks/GolfWasteStack.js";
import { GolfStack } from "./Stacks/GolfStack.js";
import { EightOffStack } from "./Stacks/EightOffStack.js";
import { FortressStack } from "./Stacks/FortressStack.js";
import { SpiderAceStack } from "./Stacks/SpiderAceStack.js";
import { SpiderStack } from "./Stacks/SpiderStack.js";

class SolitaireGame {

	type: string;
	number: number;
	title: string;
	decks: number;
	suites: number;

	stacks: Stack[] = [];
	indices: {
		[type: string]: number[];
	};

	constructor(data: any, decks = 1, suites = 4) {
		this.type = data.type;

		this.number = data.number;

		var humanize = function (s: string) {
			var w = s.split('-');
			for (var i = 0; i < w.length; i++) {
				w[i] = w[i].charAt(0).toUpperCase() + w[i].slice(1);
			}
			return w.join(' ');
		}
		this.title = humanize(this.type);

		var startup = false;

		if (!data.hasOwnProperty('stacks')) {
			data.stacks = this.getStacksData();
			startup = true;
		}

		var stackTypes: { [name: string]: any } = {
			'deck': DeckStack,
			'waste': WasteStack,
			'ace': AceStack,
			'king': KingStack,
			'free': FreeStack,
			'free-king': FreeKingStack,
			'bakers-dozen': BakersDozenStack,
			'yukon-king': YukonKingStack,
			'golf-waste': GolfWasteStack,
			'golf': GolfStack,
			'eight-off': EightOffStack,
			'fortress': FortressStack,
			'spider-ace': SpiderAceStack,
			'spider': SpiderStack
		};
		this.stacks = [];
		this.indices = {};
		for (var i = 0; i < data.stacks.length; i++) {
			var stack = data.stacks[i];
			if (stackTypes[stack.type]) {
				this.stacks[i] = new stackTypes[stack.type](stack);
				if (!this.indices[stack.type]) {
					this.indices[stack.type] = [];
				}
				this.indices[stack.type].push(i);
			}
		}
		this.decks = decks;
		this.suites = suites;
		if (startup) this.onStartup();
	}

	getStacksData(): object {
		// implement later
		return {}
	};

	onStartup(): void {
		// implement later
	};

	onTurn(): void {
		// implement later
	};

	onClick(stack: number): boolean {
		return this.stacks[stack].onClick();
	};

	onDoubleClick(stack: number): boolean {
		// implement later
		return false;
	};

	onMove(source: number, amount: number, target: number) {
		if (this.stacks[target].accept(this.stacks[source].top(amount))) {
			this.stacks[target].push(this.stacks[source].pop(amount));
			return true;
		}
		return false;
	};

	isWon() {
		var count = 0;
		for (var i = 0; i < this.stacks.length; i++) {
			if (this.stacks[i].foundation) {
				count += this.stacks[i].cards.length;
			}
		}
		return count == this.decks * 52;
	};

	createCards(stack: number) {
		var cards: PlayingCard[] = [];
		for (var i = 0; i < 52; i++) {
			var card = {
				color: (i % this.suites == 1 || i % this.suites == 2) ? 'red' : 'black',
				suit: ['clubs', 'diamonds', 'hearts', 'spades'][i % this.suites],
				rank: Math.floor(i / 4) + 1,
				open: false
			};
			cards[i] = new PlayingCard(card);
		}
		this.stacks[stack].push(cards);
	};

	serialize(display: boolean) {
		var stacks: object[] = [];
		for (var i = 0; i < this.stacks.length; i++) {
			stacks[i] = this.stacks[i].serialize(display);
		}

		return {
			type: this.type,
			number: this.number,
			title: this.title,
			won: this.isWon(),
			stacks: stacks
		};
	};
}

export { SolitaireGame };