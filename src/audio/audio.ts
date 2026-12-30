/** Salida de audio del juego. El navegador solo deja sonar tras la primera pulsación. */
import { playStep, SONGS, type SongId } from './songs';
import { Kit, noiseBuffer, SOUNDS, type SoundId } from './sounds';

const AHEAD = 0.25;
const MUTE_KEY = 'bretema.mudo';
const VOLUME = 0.7;

class Audio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private song: SongId | null = null;
  private stepAt = 0;
  private index = 0;
  private drones: { osc: OscillatorNode[]; gain: GainNode } | null = null;
  private last = new Map<SoundId, number>();
  muted = false;

  constructor() {
    try { this.muted = localStorage.getItem(MUTE_KEY) === '1'; } catch { /* sin almacenamiento: con sonido */ }
  }

  /** Llamar desde una pulsación del jugador. */
  unlock(): void {
    if (this.ctx) return;
    const ctx = (this.ctx = new AudioContext());
    // El compresor evita que saturen varios golpes a la vez.
    const limit = ctx.createDynamicsCompressor();
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : VOLUME;
    this.master.connect(limit).connect(ctx.destination);
    this.music = ctx.createGain();
    this.music.gain.value = 0.55;
    this.music.connect(this.master);
    this.rain(ctx);
    const song = this.song;
    this.song = null;
    this.play(song);
    setInterval(() => this.schedule(), 80);
    document.addEventListener('visibilitychange', () => void (document.hidden ? ctx.suspend() : ctx.resume()));
  }

  /** Lluvia fina y oleaje lento, siempre de fondo. */
  private rain(ctx: AudioContext): void {
    for (const [f, vol, swell] of [[3800, 0.018, 0], [320, 0.05, 0.035]]) {
      const s = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuffer(ctx);
      s.loop = true;
      filter.type = 'lowpass';
      filter.frequency.value = f;
      g.gain.value = vol;
      s.connect(filter).connect(g).connect(this.master);
      if (swell) {
        const lfo = ctx.createOscillator(), depth = ctx.createGain();
        lfo.frequency.value = 0.12;
        depth.gain.value = swell;
        lfo.connect(depth).connect(g.gain);
        lfo.start();
      }
      s.start();
    }
  }

  sfx(id: SoundId): void {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // El mismo sonido dos veces a la vez solo suma volumen.
    if (t - (this.last.get(id) ?? -1) < 0.03) return;
    this.last.set(id, t);
    SOUNDS[id](new Kit(this.ctx, this.master, t));
  }

  play(id: SongId | null): void {
    if (id === this.song) return;
    this.song = id;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (this.drones) {
      this.drones.gain.gain.setTargetAtTime(0, t, 0.3);
      for (const o of this.drones.osc) o.stop(t + 2);
      this.drones = null;
    }
    this.index = 0;
    this.stepAt = t + 0.5;
    if (!id) return;
    const gain = this.ctx.createGain(), low = this.ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 420;
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(0.09, t, 1.2);
    low.connect(gain).connect(this.music);
    const osc = SONGS[id].drone.flatMap((f) => [f, f * 1.004]).map((f) => {
      const o = this.ctx!.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(low);
      o.start();
      return o;
    });
    this.drones = { osc, gain };
  }

  private schedule(): void {
    if (!this.ctx || !this.song || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime, song = SONGS[this.song];
    // Tras una pausa larga no se recuperan las notas perdidas.
    if (this.stepAt < now) this.stepAt = now + 0.05;
    for (; this.stepAt < now + AHEAD; this.stepAt += song.step) playStep(song, this.index++, new Kit(this.ctx, this.music, this.stepAt));
  }

  toggle(): void {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : VOLUME, this.ctx.currentTime, 0.05);
    try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch { /* no se recuerda */ }
  }
}

export const audio = new Audio();
