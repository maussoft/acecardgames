import { SolitairePlayer } from "./SolitairePlayer.js";

// A dialog drawn in the page: a dimmed backdrop with a card in the middle that has a title,
// a body and a bar of buttons. Escape or a click on the backdrop cancels it.
export abstract class Dialog {

    protected element: JQuery<HTMLElement>;
    protected box: JQuery<HTMLElement>;
    private closed = false;
    private cancelThen: Function = function () { };
    private cancelValue: any = false;

    protected static click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';

    protected constructor(parent: SolitairePlayer, title: string, body: JQuery<HTMLElement>, buttons: JQuery<HTMLElement>[], then: Function, cancelValue: any = false, wide: boolean = false) {
        var _this = this;
        this.element = $(document.createElement('div'));
        this.box = $(document.createElement('div'));
        if ($('#' + parent.id + ' div.dialog').length) {
            this.closed = true;
            return;
        }
        this.cancelThen = then;
        this.cancelValue = cancelValue;
        this.box.addClass('dlg' + (wide ? ' dlg-wide' : '')).attr({ role: 'dialog', 'aria-modal': 'true' });
        // every dialog has a title bar, like the bar with the buttons at the bottom
        this.box.append($('<div class="dlg-title"></div>').html(title || 'AceCardGames'));
        this.box.append(body.addClass('dlg-body'));
        if (buttons.length) {
            var bar = $('<div class="dlg-foot"></div>');
            for (var i = 0; i < buttons.length; i++) bar.append(buttons[i]);
            this.box.append(bar);
        }
        // clicks inside the card stay there; links must not change the address (the game lives in it)
        this.box.on(Dialog.click, function (e) {
            e.stopPropagation();
            if ($(e.target).closest('a[href="#"]').length) e.preventDefault();
        });
        this.element.addClass('dialog').append(this.box);
        this.element.on(Dialog.click, function (e) {
            if (e.target === _this.element[0]) _this.cancel();
        });
        $(document).on('keydown.dialog', function (e) {
            if (e.key == 'Escape') { _this.cancel(); return false; }
            return true;
        });
        $('#' + parent.id + ' div:first').prepend(this.element);
        var input = this.box.find('input:first');
        if (input.length) {
            input.trigger('focus');
            (input[0] as HTMLInputElement).select();
        } else {
            this.box.find('.dlg-btn.primary, .dlg-btn').first().trigger('focus');
        }
    }

    protected static makeButton(label: string, primary: boolean): JQuery<HTMLElement> {
        return $('<button type="button" class="dlg-btn"></button>').text(label).toggleClass('primary', primary);
    }

    protected cancel(): void {
        this.close(this.cancelThen, this.cancelValue);
    }

    protected close(then: Function, argument: any) {
        if (this.closed) return;
        this.closed = true;
        $(document).off('keydown.dialog');
        this.element.remove();
        then(argument);
    }
}
