// The pictures of the cards. A card is an SVG with many curves, and a browser draws it again whenever it
// moves or changes size: that makes dragging and the animations slow on a phone. So every card is drawn
// once, at the size it has on the screen, to a bitmap, and from then on that bitmap is used.
// Until a bitmap is ready the SVG is shown; a picture that is on the table is swapped when it is done.
// Nothing may flicker: a bitmap is decoded before it is shown and stays decoded, and when the cards get
// another size the old bitmaps are shown (scaled) until the new ones are ready.
export class CardImages {

    private base: string;
    private width = 0;
    private height = 0;
    private generation = 0;
    private urls: { [file: string]: string } = {};
    private pictures: { [file: string]: HTMLImageElement } = {};
    private old: { [file: string]: string } = {};
    private oldPictures: { [file: string]: HTMLImageElement } = {};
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
        return this.old[file] || this.svg(file);
    }

    // draw these cards in advance, one after the other, so they are ready before they are needed
    public preload(files: string[], w: number, h: number): void {
        this.size(w, h);
        for (var i = 0; i < files.length; i++) this.request(files[i]);
    }

    private svg(file: string): string {
        return this.base + file + '.svg';
    }

    // The bitmaps are for one size. A bitmap that is too large is scaled down without being seen, so
    // cards that get smaller, down to half their size (like when the address bar of a phone comes and
    // goes, or the phone is turned), keep them. When the cards get larger they are drawn again.
    private size(w: number, h: number): void {
        var ratio = Math.min(window.devicePixelRatio || 1, 3);
        var width = Math.round(w * ratio), height = Math.round(h * ratio);
        if (width == this.width && height == this.height) return;
        if (this.width && width <= this.width && width >= this.width * 0.5) return;
        // the bitmaps of the last size are shown until the new ones are there
        this.forget(this.old);
        for (var file in this.urls) {
            this.old[file] = this.urls[file];
            this.oldPictures[file] = this.pictures[file];
        }
        this.generation++;
        this.width = width;
        this.height = height;
        this.urls = {};
        this.pictures = {};
        this.queued = {};
        this.queue = [];
    }

    private forget(urls: { [file: string]: string }): void {
        for (var file in urls) URL.revokeObjectURL(urls[file]);
        this.old = {};
        this.oldPictures = {};
    }

    private request(file: string): void {
        if (this.broken || this.urls[file] || this.queued[file] || !this.width) return;
        this.queued[file] = true;
        this.queue.push(file);
        this.next();
    }

    private next(): void {
        var _this = this;
        if (this.busy) return;
        if (!this.queue.length) {
            // every card has its new bitmap: the old ones are no longer on the table
            var left = false;
            for (var file in this.old) if (!this.urls[file]) left = true;
            if (!left) this.forget(this.old);
            return;
        }
        this.busy = true;
        var next = this.queue.shift() as string;
        this.draw(next, function () {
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
        var generation = this.generation, width = this.width, height = this.height;
        var sized = text.replace(/<svg\b[^>]*>/, function (tag) {
            return tag.replace(/\s(width|height)="[^"]*"/g, '').replace('<svg', '<svg width="' + width + '" height="' + height + '" preserveAspectRatio="none"');
        });
        var source = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
        var img = new Image();
        var finish = function () { URL.revokeObjectURL(source); done(); };
        img.onload = function () {
            if (generation != _this.generation) { finish(); return; }
            try {
                var canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                var ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob(function (blob) {
                    if (!blob || generation != _this.generation) { finish(); return; }
                    _this.ready(file, URL.createObjectURL(blob), generation, finish);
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

    // a bitmap is only used once it is decoded, and the picture is kept so that it stays decoded:
    // then a card that is drawn again (after every move) shows at once
    private ready(file: string, url: string, generation: number, done: () => void): void {
        var _this = this;
        var picture = new Image();
        var used = false;
        var use = function () {
            if (used) return;
            used = true;
            if (generation != _this.generation) { URL.revokeObjectURL(url); done(); return; }
            _this.urls[file] = url;
            _this.pictures[file] = picture;
            _this.swap(file, url);
            done();
        };
        picture.onload = function () {
            var p = (picture as any).decode ? (picture as any).decode() : null;
            if (p && p.then) p.then(use, use); else use();
            // a decode that does not finish must not stop the other cards
            setTimeout(use, 150);
        };
        picture.onerror = function () { URL.revokeObjectURL(url); done(); };
        picture.src = url;
    }

    // the pictures of this card that are on the table now
    private swap(file: string, url: string): void {
        var imgs = document.querySelectorAll('img[data-card="' + file + '"]');
        for (var i = 0; i < imgs.length; i++) {
            var img = imgs[i] as HTMLImageElement;
            if (img.getAttribute('src') != url) img.setAttribute('src', url);
        }
    }
}
