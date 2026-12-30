import { Dialog } from "../Dialog.js";
import { t } from "../I18n.js";
import { SolitairePlayer } from "../SolitairePlayer.js";

export class ConfirmDialog extends Dialog {

    public constructor(parent: SolitairePlayer, message: string, then: Function, title: string = '', okLabel: string = t('OK'), cancelLabel: string = t('Cancel')) {
        var body = $('<div></div>').html(message);
        var ok = Dialog.makeButton(okLabel, true);
        var cancel = Dialog.makeButton(cancelLabel, false);
        super(parent, title, body, [ok, cancel], then, false);
        var _this = this;
        ok.on(Dialog.click, function () { _this.close(then, true); return false; });
        cancel.on(Dialog.click, function () { _this.close(then, false); return false; });
    }

}
