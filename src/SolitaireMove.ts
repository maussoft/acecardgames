export class SolitaireMove {

    public action: string;
    public stack: number;
    public source: number;
    public amount: number;
    public target: number;
    public auto: boolean;

    public constructor(action: string, stack: number = 0, source: number = 0, amount: number = 0, target: number = 0, auto: boolean = false) {
        this.action = action;
        this.stack = stack;
        this.source = source;
        this.amount = amount;
        this.target = target;
        this.auto = auto;
    }

    public static fromString(str: String) {
        var s = '0123456789abcdefghijklmnopqrstuvwxyz';
        var action = 'move';
        var stack = 0;
        var source = 0;
        var amount = 0;
        var target = 0;
        var first = str.charAt(0);
        var auto = first != first.toLowerCase();
        switch (first.toLowerCase()) {
            case 'c': action = 'click'; stack = s.indexOf(str.charAt(1)); break;
            case 'd': action = 'doubleClick'; stack = s.indexOf(str.charAt(1)); break;
            case 'm': action = 'move'; source = s.indexOf(str.charAt(2)); amount = s.indexOf(str.charAt(1)); target = s.indexOf(str.charAt(3)); break;
            default: throw "Unknown game move detected";
        };
        return new SolitaireMove(action, stack, source, amount, target, auto);
    }
}

