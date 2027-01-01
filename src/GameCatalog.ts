import { SolitaireMove } from "./SolitaireMove.js";
import { SolitaireGame } from "./SolitaireGame.js";

import { Klondike } from "./Games/Klondike.js";
import { KlondikeDrawOne } from "./Games/KlondikeDrawOne.js";
import { FreeCell } from "./Games/FreeCell.js";
import { BakersDozen } from "./Games/BakersDozen.js";
import { Yukon } from "./Games/Yukon.js";
import { Carpet } from "./Games/Carpet.js";
import { PasSeul } from "./Games/PasSeul.js";
import { Golf } from "./Games/Golf.js";
import { EightOff } from "./Games/EightOff.js";
import { Fortress } from "./Games/Fortress.js";
import { SpiderFourSuits } from "./Games/SpiderFourSuits.js";
import { SpiderTwoSuits } from "./Games/SpiderTwoSuits.js";
import { SpiderOneSuit } from "./Games/SpiderOneSuit.js";

export interface GameInfo {
    type: string;
    title: string;
    // rough chance of winning for a good player (0..1), for the order of the list
    winRate: number;
    // how hard the game is, one of the difficulties, as SolSuite rates it; SolSuite does not have
    // Pas Seul, that is rated like its other games of Klondike with one pass
    difficulty: string;
    // how many of the first 10000 deals the solver of cards4win won, in percent, shown on the page of the game
    winnable: number;
    // the family the game belongs to, for the list of games
    group: string;
}

export class GameCatalog {

    public static games: GameInfo[] = [
        { type: 'klondike', title: 'Klondike Draw Three', winRate: 0.2, difficulty: 'Easy', winnable: 74, group: 'Klondike' },
        { type: 'klondike-draw-one', title: 'Klondike Draw One', winRate: 0.33, difficulty: 'Easy', winnable: 80, group: 'Klondike' },
        { type: 'free-cell', title: 'FreeCell', winRate: 0.33, difficulty: 'Medium', winnable: 100, group: 'FreeCell' },
        { type: 'bakers-dozen', title: "Baker's Dozen", winRate: 0.2, difficulty: 'Medium', winnable: 90, group: 'Open games' },
        { type: 'yukon', title: 'Yukon', winRate: 0.04, difficulty: 'Medium', winnable: 86, group: 'Klondike' },
        { type: 'carpet', title: 'Carpet', winRate: 0.5, difficulty: 'Easy', winnable: 95, group: 'More games' },
        { type: 'pas-seul', title: 'Pas Seul', winRate: 0.1, difficulty: 'Easy', winnable: 78, group: 'Klondike' },
        { type: 'golf', title: 'Golf', winRate: 0.04, difficulty: 'Easy', winnable: 64, group: 'More games' },
        { type: 'eight-off', title: 'Eight Off', winRate: 0.33, difficulty: 'Medium', winnable: 100, group: 'FreeCell' },
        { type: 'fortress', title: 'Fortress', winRate: 0.01, difficulty: 'Easy', winnable: 99, group: 'Open games' },
        { type: 'spider-four-suits', title: 'Spider Four Suits', winRate: 0.05, difficulty: 'Medium', winnable: 72, group: 'Spider' },
        { type: 'spider-two-suits', title: 'Spider Two Suits', winRate: 0.2, difficulty: 'Medium', winnable: 99, group: 'Spider' },
        { type: 'spider-one-suit', title: 'Spider One Suit', winRate: 0.67, difficulty: 'Medium', winnable: 100, group: 'Spider' },
    ];

    // the groups in the list of games; within a group the games are listed easiest first
    public static groups: string[] = ['Klondike', 'FreeCell', 'Open games', 'Spider', 'More games'];

    // from easy to hard, in the order of the list of games within a group
    public static difficulties: string[] = ['Easy', 'Medium', 'Hard'];

    // the order of the games within a group: the easiest first
    public static easiest(a: GameInfo, b: GameInfo): number {
        var level = GameCatalog.difficulties;
        return level.indexOf(a.difficulty) - level.indexOf(b.difficulty) || b.winRate - a.winRate;
    }

    public static info(type: string): GameInfo {
        for (var i = 0; i < this.games.length; i++) {
            if (this.games[i].type == type) return this.games[i];
        }
        return { type: type, title: type, winRate: 0.1, difficulty: 'Medium', winnable: 0, group: 'More games' };
    }

    public static exists(type: string): boolean {
        for (var i = 0; i < this.games.length; i++) {
            if (this.games[i].type == type) return true;
        }
        return false;
    }

    public static create(type: string, number: number, moves: SolitaireMove[]): SolitaireGame {
        switch (type) {
            case 'klondike': return new Klondike(type, number, moves);
            case 'klondike-draw-one': return new KlondikeDrawOne(type, number, moves);
            case 'free-cell': return new FreeCell(type, number, moves);
            case 'bakers-dozen': return new BakersDozen(type, number, moves);
            case 'yukon': return new Yukon(type, number, moves);
            case 'carpet': return new Carpet(type, number, moves);
            case 'pas-seul': return new PasSeul(type, number, moves);
            case 'golf': return new Golf(type, number, moves);
            case 'eight-off': return new EightOff(type, number, moves);
            case 'fortress': return new Fortress(type, number, moves);
            case 'spider-four-suits': return new SpiderFourSuits(type, number, moves);
            case 'spider-two-suits': return new SpiderTwoSuits(type, number, moves);
            case 'spider-one-suit': return new SpiderOneSuit(type, number, moves);
        }
        throw "Unknown solitaire game type: " + type;
    }
}
