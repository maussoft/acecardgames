class SolitaireMove {
    action: string;
    stack: number;
    source: number;
    amount: number;
    target: number;

    constructor(str: string) {
        var s = '0123456789abcdefghijklmnopqrstuvwxyz';
        switch (str.charAt(0)) {
            case 'c': this.action = 'click'; this.stack = s.indexOf(str.charAt(1)); break;
            case 'd': this.action = 'doubleClick'; this.stack = s.indexOf(str.charAt(1)); break;
            case 'm': this.action = 'move'; this.source = s.indexOf(str.charAt(2)); this.amount = s.indexOf(str.charAt(1)); this.target = s.indexOf(str.charAt(3))
        };
    }
}

export { SolitaireMove };