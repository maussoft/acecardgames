import { Dialog } from "../Dialog.js";
import { SolitairePlayer } from "../SolitairePlayer.js";

class PromptDialog extends Dialog {

    input: JQuery<HTMLInputElement>;

    public constructor(parent: SolitairePlayer, message: string, value: string, then: Function) {
        var zoom = parent.zoom;
        var style = 'margin-left:' + (zoom * 10) + 'px; color: #333; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: ' + (zoom * 28) + 'px; border: ' + (zoom * 2) + 'px solid silver;';
        var input = $(document.createElement('input')).attr('style', style + ' width:' + (zoom * 150) + 'px;').val(value);
        var label = $(document.createElement('label')).html(message)
        var ok = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 100) + 'px; background-color: silver; -webkit-appearance: none;').val("Ok");
        var cancel = $(document.createElement('input')).attr('type', 'button').attr('style', style + ' width:' + (zoom * 130) + 'px; background-color: silver; -webkit-appearance: none;').val("Cancel");
        var form = $(document.createElement('form')).append(label).append(input).append(ok).append(cancel) as JQuery<HTMLElement>;
        var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
        super(parent, form, then);
        this.input = input;
        ok.on(click, this.onOk.bind(this, then));
        cancel.on(click, this.close.bind(this, then, ''));
        form.on("submit", this.onOk.bind(this, then));
    }

    private onOk(then: Function) {
        this.close(then, this.input.val());
    }

}

export { PromptDialog };