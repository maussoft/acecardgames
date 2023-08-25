class PlayingCard {

	color: string;
	suit: string;
	rank: number;
	open: boolean;

	constructor(data: any) {
		this.color = data.color;
		this.suit = data.suit;
		this.rank = data.rank;
		this.open = data.open;
	}

	onClick() {
		if (!this.open) {
			this.open = true;
			return true;
		}
		return false;
	}

	serialize(display: boolean): object {
		if (display) {
			if (!this.open) {
				return {}
			} else {
				return {
					color: this.color,
					suit: this.suit,
					rank: this.rank,
				}
			}
		}
		return {
			color: this.color,
			suit: this.suit,
			rank: this.rank,
			open: this.open
		};
	}
}

export { PlayingCard };