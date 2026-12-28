// Styles for the card images, the hints and the faux 3D effects (CSS transforms only).
export class Styles {

    private static installed = false;

    public static install(): void {
        if (Styles.installed) return;
        Styles.installed = true;
        var css = [
            '#game .card > img { display: block; border-radius: 5% / 3.57%; box-shadow: 0 0 0 1px rgba(0,0,0,0.45); -webkit-user-drag: none; }',
            '#game .card.peek > img { opacity: 0.75; box-shadow: 0 0 0 2px #fc0; }',
            '#game .hint img, #game .hint-target > img, #game .hint-target > svg { box-shadow: 0 0 0 4px #ff0, 0 0 18px 4px rgba(255,255,0,0.7); }',
            '#game .status { font-weight: normal; }',
            '#game .dlg-button { display: inline-block; margin: 0.2em 0.3em 0.2em 0; padding: 0.15em 0.6em; background: #282; color: #fff; text-decoration: none; border-radius: 0.2em; }',
            '#game .dlg-button:hover { background: #3a3; }',
            '#game .dlg-button.on { background: #8b8; color: #030; }',
            '#game .dlg-table { border-collapse: collapse; font-weight: normal; }',
            '#game .dlg-table th, #game .dlg-table td { padding: 0.1em 0.5em; border-bottom: 1px solid #383; text-align: left; }',
            '#game .dlg-table td.num, #game .dlg-table th.num { text-align: right; }',
            '#game .dlg-small { font-size: 70%; font-weight: normal; }',
            '#game .cal td { width: 2.2em; height: 1.6em; text-align: center; padding: 0; }',
            '#game .cal a { display: block; color: #fff; text-decoration: none; border-radius: 0.2em; }',
            '#game .cal a.won { background: #2a2; }',
            '#game .cal a.played { background: #a22; }',
            '#game .cal a.today { box-shadow: 0 0 0 2px #ff0; }',
            // faux 3D, only when the effects are on
            '#game.fx .card.flip-in { animation: acg-flip 0.35s ease-out; transform-origin: 50% 50%; }',
            '@keyframes acg-flip { 0% { transform: perspective(900px) rotateY(-90deg) scale(1.08); } 60% { transform: perspective(900px) rotateY(12deg) scale(1.04); } 100% { transform: perspective(900px) rotateY(0) scale(1); } }',
            '#game.fx .stack.deal-in { animation: acg-deal 0.45s cubic-bezier(.2,.7,.3,1) backwards; }',
            '@keyframes acg-deal { 0% { transform: perspective(900px) translate(-30vw, -40vh) rotateX(60deg) rotateZ(-25deg); opacity: 0; } 100% { transform: none; opacity: 1; } }',
            '#game.fx .card > img { transition: transform 0.15s ease-out, box-shadow 0.15s ease-out; }',
            '#game.fx .ui-draggable-dragging img { transform: perspective(800px) rotateX(12deg) rotateZ(-2deg) scale(1.06); box-shadow: 0 0 0 1px rgba(0,0,0,0.45), 8px 18px 22px rgba(0,0,0,0.55); }',
            '@media (hover: hover) { #game.fx .card.drag.top:hover > img { transform: perspective(800px) translateZ(14px) rotateX(4deg); box-shadow: 0 0 0 1px rgba(0,0,0,0.45), 3px 8px 10px rgba(0,0,0,0.45); } }',
            '#game.fx .hint > img, #game.fx .hint-target > img, #game.fx .hint-target > svg { animation: acg-pulse 0.7s ease-in-out infinite alternate; }',
            '@keyframes acg-pulse { from { transform: perspective(800px) translateZ(0); } to { transform: perspective(800px) translateZ(30px) rotateX(6deg); } }',
            '#game.fx .dialog > * { animation: acg-pop 0.3s cubic-bezier(.2,.8,.3,1.2); transform-origin: 50% 0; }',
            '@keyframes acg-pop { from { transform: perspective(900px) rotateX(-70deg) scale(0.8); opacity: 0; } to { transform: none; opacity: 1; } }',
            '@media (prefers-reduced-motion: reduce) { #game.fx * { animation: none !important; transition: none !important; } }',
        ].join('\n');
        var style = document.createElement('style');
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }
}
