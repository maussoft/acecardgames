import { t } from "../I18n.js";
import { Dialog } from "../Dialog.js";
import { SolitairePlayer } from "../SolitairePlayer.js";

export class AlertDialog extends Dialog {

	public constructor(parent: SolitairePlayer, message: string, then: Function, title: string = '', okLabel: string = t('OK')) {
		var body = $('<div></div>').html(message);
		var ok = Dialog.makeButton(okLabel, true);
		super(parent, title, body, [ok], then, true);
		var _this = this;
		ok.on(Dialog.click, function () { _this.close(then, true); return false; });
	}

}
