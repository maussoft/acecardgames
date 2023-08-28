import { Dialog } from "../Dialog.js";
import { SolitairePlayer } from "../SolitairePlayer.js";

class ConfirmDialog extends Dialog {

    public constructor(parent: SolitairePlayer, message: string, then: Function) {
        var zoom = parent.zoom;
        var style = 'margin-left:' + (zoom * 10) + 'px; color: #333; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: ' + (zoom * 28) + 'px; border: ' + (zoom * 2) + 'px solid silver;';
        var label = $(document.createElement('label')).html(message + ' &nbsp;');
        var ok = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 100) + 'px; background-color: silver; -webkit-appearance: none;').val("Ok");
        var cancel = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 130) + 'px; background-color: silver; -webkit-appearance: none;').val("Cancel");
        var form = $(document.createElement('form')).append(label).append(ok).append(cancel) as JQuery<HTMLElement>;
        var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
        super(parent, form, then);
        ok.on(click, this.close.bind(this, then, true));
        cancel.on(click, this.close.bind(this, then, false));
        form.on("submit", this.close.bind(this, then, true));
    }

}

export { ConfirmDialog };