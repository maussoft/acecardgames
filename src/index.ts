import { SolitairePlayer } from './SolitairePlayer.js'

$(function () {

    var game: string = $('#game').data("game");
    var returnUrl: string = $('#game').data("return-url");
    var sprites: string = $('#game').data("sprites");
    var svgDoc = (document.getElementById(sprites) as HTMLObjectElement).contentDocument as Document;
    $('#' + sprites).replaceWith(svgDoc.getElementsByTagNameNS('http://www.w3.org/2000/svg', 'svg')[0].outerHTML);
    new SolitairePlayer('game', game, returnUrl);
});
$(document).on('touchmove', function (evt) {
    evt.preventDefault();
});