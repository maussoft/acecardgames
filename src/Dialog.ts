import { SolitairePlayer } from "./SolitairePlayer.js";

abstract class Dialog {

    protected element: JQuery<HTMLElement>;

    protected constructor(parent: SolitairePlayer, body: JQuery<HTMLElement>, then: Function) {
        var zoom = parent.zoom;
        this.element = $(document.createElement('div'));
        if ($('#' + parent.id + ' div.dialog').length) return;
        var style = 'position:absolute; width:100%; height:100%; background-color: rgba(0,0,0,0.7); z-index:100; ';
        style += 'color: #8b8; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: ' + (zoom * 28) + 'px;';
        body.attr("style", 'margin: auto; padding: ' + (zoom * 24) + 'px ' + (zoom * 40) + 'px; width:' + (zoom * 800) + 'px; background: #060; color: #8b8;');
        var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
        body.on(click, function () { return false; });
        this.element.attr("class", "dialog").attr("style", style).append(body);
        this.element.on(click, this.close.bind(this, then, false));
        $('#' + parent.id + ' div:first').prepend(this.element);
        var input = this.element.find("input:first");
        if (input.length) input.focus();
    }

    protected close(then: Function, argument: any) {
        this.element.remove();
        then(argument);
        window.dispatchEvent(new Event('resize'));
    }
}

export { Dialog };