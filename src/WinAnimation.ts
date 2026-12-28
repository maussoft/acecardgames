// The cards bounce off the foundations and leave a trail, drawn flat on a canvas.

interface Flyer {
    img: HTMLImageElement;
    x: number;
    y: number;
    vx: number;
    vy: number;
}

export interface FlyingCard {
    src: string;
    x: number;
    y: number;
    w: number;
    h: number;
}

export class WinAnimation {

    private canvas: HTMLCanvasElement;
    private running = true;
    private then: Function;
    private timer: ReturnType<typeof setTimeout>;

    public constructor(container: HTMLElement, cards: FlyingCard[], seconds: number, then: Function) {
        var _this = this;
        this.then = then;
        this.canvas = document.createElement('canvas');
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.canvas.setAttribute('style', 'position:absolute; left:0; top:0; z-index:90; cursor:pointer;');
        container.appendChild(this.canvas);
        var stop = function (e: Event) {
            e.preventDefault();
            e.stopPropagation();
            _this.stop();
        };
        this.canvas.addEventListener('mousedown', stop);
        this.canvas.addEventListener('touchstart', stop);
        var ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D;
        var floor = this.canvas.height;
        var queue = cards.slice();
        var flyers: Flyer[] = [];
        var w = cards.length ? cards[0].w : 0;
        var h = cards.length ? cards[0].h : 0;
        var frame = 0;
        var step = function () {
            if (!_this.running) return;
            if (frame % 12 == 0 && queue.length) {
                var c = queue.pop() as FlyingCard;
                var img = new Image();
                img.src = c.src;
                var speed = 3 + Math.random() * 5;
                flyers.push({ img: img, x: c.x, y: c.y, vx: Math.random() < 0.5 ? -speed : speed, vy: -Math.random() * 8 });
            }
            for (var i = 0; i < flyers.length; i++) {
                var f = flyers[i];
                f.vy += 0.6;
                f.x += f.vx;
                f.y += f.vy;
                if (f.y + h > floor) {
                    f.y = floor - h;
                    f.vy = -f.vy * 0.75;
                }
                if (f.img.complete) ctx.drawImage(f.img, f.x, f.y, w, h);
            }
            flyers = flyers.filter(function (f) { return f.x + w > 0 && f.x < _this.canvas.width; });
            frame++;
            if (!queue.length && !flyers.length) {
                _this.stop();
                return;
            }
            window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
        this.timer = setTimeout(function () { _this.stop(); }, seconds * 1000);
    }

    public stop(): void {
        if (!this.running) return;
        this.running = false;
        clearTimeout(this.timer);
        if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
        this.then();
    }
}
