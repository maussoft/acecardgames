import { SolitairePlayer } from './SolitairePlayer.js'

$(function () {
    var game: string = $('#game').data("game");
    var returnUrl: string = $('#game').data("return-url");
    var spritesUrl: string = $('#game').data("sprites-url");
    new SolitairePlayer('game', game, returnUrl, spritesUrl);
});
$(document).on('touchmove', function (evt) {
    evt.preventDefault();
});