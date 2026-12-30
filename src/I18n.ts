import { Translations } from "./Translations.js";

// The texts of the game in the language of the player. The English text is the key: t('New Game')
// gives the text in the chosen language, or the English text when there is no translation.
// {0}, {1} and so on in a text are replaced by the values given after it. The translations come
// from lang/<code>.json, compiled into Translations.ts by scripts/rules.mjs.
export class I18n {

    // the languages, by their code, with their own names
    public static languages: { [code: string]: string } = {
        en: 'English', nl: 'Nederlands', de: 'Deutsch', fr: 'Français', es: 'Español',
        it: 'Italiano', pt: 'Português', pl: 'Polski',
    };

    public static lang: string = 'en';

    // the chosen language, or with none chosen ('') the first language of the browser that we have
    public static use(choice: string): void {
        var code = 'en';
        if (choice && I18n.languages[choice]) {
            code = choice;
        } else {
            var wanted = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
            for (var i = 0; i < wanted.length; i++) {
                var c = (wanted[i] || '').toLowerCase().split('-')[0];
                if (I18n.languages[c]) { code = c; break; }
            }
        }
        I18n.lang = code;
        document.documentElement.lang = code;
    }

    public static t(text: string, ...values: (string | number)[]): string {
        var table = Translations.strings[I18n.lang];
        var s = (table && table[text]) || text;
        for (var i = 0; i < values.length; i++) s = s.split('{' + i + '}').join('' + values[i]);
        return s;
    }

    // the rules of a game (by its English title) as HTML, and the introduction shown with every game
    public static rules(title: string): string {
        var table = Translations.rules[I18n.lang];
        return (table && table[title]) || '';
    }
}

export var t = I18n.t;
