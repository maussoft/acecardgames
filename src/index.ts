import { SolitairePlayer } from './SolitairePlayer.js'

var game: string = $('#game').data("game");
var returnUrl: string = $('#game').data("return-url");
var spritesUrl: string = $('#game').data("sprites-url");
var cardsUrl: string = $('#game').data("cards-url") || '';
new SolitairePlayer('game', game, returnUrl, spritesUrl, cardsUrl);
$(document).on('touchmove', function (evt) {
    evt.preventDefault();
});