import { SolitairePlayer } from './SolitairePlayer.js'

$(function () {
    var game: string = $('#game').data("game");
    var returnUrl: string = $('#game').data("return-url");
    var sprites: string = $('#game').data("sprites");
    var svg = document.getElementById(sprites) as HTMLObjectElement;
    svg.addEventListener("load", function () {
        var svgDoc = svg.contentDocument as Document;
        $('#' + sprites).replaceWith(svgDoc.getElementsByTagNameNS('http://www.w3.org/2000/svg', 'svg')[0].outerHTML);
        new SolitairePlayer('game', game, returnUrl);
    }, false);
});
$(document).on('touchmove', function (evt) {
    evt.preventDefault();
});