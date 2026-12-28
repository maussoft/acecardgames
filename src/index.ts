import { SolitairePlayer } from './SolitairePlayer.js'

var game: string = $('#game').data("game");
var returnUrl: string = $('#game').data("return-url");
var cardsUrl: string = $('#game').data("cards-url");
new SolitairePlayer('game', game, returnUrl, cardsUrl);
$(document).on('touchmove', function (evt) {
    // dialogs and menus may scroll, the table may not
    if ($(evt.target).closest('.dialog > *, .c4w-drop, .c4w-menus').length) return;
    evt.preventDefault();
});