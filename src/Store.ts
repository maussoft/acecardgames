// Everything that is kept between visits, in localStorage.
import { t } from "./I18n.js";

export interface Player {
    id: string;
    name: string;
}

export interface Options {
    autoplay: string;   // 'off', 'safe' or 'all'
    autoflip: boolean;  // turn face down tableau cards automatically
    sound: boolean;
    counters: boolean;  // show the status bar (the game, the number, the moves and the time)
    confirm: boolean;   // ask before restart and quit
    animation: number;  // seconds of the winning animation, 0 is off
    effects: boolean;   // card animations (flip, slide, tilt)
    back: string;       // card back: 'blue' or 'red'
    language: string;   // code of the language, '' for the language of the browser
}

// What is kept of a game, like cards4win: there is no score.
export interface GameStats {
    played: number;      // games in which a move was made
    won: number;
    streak: number;      // games won in a row, until now
    bestStreak: number;  // the most games won in a row
    bestTime: number | null;   // the shortest game that was won, in seconds
    bestMoves: number | null;  // the fewest moves of a game that was won
}

export interface Session {
    key: string;          // type_number of the game being played
    player: string;       // player id
    elapsed: number;      // seconds played
    started: boolean;     // a move has been made
    finished: boolean;    // the result has been counted
    demo: boolean;        // the demo played in it, so it does not count
    daily: string;        // date (yyyy-mm-dd) when started as the game of the day
    moves: number;
    state?: string;       // the game with its moves (as in the url), to continue it on the next visit
}

export interface Data {
    players: Player[];
    player: string;
    options: Options;
    stats: { [player: string]: { [type: string]: GameStats } };
    daily: { [player: string]: { [key: string]: string } }; // by player, by type/date of the game
    session: Session | null;
}

export class Store {

    private static storageKey = 'acecardgames';
    // the game of this tab, also in sessionStorage, which the browser copies when the tab is duplicated
    private static sessionKey = 'acecardgames-session';
    public static data: Data = Store.load();
    // called when another tab has saved, after the data was taken over
    public static onChange: (() => void) | null = null;

    // Tabs play their own games but share the players, the options and the statistics: take over
    // what another tab saved, so that this tab does not write its older copy over it.
    public static watch(): void {
        window.addEventListener('storage', function (e) {
            if (e.key != Store.storageKey || !e.newValue) return;
            var session = Store.data.session;
            Store.data = Store.load();
            Store.data.session = session;
            if (Store.onChange) Store.onChange();
        });
    }

    private static defaults(): Data {
        return {
            players: Store.fixedPlayers(),
            player: 'p1',
            options: { autoplay: 'safe', autoflip: true, sound: true, counters: true, confirm: true, animation: 8, effects: true, back: 'blue', language: '' },
            stats: {},
            daily: {},
            session: null,
        };
    }

    private static load(): Data {
        var data = Store.defaults();
        try {
            var stored = JSON.parse(window.localStorage.getItem(Store.storageKey) || 'null');
            if (stored) {
                for (var k in stored) {
                    if (k == 'options') {
                        for (var o in stored.options) (data.options as any)[o] = stored.options[o];
                    } else {
                        (data as any)[k] = stored[k];
                    }
                }
            }
        } catch (e) {
            // ignore broken or blocked storage
        }
        // a reloaded or duplicated tab goes on with its own game, a new tab with the game played last
        try {
            var own = JSON.parse(window.sessionStorage.getItem(Store.sessionKey) || 'null');
            if (own) data.session = own;
        } catch (e) {
            // ignore broken or blocked storage
        }
        // the favorites are gone from the list of games
        delete (data as any).favorites;
        // always the same four players
        data.players = Store.fixedPlayers();
        if (!Store.findPlayer(data, data.player)) data.player = data.players[0].id;
        return data;
    }

    public static fixedPlayers(): Player[] {
        return [1, 2, 3, 4].map(function (n) { return { id: 'p' + n, name: 'Player ' + n }; });
    }

    public static save(): void {
        try {
            window.localStorage.setItem(Store.storageKey, JSON.stringify(Store.data));
        } catch (e) {
            // storage full or blocked: keep playing without saving
        }
        try {
            window.sessionStorage.setItem(Store.sessionKey, JSON.stringify(Store.data.session));
        } catch (e) {
            // storage full or blocked: keep playing without saving
        }
    }

    private static findPlayer(data: Data, id: string): Player | null {
        for (var i = 0; i < data.players.length; i++) {
            if (data.players[i].id == id) return data.players[i];
        }
        return null;
    }

    public static player(): Player {
        return Store.findPlayer(Store.data, Store.data.player) || Store.data.players[0];
    }

    public static playerName(id: string): string {
        var p = Store.findPlayer(Store.data, id);
        // the players are always Player 1 to 4, in the language of the game
        return p ? t('Player {0}', p.id.slice(1)) : '?';
    }

    public static stats(player: string, type: string): GameStats {
        var all = Store.data.stats[player] || {};
        var s: any = all[type] || {};
        // statistics kept by an older version have more fields and losing streaks
        return {
            played: s.played || 0, won: s.won || 0, streak: Math.max(0, s.streak || 0), bestStreak: s.bestStreak || 0,
            bestTime: s.bestTime == null ? null : s.bestTime,
            bestMoves: s.bestMoves != null ? s.bestMoves : (s.fewestMoves != null ? s.fewestMoves : null),
        };
    }

    private static put(player: string, type: string, s: GameStats): void {
        if (!Store.data.stats[player]) Store.data.stats[player] = {};
        Store.data.stats[player][type] = s;
        Store.save();
    }

    // a game counts as played when its first move is made
    public static start(player: string, type: string): void {
        var s = Store.stats(player, type);
        s.played++;
        Store.put(player, type, s);
    }

    // a game that was started is won
    public static win(player: string, type: string, seconds: number, moves: number): void {
        var s = Store.stats(player, type);
        s.won++;
        s.played = Math.max(s.played, s.won);
        s.streak++;
        s.bestStreak = Math.max(s.bestStreak, s.streak);
        if (s.bestTime === null || seconds < s.bestTime) s.bestTime = seconds;
        if (s.bestMoves === null || moves < s.bestMoves) s.bestMoves = moves;
        Store.put(player, type, s);
    }

    // a game that was started is given up: the row of games won ends
    public static lose(player: string, type: string): void {
        var s = Store.stats(player, type);
        s.streak = 0;
        Store.put(player, type, s);
    }

    public static clearStats(player: string): void {
        delete Store.data.stats[player];
        Store.save();
    }

    // the result of the Game of the Day of a game on a day: 'won', 'played' or ''
    public static dailyResult(player: string, type: string, date: string): string {
        var d = Store.data.daily[player] || {};
        return d[type + '/' + date] || '';
    }

    public static setDailyResult(player: string, type: string, date: string, result: string): void {
        if (!Store.data.daily[player]) Store.data.daily[player] = {};
        var key = type + '/' + date;
        if (Store.data.daily[player][key] == 'won') return;
        Store.data.daily[player][key] = result;
        Store.save();
    }

    public static dateString(d: Date): string {
        var pad = function (n: number) { return (n < 10 ? '0' : '') + n; };
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }

    public static today(): string {
        return Store.dateString(new Date());
    }
}
