import { SolitairePlayer } from './SolitairePlayer.js'

$(function () {
    //$.ajax({
    //    url: "/img/cards.svg",
    //    dataType: "text",
    //    success: function (response: string) {
    //        $(document.body).prepend('<div style="display:none">' + response + '</div>');
    //        var game: string = $('#game').data("game");
    //        var returnUrl: string = $('#game').data("return-url");
    //        new SolitairePlayer('game', game, returnUrl);
    //    }
    //});
    var game: string = $('#game').data("game");
    var returnUrl: string = $('#game').data("return-url");
    new SolitairePlayer('game', game, returnUrl);
});
$(document).on('touchmove', function (evt) {
    evt.preventDefault();
});