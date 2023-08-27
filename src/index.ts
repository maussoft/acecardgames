import { SolitairePlayer } from './SolitairePlayer.js'

$(function () {
    var game: string = $('#game').data("game");
    var returnUrl: string = $('#game').data("return-url");
    new SolitairePlayer('game', game, returnUrl);
});
$(document).on('touchmove', function (evt) {
    evt.preventDefault();
});