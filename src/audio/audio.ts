/** Salida de audio del juego. El navegador solo deja sonar tras la primera pulsación. */
import { playStep, SONGS, type SongId } from './songs';
import { Kit, noiseBuffer, SOUNDS, VARIED, type SoundId } from './sounds';

const AHEAD = 0.25;
const MUTE_KEY = 'bretema.mudo';
const VOLUME = 0.7;
/** Las de pelea empiezan siempre desde el principio; las demás siguen donde se quedaron. */
const FROM_START: SongId[] = ['combate', 'jefe'];

/** Lo que se oye en un sitio, de 0 a 1. */
export interface Place { rain?: number; sea?: number; river?: number; wind?: number; fire?: number; drips?: number; room?: number }
type Bed = 'rain' | 'sea' | 'river' | 'wind' | 'fire';
/** Filtro, volumen y vaivén de cada fondo. */
const BEDS: Record<Bed, { type: BiquadFilterType; f: number; q: number; vol: number; sway: number; every: number }> = {
  rain: { type: 'lowpass', f: 3800, q: 0.7, vol: 0.018, sway: 0.004, every: 17 },
  sea: { type: 'lowpass', f: 340, q: 0.7, vol: 0.06, sway: 0.042, every: 8.3 },
  river: { type: 'bandpass', f: 720, q: 0.6, vol: 0.05, sway: 0.008, every: 3.1 },
  wind: { type: 'bandpass', f: 420, q: 3.5, vol: 0.07, sway: 0.045, every: 11 },
  fire: { type: 'bandpass', f: 260, q: 0.8, vol: 0.07, sway: 0.02, every: 1.7 },
};

/** Sala: ruido que se apaga y se oscurece. */
function hall(ctx: BaseAudioContext, sec: number): AudioBuffer {
  const b = ctx.createBuffer(2, Math.floor(ctx.sampleRate * sec), ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0, low = 0; i < d.length; i++) {
      const k = i / d.length;
      low += (Math.random() * 2 - 1 - low) * (0.7 - 0.6 * k);
      d[i] = low * (1 - k) ** 3;
    }
  }
  return b;
}

class Audio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private effects!: GainNode;
  /** Cuánto de los efectos va a la sala: más bajo tierra. */
  private echo!: GainNode;
  private room!: ConvolverNode;
  private beds = new Map<Bed, GainNode>();
  private place: Place = { rain: 1, sea: 1 };
  private tuned = '';
  private dripAt = 0;
  private song: SongId | null = null;
  private stepAt = 0;
  private index = 0;
  private left = new Map<SongId, number>();
  /** Canción en marcha: su propio volumen, para cruzarla con la siguiente. */
  private deck: { bus: GainNode; osc: OscillatorNode[] } | null = null;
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
    this.room = ctx.createConvolver();
    this.room.buffer = hall(ctx, 2.6);
    this.room.connect(this.master);
    this.effects = ctx.createGain();
    this.effects.connect(this.master);
    this.echo = ctx.createGain();
    this.effects.connect(this.echo).connect(this.room);
    this.background(ctx);
    this.ambience(this.place);
    const song = this.song;
    this.song = null;
    this.play(song);
    setInterval(() => this.schedule(), 80);
    document.addEventListener('visibilitychange', () => void (document.hidden ? ctx.suspend() : ctx.resume()));
  }

  /** Todos los fondos corren siempre; cada sitio abre los suyos. */
  private background(ctx: AudioContext): void {
    for (const id of Object.keys(BEDS) as Bed[]) {
      const { type, f, q, vol, sway, every } = BEDS[id];
      const s = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain(), open = ctx.createGain();
      s.buffer = noiseBuffer(ctx);
      s.loop = true;
      filter.type = type;
      filter.frequency.value = f;
      filter.Q.value = q;
      g.gain.value = vol;
      open.gain.value = 0;
      s.connect(filter).connect(g).connect(open).connect(this.master);
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = 1 / every;
      depth.gain.value = sway;
      lfo.connect(depth).connect(g.gain);
      lfo.start();
      s.start(0, Math.random());
      this.beds.set(id, open);
    }
  }

  /** Cambia el fondo sin cortes. Se puede llamar en cada fotograma. */
  ambience(p: Place): void {
    this.place = p;
    if (!this.ctx) return;
    const key = JSON.stringify(p), t = this.ctx.currentTime;
    if (key === this.tuned) return;
    this.tuned = key;
    for (const [id, g] of this.beds) g.gain.setTargetAtTime(p[id] ?? 0, t, 0.6);
    this.echo.gain.setTargetAtTime(0.05 + 0.3 * (p.room ?? 0), t, 0.3);
  }

  sfx(id: SoundId): void {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // El mismo sonido dos veces a la vez solo suma volumen.
    if (t - (this.last.get(id) ?? -1) < 0.03) return;
    this.last.set(id, t);
    SOUNDS[id](new Kit(this.ctx, this.effects, t, VARIED.has(id) ? 0.93 + Math.random() * 0.14 : 1));
  }

  play(id: SongId | null): void {
    if (id === this.song) return;
    if (this.song) this.left.set(this.song, this.index);
    this.song = id;
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (this.deck) {
      const { bus, osc } = this.deck;
      bus.gain.setTargetAtTime(0, t, 0.25);
      for (const o of osc) o.stop(t + 2);
      setTimeout(() => bus.disconnect(), 6000);
      this.deck = null;
    }
    if (!id) return;
    const fight = FROM_START.includes(id), song = SONGS[id];
    // Al volver de una pelea se retoma desde el principio del compás.
    this.index = fight ? 0 : Math.floor((this.left.get(id) ?? 0) / 6) * 6;
    this.stepAt = t + (fight ? 0.35 : 0.6);
    const bus = ctx.createGain(), send = ctx.createGain(), low = ctx.createBiquadFilter(), bed = ctx.createGain();
    bus.connect(this.music);
    send.gain.value = song.room * 0.5;
    bus.connect(send).connect(this.room);
    low.type = 'lowpass';
    low.frequency.value = 420;
    bed.gain.value = 0;
    bed.gain.setTargetAtTime(0.075, t, 1.2);
    low.connect(bed).connect(bus);
    const osc = song.drone.flatMap((f) => [f, f * 1.004]).map((f) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(low);
      o.start();
      return o;
    });
    this.deck = { bus, osc };
  }

  private schedule(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    this.details(this.ctx, now);
    if (!this.song || !this.deck) return;
    const song = SONGS[this.song];
    // Tras una pausa larga no se recuperan las notas perdidas.
    if (this.stepAt < now) this.stepAt = now + 0.05;
    for (; this.stepAt < now + AHEAD; this.stepAt += song.step) playStep(song, this.index++, new Kit(this.ctx, this.deck.bus, this.stepAt));
  }

  /** Gotas bajo tierra y chasquidos de la lumbre, a destiempo. */
  private details(ctx: AudioContext, now: number): void {
    if (this.place.drips && now > this.dripAt) {
      const f = 900 + Math.random() * 900;
      new Kit(ctx, this.effects, now).tone({ f, to: f * 1.5, dur: 0.07, vol: 0.05 * this.place.drips, type: 'sine' });
      this.dripAt = now + 0.7 + Math.random() * 3.5;
    }
    if (this.place.fire && Math.random() < 0.3) new Kit(ctx, this.effects, now).noise({ f: 1800 + Math.random() * 2500, q: 2, dur: 0.02, vol: 0.22 * this.place.fire * Math.random(), attack: 0.001 });
  }

  toggle(): void {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : VOLUME, this.ctx.currentTime, 0.05);
    try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch { /* no se recuerda */ }
  }
}

export const audio = new Audio();
