export class PlayingCard {

	public color: string;
	public suit: string;
	public rank: number;
	public open: boolean;
	// the order in which the game made the card: the same card has the same serial in every
	// replay of a deal (undo and redo replay the moves), also with two decks of equal cards
	public serial: number = 0;

	public constructor(color: string, suit: string, rank: number, open: boolean) {
		this.color = color;
		this.suit = suit;
		this.rank = rank;
		this.open = open;
	}

	public onClick(): boolean {
		if (!this.open) {
			this.open = true;
			return true;
		}
		return false;
	}

}

