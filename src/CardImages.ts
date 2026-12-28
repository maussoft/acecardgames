// The pictures of the cards. A card is an SVG with many curves, and a browser draws it again whenever it
// moves or changes size: that makes dragging and the animations slow on a phone. So every card is drawn
// once, at the size it has on the screen, to a bitmap, and from then on that bitmap is used.
// Until a bitmap is ready the SVG is shown; a picture that is on the table is swapped when it is done.
export class CardImages {

    private base: string;
    private key = '';
    private width = 0;
    private height = 0;
    private urls: { [file: string]: string } = {};
    private queued: { [file: string]: boolean } = {};
    private queue: string[] = [];
    private busy = false;
    private broken = false;
    private texts: { [file: string]: string } = {};

    public constructor(base: string) {
        this.base = base;
    }

    // the address of the picture of a card that is w by h pixels on the screen
    public url(file: string, w: number, h: number): string {
        this.size(w, h);
        if (this.urls[file]) return this.urls[file];
        this.request(file);
        return this.svg(file);
    }

    // draw these cards in advance, one after the other, so they are ready before they are needed
    public preload(files: string[], w: number, h: number): void {
        this.size(w, h);
        for (var i = 0; i < files.length; i++) this.request(files[i]);
    }

    private svg(file: string): string {
        return this.base + file + '.svg';
    }

    // the bitmaps are for one size: when the cards get another size they are drawn again
    private size(w: number, h: number): void {
        var ratio = Math.min(window.devicePixelRatio || 1, 3);
        var width = Math.round(w * ratio), height = Math.round(h * ratio);
        var key = width + 'x' + height;
        if (key == this.key) return;
        for (var file in this.urls) URL.revokeObjectURL(this.urls[file]);
        this.key = key;
        this.width = width;
        this.height = height;
        this.urls = {};
        this.queued = {};
        this.queue = [];
    }

    private request(file: string): void {
        if (this.broken || this.urls[file] || this.queued[file] || !this.width) return;
        this.queued[file] = true;
        this.queue.push(file);
        this.next();
    }

    private next(): void {
        var _this = this;
        if (this.busy || !this.queue.length) return;
        this.busy = true;
        var file = this.queue.shift() as string;
        this.draw(file, function () {
            _this.busy = false;
            // leave the browser time for the game between two cards
            setTimeout(function () { _this.next(); }, 0);
        });
    }

    // The cards have no size of their own (width="100%"), and then Firefox draws nothing on a canvas and
    // Safari draws a small picture that it stretches. So the SVG gets the size of the bitmap first.
    private draw(file: string, done: () => void): void {
        var _this = this;
        this.load(file, function (text: string | null) {
            if (text === null) { done(); return; }
            _this.render(file, text, done);
        });
    }

    private load(file: string, then: (text: string | null) => void): void {
        var _this = this;
        if (this.texts[file]) { then(this.texts[file]); return; }
        var xhr = new XMLHttpRequest();
        xhr.open('GET', this.svg(file));
        xhr.onload = function () {
            if (xhr.status != 200 && xhr.status != 0) { then(null); return; }
            _this.texts[file] = xhr.responseText;
            then(xhr.responseText);
        };
        xhr.onerror = function () { then(null); };
        xhr.send();
    }

    private render(file: string, text: string, done: () => void): void {
        var _this = this;
        var key = this.key, width = this.width, height = this.height;
        var sized = text.replace(/<svg\b[^>]*>/, function (tag) {
            return tag.replace(/\s(width|height)="[^"]*"/g, '').replace('<svg', '<svg width="' + width + '" height="' + height + '" preserveAspectRatio="none"');
        });
        var source = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
        var img = new Image();
        var finish = function () { URL.revokeObjectURL(source); done(); };
        img.onload = function () {
            if (key != _this.key) { finish(); return; }
            try {
                var canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                var ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob(function (blob) {
                    if (blob && key == _this.key) {
                        var url = URL.createObjectURL(blob);
                        _this.urls[file] = url;
                        _this.swap(file, url);
                    }
                    finish();
                }, 'image/png');
            } catch (e) {
                // a browser that does not allow this keeps the SVG pictures
                _this.broken = true;
                finish();
            }
        };
        img.onerror = function () { finish(); };
        img.src = source;
    }

    // the pictures of this card that are on the table now
    private swap(file: string, url: string): void {
        var svg = this.svg(file);
        var imgs = document.querySelectorAll('img[data-card="' + file + '"]');
        for (var i = 0; i < imgs.length; i++) {
            var img = imgs[i] as HTMLImageElement;
            if (img.getAttribute('src') == svg) img.setAttribute('src', url);
        }
    }
}
