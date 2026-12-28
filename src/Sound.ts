// Short sounds made with the Web Audio API, so there are no sound files to load.
export class Sound {

    public static enabled = true;
    private static context: AudioContext | null = null;

    private static audio(): AudioContext | null {
        if (!Sound.enabled) return null;
        if (!Sound.context) {
            var Ctor = (window as any).AudioContext || (window as any).webkitAudioContext;
            if (!Ctor) return null;
            Sound.context = new Ctor() as AudioContext;
        }
        if (Sound.context.state == 'suspended') Sound.context.resume();
        return Sound.context;
    }

    private static tone(freq: number, start: number, length: number, type: OscillatorType = 'sine', volume: number = 0.15): void {
        var ctx = Sound.audio();
        if (!ctx) return;
        var t = ctx.currentTime + start;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + length);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + length);
    }

    private static noise(start: number, length: number, volume: number): void {
        var ctx = Sound.audio();
        if (!ctx) return;
        var size = Math.floor(ctx.sampleRate * length);
        var buffer = ctx.createBuffer(1, size, ctx.sampleRate);
        var data = buffer.getChannelData(0);
        for (var i = 0; i < size; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / size);
        }
        var src = ctx.createBufferSource();
        var gain = ctx.createGain();
        gain.gain.value = volume;
        src.buffer = buffer;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(ctx.currentTime + start);
    }

    public static move(): void { Sound.noise(0, 0.06, 0.25); }
    public static flip(): void { Sound.noise(0, 0.04, 0.2); Sound.tone(900, 0, 0.05, 'triangle', 0.05); }
    public static deal(): void { for (var i = 0; i < 3; i++) Sound.noise(i * 0.05, 0.04, 0.2); }
    public static foundation(): void { Sound.tone(660, 0, 0.12, 'triangle'); Sound.tone(990, 0.06, 0.15, 'triangle'); }
    public static invalid(): void { Sound.tone(140, 0, 0.15, 'square', 0.05); }
    public static hint(): void { Sound.tone(880, 0, 0.1, 'sine', 0.1); }
    public static win(): void {
        var notes = [523, 659, 784, 1047, 784, 1047];
        for (var i = 0; i < notes.length; i++) Sound.tone(notes[i], i * 0.12, 0.25, 'triangle');
    }
}
