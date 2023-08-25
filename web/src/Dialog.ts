import { SolitairePlayer } from "./SolitairePlayer.js";

class Dialog {

    element: HTMLElement;

    constructor(parent: SolitairePlayer, body: HTMLBodyElement, then: Function) {
        var _this = this;
        var zoom = parent.zoom;
        this.element = document.createElement('div');
        if (!document.querySelector(parent.id + ' div.dialog')) return;
        var style = 'position:absolute; width:100%; height:100%; background-color: rgba(0,0,0,0.7); z-index:100; ';
        style += 'color: #8b8; font-weight:bold; font-family: Arial, Helvetica, sans-serif; font-size: ' + (zoom * 28) + 'px;';
        body.setAttribute('style', 'margin: auto; padding: ' + (zoom * 24) + 'px ' + (zoom * 40) + 'px; width:' + (zoom * 800) + 'px; background: #060; color: #8b8;');
        var click = ('ontouchstart' in document.documentElement) ? 'touchend' : 'click';
        body.addEventListener('click', function () { return false; });
        this.element.setAttribute("class", "dialog");
        this.element.setAttribute("style", style);
        this.element.append(body);
        this.element.addEventListener('click', function () { _this.close(then, false); });
        document.querySelector(parent.id + ' div:first').prepend(this.element);
        var input = this.element.querySelector("input:first") as HTMLInputElement;
        if (input) input.focus();
    }

    close(then: Function, argument: any) {
        this.element.remove();
        then(argument);
        window.dispatchEvent(new Event('resize'));
    }
}

export { Dialog };