import { Dialog } from "../Dialog.js";
import { SolitairePlayer } from "../SolitairePlayer.js";

// A dialog with a title, any html and buttons. Elements with a data-action attribute
// call the matching handler; a handler that returns true keeps the dialog open.
export class PanelDialog extends Dialog {

    public body: JQuery<HTMLElement>;
    private then: Function;

    public constructor(parent: SolitairePlayer, title: string, html: string, handlers: { [action: string]: (el: JQuery<HTMLElement>) => boolean | void }, then: Function = function () { }) {
        var zoom = parent.zoom;
        var body = $(document.createElement('div'));
        body.html('<div style="margin-bottom:' + (zoom * 16) + 'px;">' + title + '</div><div class="panel-content">' + html + '</div>');
        var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
        super(parent, body, then);
        this.body = body;
        this.then = then;
        var width = Math.min(window.innerWidth * 0.95, Math.max(zoom * 800, window.innerWidth * 0.6));
        body.css({ 'width': width + 'px', 'max-height': (window.innerHeight * 0.85) + 'px', 'overflow-y': 'auto', 'margin-top': (window.innerHeight * 0.05) + 'px', 'box-sizing': 'border-box' });
        var _this = this;
        body.on(click, '[data-action]', function (e) {
            var el = $(e.currentTarget);
            var action = el.attr('data-action') as string;
            if (action == 'close') {
                _this.dismiss();
                return false;
            }
            var handler = handlers[action];
            if (handler && !handler(el)) _this.dismiss();
            return false;
        });
    }

    public dismiss(): void {
        this.close(this.then, false);
    }

    public static button(label: string, action: string, value: string = '', title: string = ''): string {
        return '<a href="#" class="dlg-button" data-action="' + action + '" data-value="' + value + '" title="' + title + '">' + label + '</a>';
    }
}
