import { t } from "../I18n.js";
import { Dialog } from "../Dialog.js";
import { SolitairePlayer } from "../SolitairePlayer.js";

export class PromptDialog extends Dialog {

    input: JQuery<HTMLElement>;

    public constructor(parent: SolitairePlayer, message: string, value: string, then: Function, title: string = '') {
        var input = $('<input class="dlg-input" type="text" inputmode="numeric" autocomplete="off">').val(value) as JQuery<HTMLElement>;
        var form = $('<form></form>').append($('<label class="dlg-label"></label>').html(message)).append(input) as JQuery<HTMLElement>;
        var ok = Dialog.makeButton(t('OK'), true);
        var cancel = Dialog.makeButton(t('Cancel'), false);
        super(parent, title, form, [ok, cancel], then, '');
        var _this = this;
        this.input = input;
        ok.on(Dialog.click, function () { _this.onOk(then); return false; });
        cancel.on(Dialog.click, function () { _this.close(then, ''); return false; });
        form.on('submit', function () { _this.onOk(then); return false; });
    }

    private onOk(then: Function) {
        this.close(then, this.input.val());
    }

}
