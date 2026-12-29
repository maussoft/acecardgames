// Like in cards4win, the cards leave the foundations that they were collected on, one after the
// other: the top card of every foundation, then the cards under them. Each is thrown up and falls
// off the table. A click or a tap ends it.

interface Flyer {
    el: HTMLElement;
    x: number;
    y: number;
    vx: number;
    vy: number;
}

// about how long the cards take to leave, in milliseconds
const partyTime = 3200;

export class WinAnimation {

    private layer: HTMLElement;
    private running = true;
    private then: Function;
    private cards: HTMLImageElement[];

    // cards: the pictures of the cards in the order that they leave
    public constructor(container: HTMLElement, board: HTMLElement, cards: HTMLImageElement[], then: Function) {
        var _this = this;
        this.then = then;
        this.cards = cards;
        var area = container.getBoundingClientRect();
        var table = board.getBoundingClientRect();
        // the cards fly over the table only, not over the menu or the status bar
        var left = table.left - area.left, top = table.top - area.top;
        this.layer = document.createElement('div');
        this.layer.setAttribute('style', 'position:absolute; left:' + left + 'px; top:' + top + 'px; width:' + table.width + 'px; height:' + table.height + 'px; overflow:hidden; z-index:90; cursor:pointer;');
        container.appendChild(this.layer);
        var stop = function (e: Event) {
            e.preventDefault();
            e.stopPropagation();
            _this.stop();
        };
        this.layer.addEventListener('mousedown', stop);
        this.layer.addEventListener('touchstart', stop);
        // the size of a card as it is laid out, without the transforms of the effects
        var w = cards.length ? cards[0].offsetWidth : 0;
        var h = cards.length ? cards[0].offsetHeight : 0;
        var every = partyTime / Math.max(1, cards.length);
        var next = 0;
        var flyers: Flyer[] = [];
        var due = performance.now();
        var last = due;
        var step = function (now: number) {
            if (!_this.running) return;
            var seconds = Math.min(now - last, 50) / 1000;
            last = now;
            while (next < cards.length && now >= due) {
                var img = cards[next];
                var r = img.getBoundingClientRect();
                var el = document.createElement('img');
                el.src = img.src;
                el.setAttribute('style', 'position:absolute; left:0; top:0; width:' + w + 'px; height:' + h + 'px; will-change:transform; pointer-events:none;');
                _this.layer.appendChild(el);
                img.style.visibility = 'hidden';
                var side = Math.random() < 0.5 ? -1 : 1;
                flyers.push({ el: el, x: r.left + (r.width - w) / 2 - table.left, y: r.top + (r.height - h) / 2 - table.top,
                    vx: side * (0.3 + 2.6 * Math.random()) * w, vy: -(2.4 + 2.8 * Math.random()) * h });
                next++;
                due += every;
            }
            flyers = flyers.filter(function (f) {
                f.vy += 13 * h * seconds; // the cards fall
                f.x += f.vx * seconds;
                f.y += f.vy * seconds;
                if (f.y < table.height && f.x > -w && f.x < table.width) {
                    f.el.style.transform = 'translate(' + f.x + 'px,' + f.y + 'px)';
                    return true;
                }
                if (f.el.parentNode) f.el.parentNode.removeChild(f.el);
                return false;
            });
            if (next == cards.length && !flyers.length) {
                _this.stop();
                return;
            }
            window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
    }

    // the cards are back where they were collected
    public stop(): void {
        if (!this.running) return;
        this.running = false;
        for (var i = 0; i < this.cards.length; i++) this.cards[i].style.visibility = '';
        if (this.layer.parentNode) this.layer.parentNode.removeChild(this.layer);
        this.then();
    }
}
