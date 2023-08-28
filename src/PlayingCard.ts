class PlayingCard {

	public color: string;
	public suit: string;
	public rank: number;
	public open: boolean;

	public constructor(color: string, suit: string, rank: number, open: boolean) {
		this.color = color;
		this.suit = suit;
		this.rank = rank;
		this.open = open;
	}

	onClick() {
		if (!this.open) {
			this.open = true;
			return true;
		}
		return false;
	}

}

export { PlayingCard };