import { Dialog } from "../Dialog.js";
import { SolitairePlayer } from "../SolitairePlayer.js";

// A dialog with a title, any html and buttons. Elements with a data-action attribute
// call the matching handler; a handler that returns true keeps the dialog open.
// The buttons in a <div class="dlg-actions"> of the html go to the bar at the bottom right,
// like the buttons of every other dialog.
export class PanelDialog extends Dialog {

    public body: JQuery<HTMLElement>;
    private then: Function;
    private foot: JQuery<HTMLElement>;

    public constructor(parent: SolitairePlayer, title: string, html: string, handlers: { [action: string]: (el: JQuery<HTMLElement>) => boolean | void }, then: Function = function () { }, wide: boolean = true) {
        var body = $('<div><div class="panel-content"></div></div>');
        var foot = $('<div class="dlg-actions"></div>');
        super(parent, title, body, [foot], then, false, wide);
        this.body = body;
        this.foot = foot;
        this.then = then;
        this.setContent(html);
        var _this = this;
        this.box.on(Dialog.click, '[data-action]', function (e) {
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

    // replace the content; its action buttons move to the bar at the bottom
    public setContent(html: string): void {
        var content = this.body.find('.panel-content');
        content.html(html);
        var actions = content.find('.dlg-actions');
        this.foot.empty().append(actions.children());
        actions.remove();
        this.foot.parent().toggle(this.foot.children().length > 0);
    }

    public dismiss(): void {
        this.close(this.then, false);
    }

    public static button(label: string, action: string, value: string = '', title: string = ''): string {
        return '<a href="#" class="dlg-button" data-action="' + action + '" data-value="' + value + '" title="' + title + '">' + label + '</a>';
    }

    // the main button of a dialog
    public static primary(label: string, action: string, value: string = ''): string {
        return '<a href="#" class="dlg-button on" data-action="' + action + '" data-value="' + value + '">' + label + '</a>';
    }

    public static actions(buttons: string): string {
        return '<div class="dlg-actions">' + buttons + '</div>';
    }
}
