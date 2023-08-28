import { Stack } from "../Stack.js";
import { AceStack } from "../Stacks/AceStack.js";
import { YukonKingStack } from "../Stacks/YukonKingStack.js";
import { SolitaireGame } from "../SolitaireGame.js";

export class Yukon extends SolitaireGame {

	protected getStackLayout(): Stack[] {
		return [
			new AceStack(1.5, 0),
			new AceStack(2.5, 0),
			new AceStack(3.5, 0),
			new AceStack(4.5, 0),
			new YukonKingStack(0, 1),
			new YukonKingStack(1, 1),
			new YukonKingStack(2, 1),
			new YukonKingStack(3, 1),
			new YukonKingStack(4, 1),
			new YukonKingStack(5, 1),
			new YukonKingStack(6, 1),
		];
	}

	public onStartup(): void {
		var deck = this.indices['ace'][0];
		var kings = this.indices['yukon-king'];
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
		for (var i = 1; i < kings.length; i++) {
			var stack = kings[i];
			for (var c = 0; c < 4; c++) {
				this.stacks[stack].push(this.stacks[deck].pop());
				this.stacks[stack].onClick();
			}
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

