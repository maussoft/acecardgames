// Everything that is kept between visits, in localStorage.

export interface Player {
    id: string;
    name: string;
}

export interface Options {
    autoplay: string;   // 'off', 'safe' or 'all'
    autoflip: boolean;  // turn face down tableau cards automatically
    sound: boolean;
    counters: boolean;  // show score, time and moves
    confirm: boolean;   // ask before restart and quit
    animation: number;  // seconds of the winning animation, 0 is off
    effects: boolean;   // card animations (flip, slide, tilt)
}

export interface GameStats {
    played: number;
    won: number;
    lost: number;
    streak: number;      // positive: wins in a row, negative: losses in a row
    bestStreak: number;
    worstStreak: number;
    history: string;     // 'W' and 'L', oldest first, for the graph
    bestScore: number | null;
    bestTime: number | null;   // seconds
    fewestMoves: number | null;
    totalScore: number;
}

export interface HighScore {
    player: string;
    type: string;
    number: number;
    score: number;
    time: number;
    moves: number;
    date: string;
}

export interface Session {
    key: string;          // type_number of the game being played
    player: string;       // player id
    elapsed: number;      // seconds played
    started: boolean;     // a move has been made
    finished: boolean;    // the result has been counted
    demo: boolean;        // the demo played in it, so it does not count
    daily: string;        // date (yyyy-mm-dd) when started as the solitaire of the day
    score: number;
    moves: number;
}

export interface Data {
    players: Player[];
    player: string;
    multi: boolean;
    options: Options;
    favorites: string[];
    stats: { [player: string]: { [type: string]: GameStats } };
    daily: { [player: string]: { [date: string]: string } };
    hiscores: HighScore[];
    session: Session | null;
    bookmark: { key: string, hash: string } | null;
}

export class Store {

    private static storageKey = 'acecardgames';
    public static data: Data = Store.load();

    private static defaults(): Data {
        return {
            players: [{ id: 'p1', name: 'Player 1' }],
            player: 'p1',
            multi: false,
            options: { autoplay: 'safe', autoflip: true, sound: true, counters: true, confirm: true, animation: 8, effects: true },
            favorites: [],
            stats: {},
            daily: {},
            hiscores: [],
            session: null,
            bookmark: null,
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
        if (!data.players.length) data.players = Store.defaults().players;
        if (!Store.findPlayer(data, data.player)) data.player = data.players[0].id;
        return data;
    }

    public static save(): void {
        try {
            window.localStorage.setItem(Store.storageKey, JSON.stringify(Store.data));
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
        return p ? p.name : '?';
    }

    public static addPlayer(name: string): Player {
        var n = 1;
        while (Store.findPlayer(Store.data, 'p' + n)) n++;
        var p = { id: 'p' + n, name: name };
        Store.data.players.push(p);
        Store.save();
        return p;
    }

    public static removePlayer(id: string): void {
        if (Store.data.players.length <= 1) return;
        Store.data.players = Store.data.players.filter(function (p) { return p.id != id; });
        delete Store.data.stats[id];
        delete Store.data.daily[id];
        Store.data.hiscores = Store.data.hiscores.filter(function (h) { return h.player != id; });
        if (Store.data.player == id) Store.data.player = Store.data.players[0].id;
        Store.save();
    }

    public static nextPlayer(): Player {
        var players = Store.data.players;
        for (var i = 0; i < players.length; i++) {
            if (players[i].id == Store.data.player) {
                Store.data.player = players[(i + 1) % players.length].id;
                break;
            }
        }
        Store.save();
        return Store.player();
    }

    public static emptyStats(): GameStats {
        return {
            played: 0, won: 0, lost: 0, streak: 0, bestStreak: 0, worstStreak: 0, history: '',
            bestScore: null, bestTime: null, fewestMoves: null, totalScore: 0,
        };
    }

    public static stats(player: string, type: string): GameStats {
        var all = Store.data.stats[player] || {};
        return all[type] || Store.emptyStats();
    }

    public static record(player: string, type: string, number: number, won: boolean, score: number, time: number, moves: number): void {
        if (!Store.data.stats[player]) Store.data.stats[player] = {};
        var s = Store.stats(player, type);
        s.played++;
        s.totalScore += score;
        s.history = (s.history + (won ? 'W' : 'L')).slice(-1000);
        if (won) {
            s.won++;
            s.streak = s.streak > 0 ? s.streak + 1 : 1;
            s.bestStreak = Math.max(s.bestStreak, s.streak);
            if (s.bestTime === null || time < s.bestTime) s.bestTime = time;
            if (s.fewestMoves === null || moves < s.fewestMoves) s.fewestMoves = moves;
        } else {
            s.lost++;
            s.streak = s.streak < 0 ? s.streak - 1 : -1;
            s.worstStreak = Math.max(s.worstStreak, -s.streak);
        }
        if (s.bestScore === null || score > s.bestScore) s.bestScore = score;
        Store.data.stats[player][type] = s;
        if (won) {
            var list = Store.data.hiscores;
            list.push({ player: player, type: type, number: number, score: score, time: time, moves: moves, date: Store.today() });
            list.sort(function (a, b) { return b.score - a.score || a.time - b.time || a.moves - b.moves; });
            Store.data.hiscores = list.slice(0, 20);
        }
        Store.save();
    }

    public static clearStats(player: string): void {
        delete Store.data.stats[player];
        delete Store.data.daily[player];
        Store.data.hiscores = Store.data.hiscores.filter(function (h) { return h.player != player; });
        Store.save();
    }

    // sum of the best scores of all games
    public static overallScore(player: string): number {
        var all = Store.data.stats[player] || {};
        var total = 0;
        for (var type in all) {
            if (all[type].bestScore !== null) total += all[type].bestScore as number;
        }
        return total;
    }

    public static dailyResult(player: string, date: string): string {
        var d = Store.data.daily[player] || {};
        return d[date] || '';
    }

    public static setDailyResult(player: string, date: string, result: string): void {
        if (!Store.data.daily[player]) Store.data.daily[player] = {};
        if (Store.data.daily[player][date] == 'won') return;
        Store.data.daily[player][date] = result;
        Store.save();
    }

    public static isFavorite(type: string): boolean {
        return Store.data.favorites.indexOf(type) >= 0;
    }

    public static toggleFavorite(type: string): void {
        var i = Store.data.favorites.indexOf(type);
        if (i >= 0) Store.data.favorites.splice(i, 1);
        else Store.data.favorites.push(type);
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
