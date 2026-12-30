/** Efectos de sonido, sintetizados: ruido filtrado y osciladores. Sin archivos. */
interface Tone { f: number; to?: number; type?: OscillatorType; dur: number; vol: number; at?: number; attack?: number }
interface Noise { f: number; to?: number; q?: number; kind?: BiquadFilterType; dur: number; vol: number; at?: number; attack?: number }

const buffers = new WeakMap<BaseAudioContext, AudioBuffer>();
export function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let b = buffers.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    buffers.set(ctx, b);
  }
  return b;
}

/** Dos gestos básicos con los que se construye todo lo demás. */
export class Kit {
  /** `rate` sube o baja todo el sonido: con él dos golpes seguidos no suenan calcados. */
  constructor(readonly ctx: BaseAudioContext, readonly out: AudioNode, readonly t: number, readonly rate = 1) {}

  private env(at: number, dur: number, vol: number, attack: number): GainNode {
    const g = this.ctx.createGain(), t = this.t + at;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
    g.connect(this.out);
    return g;
  }

  /** Nota sostenida: entra, se mantiene y se apaga. */
  private hold(dur: number, vol: number, attack: number, release: number): GainNode {
    const g = this.ctx.createGain(), t = this.t, end = t + Math.max(dur - release * 0.4, attack + 0.02);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.linearRampToValueAtTime(vol * 0.82, end);
    g.gain.linearRampToValueAtTime(0, end + release);
    g.connect(this.out);
    return g;
  }
  private filter(type: BiquadFilterType, f: number, q: number, out: AudioNode): BiquadFilterNode {
    const b = this.ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    b.connect(out);
    return b;
  }
  /** Osciladores al unísono, con adorno de entrada (desde `grace` Hz) y vibrato tardío. */
  private reeds(list: [OscillatorType, number][], f: number, dur: number, out: AudioNode, grace: number, depth: number): void {
    const t = this.t, stop = t + dur + 0.5, lfo = this.ctx.createOscillator(), wob = this.ctx.createGain();
    lfo.frequency.value = 5.2;
    wob.gain.setValueAtTime(0, t);
    wob.gain.linearRampToValueAtTime(0, t + 0.22);
    wob.gain.linearRampToValueAtTime(depth, t + 0.6);
    lfo.connect(wob);
    lfo.start(t);
    lfo.stop(stop);
    for (const [type, k] of list) {
      const o = this.ctx.createOscillator();
      o.type = type;
      if (grace) { o.frequency.setValueAtTime(grace * k, t); o.frequency.setValueAtTime(f * k, t + 0.045); } else o.frequency.setValueAtTime(f * k, t);
      wob.connect(o.detune);
      o.connect(out);
      o.start(t);
      o.stop(stop);
    }
  }
  /** Gaita: lengüeta nasal, siempre ligada y con mordente. */
  gaita(f: number, dur: number, vol: number, grace = 0): this {
    const g = this.hold(dur, vol, 0.018, 0.05), low = this.filter('lowpass', 2600, 0.5, g), body = this.filter('peaking', 1150, 1.1, low);
    body.gain.value = 9;
    this.reeds([['sawtooth', 1], ['square', 1.003]], f, dur, body, grace, 7);
    return this;
  }
  /** Frauta de caña: casi un seno, con soplo al entrar. */
  frauta(f: number, dur: number, vol: number, grace = 0): this {
    const g = this.hold(dur, vol, 0.05, 0.12);
    this.reeds([['sine', 1], ['triangle', 1.001]], f, dur, g, grace, 13);
    return this.noise({ f: f * 2, q: 3, dur: Math.min(0.22, dur), vol: vol * 0.5, attack: 0.03 });
  }
  /** Voces sin letra, tras una bruma. */
  coro(f: number, dur: number, vol: number): this {
    const g = this.hold(dur, vol, Math.min(0.35, dur * 0.4), 0.5);
    for (const [hz, q] of [[480, 3], [980, 5]]) this.reeds([['sawtooth', 0.996], ['sawtooth', 1.004]], f, dur, this.filter('bandpass', hz, q, g), 0, 10);
    return this;
  }
  /** Cuerna: metal grave y áspero. */
  corna(f: number, dur: number, vol: number): this {
    const g = this.hold(dur, vol, 0.05, 0.1), low = this.filter('lowpass', 300, 1.5, g);
    low.frequency.setValueAtTime(300, this.t);
    low.frequency.linearRampToValueAtTime(1500, this.t + 0.12);
    low.frequency.linearRampToValueAtTime(700, this.t + Math.max(0.2, dur));
    this.reeds([['sawtooth', 1], ['sawtooth', 1.006], ['square', 0.5]], f, dur, low, 0, 6);
    return this;
  }
  /** Arpa pequeña: cuerda pulsada que se apaga sola. */
  harpa(f: number, dur: number, vol: number): this {
    return this.tone({ f, dur: dur + 0.5, vol, attack: 0.006 }).tone({ f: f * 2.003, dur: dur * 0.6 + 0.2, vol: vol * 0.3, type: 'sine' }).noise({ f: f * 5, q: 2, dur: 0.025, vol: vol * 0.5, attack: 0.002 });
  }

  tone({ f, to, type = 'triangle', dur, vol, at = 0, attack = 0.004 }: Tone): this {
    const o = this.ctx.createOscillator(), t = this.t + at;
    o.type = type;
    o.frequency.setValueAtTime(f * this.rate, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to * this.rate, t + dur);
    o.connect(this.env(at, dur, vol, attack));
    o.start(t);
    o.stop(t + dur + 0.05);
    return this;
  }

  noise({ f, to, q = 1, kind = 'bandpass', dur, vol, at = 0, attack = 0.004 }: Noise): this {
    const s = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter(), t = this.t + at;
    s.buffer = noiseBuffer(this.ctx);
    s.loop = true;
    filter.type = kind;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(f * this.rate, t);
    if (to) filter.frequency.exponentialRampToValueAtTime(to * this.rate, t + dur);
    s.connect(filter).connect(this.env(at, dur, vol, attack));
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
    return this;
  }
}

/** Segundos que suena el aviso antes del impacto. Siempre los mismos: se aprende de oído. */
export const CUE = 0.45;

export const SOUNDS = {
  move: (k: Kit) => k.tone({ f: 520, dur: 0.05, vol: 0.12 }),
  ok: (k: Kit) => k.tone({ f: 520, dur: 0.06, vol: 0.16 }).tone({ f: 780, dur: 0.1, vol: 0.16, at: 0.05 }),
  back: (k: Kit) => k.tone({ f: 440, to: 300, dur: 0.09, vol: 0.14 }),
  text: (k: Kit) => k.tone({ f: 300, dur: 0.025, vol: 0.05 }),
  // Pasos, según lo que se pisa
  step: (k: Kit) => k.noise({ f: 420, q: 0.8, dur: 0.05, vol: 0.34 }).noise({ f: 2300, q: 0.7, dur: 0.05, vol: 0.05, at: 0.015 }),
  herba: (k: Kit) => k.noise({ f: 2100, q: 0.6, dur: 0.09, vol: 0.11, attack: 0.02 }).noise({ f: 300, q: 0.9, dur: 0.05, vol: 0.2 }),
  pedra: (k: Kit) => k.noise({ f: 1250, q: 2.2, dur: 0.035, vol: 0.3 }).tone({ f: 170, to: 110, dur: 0.05, vol: 0.1, type: 'sine' }),
  charco: (k: Kit) => k.noise({ f: 900, to: 2400, q: 1.6, dur: 0.12, vol: 0.2, attack: 0.02 }).noise({ f: 380, dur: 0.05, vol: 0.2 }),
  // Combate a la vista: cuerna y dos golpes de bombo
  encontro: (k: Kit) => { k.corna(146.8, 0.34, 0.11); new Kit(k.ctx, k.out, k.t + 0.3).corna(220, 0.6, 0.12); return k.tone({ f: 105, to: 44, dur: 0.3, vol: 0.55, type: 'sine' }).tone({ f: 105, to: 44, dur: 0.4, vol: 0.6, at: 0.3, type: 'sine' }).noise({ f: 6000, q: 0.8, dur: 0.5, vol: 0.12, at: 0.3 }); },
  coin: (k: Kit) => k.tone({ f: 2100, dur: 0.12, vol: 0.12 }).tone({ f: 2800, dur: 0.25, vol: 0.1, at: 0.06 }).tone({ f: 3530, dur: 0.2, vol: 0.05, at: 0.1 }),
  // El chifre del afiador: una escala que sube, baja y se queda arriba
  chifre: (k: Kit) => { [587, 659, 784, 880, 1047, 1175, 1047, 880, 784, 659, 587, 784, 1175].forEach((f, i) => new Kit(k.ctx, k.out, k.t + i * 0.07 + (i > 10 ? (i - 10) * 0.05 : 0)).frauta(f, i > 11 ? 0.8 : 0.07, 0.09)); return k; },
  abrir: (k: Kit) => k.noise({ f: 700, to: 1500, q: 5, dur: 0.16, vol: 0.35, attack: 0.05 }).tone({ f: 130, to: 90, dur: 0.12, vol: 0.3, at: 0.14, type: 'sine' }),
  // Defensa
  cue: (k: Kit) => k.noise({ f: 260, to: 1500, q: 2.5, dur: CUE, vol: 1.5, attack: CUE * 0.8 }),
  wave: (k: Kit) => k.noise({ f: 180, to: 900, q: 0.6, kind: 'lowpass', dur: 2, vol: 0.9, attack: 0.6 }),
  parry: (k: Kit) => k.tone({ f: 1870, dur: 0.5, vol: 0.2, type: 'square' }).tone({ f: 2790, dur: 0.7, vol: 0.16 }).tone({ f: 4130, dur: 0.35, vol: 0.12 }).noise({ f: 5200, q: 0.8, dur: 0.07, vol: 0.5 }).tone({ f: 170, to: 70, dur: 0.14, vol: 0.45, type: 'sine' }),
  dodge: (k: Kit) => k.noise({ f: 900, to: 2600, q: 1.4, dur: 0.2, vol: 0.9, attack: 0.05 }),
  brace: (k: Kit) => k.tone({ f: 130, to: 80, dur: 0.25, vol: 0.5, type: 'sine' }).noise({ f: 500, dur: 0.1, vol: 0.25 }),
  early: (k: Kit) => k.tone({ f: 150, dur: 0.1, vol: 0.18, type: 'square' }),
  // Golpes
  slash: (k: Kit) => k.noise({ f: 4200, to: 1100, q: 1.4, dur: 0.12, vol: 0.4, attack: 0.02 }).noise({ f: 1500, q: 0.8, dur: 0.06, vol: 0.4, at: 0.06 }).tone({ f: 170, to: 58, dur: 0.14, vol: 0.45, at: 0.06, type: 'sine' }),
  hurt: (k: Kit) => k.tone({ f: 190, to: 55, dur: 0.18, vol: 0.55, type: 'sine' }).noise({ f: 800, q: 0.7, dur: 0.12, vol: 0.4 }),
  ko: (k: Kit) => k.tone({ f: 260, to: 50, dur: 0.6, vol: 0.4 }).noise({ f: 300, dur: 0.25, vol: 0.4, at: 0.25 }),
  dissolve: (k: Kit) => k.noise({ f: 2400, to: 300, q: 1.5, dur: 0.9, vol: 0.35, attack: 0.05 }).tone({ f: 330, to: 110, dur: 0.8, vol: 0.18 }),
  crumble: (k: Kit) => { for (let i = 0; i < 9; i++) k.noise({ f: 160 + (i % 3) * 90, q: 0.8, dur: 0.3, vol: 0.6, at: i * 0.15 }); return k.tone({ f: 70, to: 34, dur: 1.6, vol: 0.6, type: 'sine' }); },
  // Magia
  trueno: (k: Kit) => k.noise({ f: 6000, to: 200, kind: 'lowpass', dur: 0.8, vol: 0.5 }).tone({ f: 90, to: 38, dur: 0.7, vol: 0.5, type: 'sine' }),
  fuego: (k: Kit) => k.noise({ f: 300, to: 1300, q: 0.7, dur: 0.7, vol: 1.2, attack: 0.12 }).noise({ f: 2600, q: 2, dur: 0.4, vol: 0.12, at: 0.1 }),
  sagrado: (k: Kit) => { [587, 880, 1175, 1760].forEach((f, i) => k.tone({ f, dur: 0.9, vol: 0.13, at: i * 0.07, attack: 0.02, type: 'sine' })); return k; },
  chorro: (k: Kit) => k.noise({ f: 1500, to: 400, q: 0.6, dur: 0.6, vol: 0.6, attack: 0.03 }),
  tierra: (k: Kit) => k.tone({ f: 85, to: 40, dur: 0.6, vol: 0.6, type: 'sine' }).noise({ f: 240, q: 0.6, dur: 0.5, vol: 0.6 }),
  oscuro: (k: Kit) => k.tone({ f: 110, to: 220, dur: 0.6, vol: 0.2, type: 'sawtooth', attack: 0.3 }).tone({ f: 116, to: 55, dur: 0.8, vol: 0.3, type: 'sine', at: 0.3 }),
  heal: (k: Kit) => { [440, 587, 698, 880].forEach((f, i) => k.tone({ f, dur: 0.35, vol: 0.14, at: i * 0.08, type: 'sine' })); return k; },
  status: (k: Kit) => k.tone({ f: 392, to: 523, dur: 0.25, vol: 0.16 }),
  call: (k: Kit) => k.tone({ f: 220, to: 330, dur: 0.7, vol: 0.2, attack: 0.25, type: 'sine' }).tone({ f: 331, to: 494, dur: 0.7, vol: 0.12, attack: 0.3, type: 'sine' }).noise({ f: 700, q: 4, dur: 0.6, vol: 0.2, attack: 0.3 }),
  relief: (k: Kit) => k.tone({ f: 294, dur: 0.14, vol: 0.2 }).tone({ f: 440, dur: 0.3, vol: 0.2, at: 0.12 }),
  awaken: (k: Kit) => { [147, 220, 294, 440, 587].forEach((f, i) => k.tone({ f, dur: 1.8 - i * 0.15, vol: 0.16, at: i * 0.16, attack: 0.05 })); return k.noise({ f: 300, to: 3000, q: 1, dur: 1.4, vol: 0.2, attack: 1 }); },
  // Especiales y niveles
  charged: (k: Kit) => k.tone({ f: 73, to: 147, dur: 0.7, vol: 0.4, type: 'sawtooth', attack: 0.35 }).tone({ f: 587, dur: 0.7, vol: 0.16, at: 0.3 }).tone({ f: 880, dur: 0.8, vol: 0.14, at: 0.42 }),
  beat: (k: Kit) => k.tone({ f: 1175, dur: 0.16, vol: 0.2 }).tone({ f: 1760, dur: 0.22, vol: 0.12, at: 0.02 }).noise({ f: 4200, q: 0.8, dur: 0.05, vol: 0.35 }),
  flawless: (k: Kit) => { [587, 880, 1175, 1480].forEach((f, i) => k.tone({ f, dur: 0.5, vol: 0.16, at: i * 0.05 })); return k; },
  found: (k: Kit) => { [587, 784, 1047].forEach((f, i) => k.tone({ f, dur: i > 1 ? 0.6 : 0.12, vol: 0.17, at: i * 0.1 })); return k; },
  sluice: (k: Kit) => { for (let i = 0; i < 5; i++) k.noise({ f: 240, q: 3, dur: 0.12, vol: 0.8, at: i * 0.13 }); return k.noise({ f: 200, to: 900, q: 0.6, kind: 'lowpass', dur: 1.6, vol: 0.7, at: 0.5, attack: 0.5 }); },
  stagger: (k: Kit) => k.tone({ f: 330, to: 150, dur: 0.22, vol: 0.25, type: 'square' }).noise({ f: 1200, to: 300, dur: 0.16, vol: 0.4 }),
  level: (k: Kit) => { [440, 587, 740, 880].forEach((f, i) => k.tone({ f, dur: i > 2 ? 0.7 : 0.14, vol: 0.18, at: i * 0.09 })); return k; },
  // Alborada corta de gaita sobre bombo
  win: (k: Kit) => {
    for (const [f, at, dur] of [[294, 0, 0.14], [349, 0.15, 0.14], [440, 0.3, 0.3], [392, 0.62, 0.14], [440, 0.77, 0.14], [587, 0.92, 1.1]]) new Kit(k.ctx, k.out, k.t + at).gaita(f, dur, 0.055, f * 1.122).harpa(f / 2, dur, 0.13);
    for (const at of [0, 0.3, 0.62, 0.92]) k.tone({ f: 105, to: 46, dur: 0.22, vol: 0.4, at, type: 'sine' });
    return k.noise({ f: 6500, q: 1, dur: 0.5, vol: 0.1, at: 0.92 });
  },
  lose: (k: Kit) => { [[294, 0], [262, 0.35], [220, 0.7], [147, 1.1]].forEach(([f, at]) => k.tone({ f, dur: 0.8, vol: 0.2, at, attack: 0.03 })); return k; },
} satisfies Record<string, (k: Kit) => Kit>;

export type SoundId = keyof typeof SOUNDS;
/** Los que se repiten mucho cambian un poco de tono cada vez. */
export const VARIED = new Set<SoundId>(['step', 'herba', 'pedra', 'charco', 'slash', 'hurt', 'dodge', 'brace', 'text', 'tierra', 'chorro', 'fuego']);
