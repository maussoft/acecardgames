import { SolitaireMove } from "./SolitaireMove.js";
import { SolitaireGame } from "./SolitaireGame.js";

import { Klondike } from "./Games/Klondike.js";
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
    // rough chance of winning (0..1), used to scale the achievements
    winRate: number;
}

export class GameCatalog {

    public static games: GameInfo[] = [
        { type: 'klondike', title: 'Klondike', winRate: 0.2 },
        { type: 'free-cell', title: 'FreeCell', winRate: 0.33 },
        { type: 'bakers-dozen', title: "Baker's Dozen", winRate: 0.2 },
        { type: 'yukon', title: 'Yukon', winRate: 0.04 },
        { type: 'carpet', title: 'Carpet', winRate: 0.5 },
        { type: 'pas-seul', title: 'Pas Seul', winRate: 0.1 },
        { type: 'golf', title: 'Golf', winRate: 0.04 },
        { type: 'eight-off', title: 'Eight Off', winRate: 0.33 },
        { type: 'fortress', title: 'Fortress', winRate: 0.01 },
        { type: 'spider-four-suits', title: 'Spider Four Suits', winRate: 0.05 },
        { type: 'spider-two-suits', title: 'Spider Two Suits', winRate: 0.2 },
        { type: 'spider-one-suit', title: 'Spider One Suit', winRate: 0.67 },
    ];

    public static medals = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Titanium'];

    public static info(type: string): GameInfo {
        for (var i = 0; i < this.games.length; i++) {
            if (this.games[i].type == type) return this.games[i];
        }
        return { type: type, title: type, winRate: 0.1 };
    }

    public static exists(type: string): boolean {
        for (var i = 0; i < this.games.length; i++) {
            if (this.games[i].type == type) return true;
        }
        return false;
    }

    // wins needed for each medal: gold is 50 wins for FreeCell and 30 for Klondike
    public static medalLevels(type: string): number[] {
        var gold = Math.round(10 + 120 * this.info(type).winRate);
        var factors = [0.1, 0.4, 1, 2, 4];
        var levels: number[] = [];
        for (var i = 0; i < factors.length; i++) {
            levels.push(Math.max(1, Math.round(gold * factors[i])));
        }
        return levels;
    }

    public static create(type: string, number: number, moves: SolitaireMove[]): SolitaireGame {
        switch (type) {
            case 'klondike': return new Klondike(type, number, moves);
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
