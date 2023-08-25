import { SolitairePlayer } from './SolitairePlayer.js'

$(function () {
    $.ajax({
        url: "/img/cards.svg",
        dataType: "text",
        success: function (response: string) {
            $(document.body).prepend('<div style="display:none">' + response + '</div>');
            new SolitairePlayer('game', 'bakers-dozen', '..');
        }
    });
});
$(document).on('touchmove', function (evt: UIEvent) {
    evt.preventDefault();
});