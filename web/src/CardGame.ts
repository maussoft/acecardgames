import { SolitaireMove } from "./SolitaireMove.js";
import { SolitaireGame } from "./SolitaireGame.js";

import { Klondike } from "./Games/Klondike.js";
import { FreeCell } from "./Games/FreeCell.js";
import { BakersDozen } from "./Games/BakersDozen.js";
import { Yukon } from "./Games/Yukon.js";
import { Carpet } from "./Games/Carpet.js";
import { PasSeul } from "./Games/PasSeul.js";
import { Golf } from "./Games/Golf.js";
import { EightOff } from "./Games/EightOff.js";
import { Fortress } from "./Games/Fortress.js";
import { SpiderFourSuits } from "./Games/SpiderFourSuits.js";
import { SpiderTwoSuits } from "./Games/SpiderTwoSuits.js";
import { SpiderOneSuit } from "./Games/SpiderOneSuit.js";

class CardGame {

	type: string;
	number: number;

	// use exclamation mark to override initialization in 'restart' function instead of constructor
	moves!: SolitaireMove[];
	solitaire!: SolitaireGame;

	constructor(str: string) {
		var parts = str.split(':');
		var parts2 = parts[0].split('_');
		this.type = parts2[0];
		if (parts2.length > 1) {
			this.number = parseInt(parts2[1]);
		} else {
			this.number = Math.floor(Math.random() * 1000000);
		}
		if (parts.length > 1) {
			var moves = parts[1].split(',');
			for (var i = 0; i < moves.length; i++) {
				this.moves[i] = new SolitaireMove(moves[i]);
			}
		} else {
			this.moves = [];
		}
		this.restart(this.moves);
	}

	restart(moves: SolitaireMove[]): void {
		var data = { type: this.type, number: this.number };
		var gameTypes: { [name: string]: any } = {
			'klondike': Klondike,
			'free-cell': FreeCell,
			'bakers-dozen': BakersDozen,
			'yukon': Yukon,
			'carpet': Carpet,
			'pas-seul': PasSeul,
			'golf': Golf,
			'eight-off': EightOff,
			'fortress': Fortress,
			'spider-four-suits': SpiderFourSuits,
			'spider-two-suits': SpiderTwoSuits,
			'spider-one-suit': SpiderOneSuit,
		};
		this.solitaire = new gameTypes[this.type](data);
		this.moves = [];
		this.solitaire.onTurn();
		for (var i = 0; i < moves.length; i++) {
			this.move(moves[i]);
		}
	}

	undo(): boolean {
		this.restart(this.moves.slice(0, -1));
		return true;
	}

	move(data: SolitaireMove): boolean {
		var result = false;
		switch (data.action) {
			case 'click': result = this.solitaire.onClick(data.stack); break;
			case 'doubleClick': result = this.solitaire.onDoubleClick(data.stack); break;
			case 'move': result = this.solitaire.onMove(data.source, data.amount, data.target); break;
			case 'undo': result = this.undo();
		}
		if (result && data.action != 'undo') {
			this.solitaire.onTurn();
			this.moves.push(data);
		}
		return result;
	};

	save(): string {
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

	serialize() {
		return this.solitaire.serialize(true);
	};
}

export { CardGame };