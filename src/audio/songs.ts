/** Música: modo dórico de re, compás de 6/8 (el de la muiñeira) y un bordón de gaita al fondo. */
import { Kit } from './sounds';

type Voice = 'gaita' | 'frauta' | 'harpa' | 'coro' | 'corna';
export interface Song {
  /** Segundos por corchea. */
  step: number;
  /** Notas del bordón, que suena siempre. */
  drone: number[];
  /**
   * Una nota por corchea; punto = silencio, guion = se alarga la anterior, barra = compás.
   * Al acabar la melodía cambia el instrumento: cada vuelta suena distinta.
   */
  lead: string;
  voices: [Voice, Voice];
  /** Un acorde por compás de la melodía; el arpa los deshace. Punto = callada. */
  chords?: string;
  bass: string;
  /** b bombo · p pandeireta · P pandeireta fuerte */
  drum: string;
  /** Cuánta sala lleva, de 0 a 1. */
  room: number;
}

const NAMES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 'D4' → Hz; 'Bb3' admite bemol. */
export function hz(note: string): number {
  const flat = note[1] === 'b', oct = Number(note[note.length - 1]);
  return 440 * 2 ** ((NAMES[note[0]] - (flat ? 1 : 0) + (oct - 4) * 12 - 9) / 12);
}
/** Arpegio de seis corcheas de cada acorde. */
export const CHORDS: Record<string, string> = {
  Dm: 'D3 A3 D4 F4 D4 A3', C: 'C3 G3 C4 E4 C4 G3', F: 'F3 C4 F4 A4 F4 C4', G: 'G3 D4 G4 B4 G4 D4', Am: 'A2 E3 A3 C4 A3 E3', Bb: 'Bb2 F3 Bb3 D4 Bb3 F3', Gm: 'G2 D3 G3 Bb3 G3 D3',
};

export const SONGS: Record<'aldea' | 'camino' | 'cova' | 'combate' | 'jefe' | 'alen' | 'alba' | 'festa', Song> = {
  aldea: {
    step: 0.3, drone: [73.4, 110], room: 0.3, voices: ['frauta', 'harpa'],
    lead: 'D4 - - A4 - G4 | F4 - E4 D4 - - | C4 - - E4 - D4 | D4 - - . . . | F4 - - G4 - A4 | C5 - A4 G4 - - | F4 - E4 D4 - C4 | D4 - - - . . |' +
      ' C5 - D5 C5 - A4 | G4 - A4 G4 - E4 | B4 - C5 B4 - G4 | A4 - - F4 - - | A4 - C5 A4 - F4 | E4 - F4 G4 - E4 | C4 - D4 E4 - C4 | D4 - - - - .',
    chords: 'Dm Dm C Dm F C Dm Dm F C G Dm F C Am Dm', bass: '', drum: '',
  },
  camino: {
    step: 0.25, drone: [73.4, 110], room: 0.22, voices: ['gaita', 'frauta'],
    lead: 'A4 - . G4 - . | F4 - E4 D4 - - | . . . D4 - E4 | F4 - . E4 - . | C4 - D4 A3 - - | . . . . . . | D4 - F4 G4 - A4 | Bb4 - A4 G4 - - | F4 - D4 E4 - C4 | D4 - - . . . |' +
      ' C5 - A4 F4 - A4 | G4 - - E4 - G4 | A4 - F4 D4 - F4 | E4 - - - - . | A4 - C5 D5 - C5 | G4 - E4 G4 - E4 | C4 - E4 D4 - C4 | D4 - - - - .',
    chords: 'Dm Dm Dm Dm Am Am Dm Gm C Dm F C Dm Am F C Am Dm', bass: '', drum: 'b . . . . p . . . b . p',
  },
  cova: {
    step: 0.38, drone: [55, 82.4], room: 0.75, voices: ['frauta', 'coro'],
    lead: 'A3 - - . . . | C4 - Bb3 A3 - - | . . . . . . | E4 - - D4 - . | C4 - - - . . | . . . . . . | G3 - A3 Bb3 - - | A3 - - - - . | . . . . . . |' +
      ' E4 - - F4 - - | E4 - D4 C4 - - | . . . . . . | D4 - C4 Bb3 - - | A3 - - - - - | . . . . . .',
    bass: 'A2 - - - - - . . . . . . F2 - - - - - . . . . . .', drum: 'b . . . . . . . p . . .',
  },
  alen: {
    step: 0.42, drone: [49, 73.4], room: 0.9, voices: ['coro', 'harpa'],
    lead: 'D4 - - - - . | Eb4 - - D4 - - | . . . . . . | A3 - - - - . | Bb3 - - G3 - - | . . . . . . | F4 - - - Eb4 - | D4 - - - - - | . . . . . . | G3 - - Bb3 - - | A3 - - - - - | . . . . . .',
    bass: 'D2 - - - - - . . . . . . Bb1 - - - - - A1 - - - . .', drum: 'b . . b . . . . . . . .',
  },
  // La de la aldea, en claro.
  alba: {
    step: 0.28, drone: [73.4, 110], room: 0.3, voices: ['gaita', 'frauta'],
    lead: 'D4 - F4 A4 - G4 | F4 - E4 F4 - - | A4 - B4 C5 - A4 | G4 - - . . . | F4 - A4 D5 - C5 | A4 - G4 F4 - E4 | D4 - E4 F4 - - | D4 - - . . . |' +
      ' C5 - D5 C5 - A4 | G4 - A4 G4 - E4 | B4 - C5 D5 - B4 | A4 - - F4 - - | D5 - C5 A4 - F4 | E4 - F4 G4 - E4 | F4 - E4 D4 - C4 | D4 - - - - .',
    chords: 'Dm F Am C Dm F Dm Dm F C G Dm F C Dm Dm', bass: '', drum: '. . . . . p . . . . . p',
  },
  // Muiñeira para el banquete.
  festa: {
    step: 0.15, drone: [98, 146.8], room: 0.2, voices: ['gaita', 'frauta'],
    lead: 'G4 - A4 B4 A4 G4 | D5 - B4 G4 - B4 | A4 - B4 C5 B4 A4 | E4 - A4 F4 - D4 | G4 - A4 B4 A4 G4 | D5 - E5 D5 B4 G4 | C5 B4 A4 F4 - A4 | G4 - - G4 - . |' +
      ' B4 - D5 D5 B4 D5 | E5 - D5 B4 - G4 | A4 - C5 C5 A4 C5 | D5 - C5 A4 - F4 | B4 - D5 D5 B4 D5 | E5 D5 B4 A4 - G4 | C5 B4 A4 F4 A4 F4 | G4 - - G4 - .',
    chords: 'G G Am Dm G G F G G G Am F G G F G', bass: '', drum: 'P . p b . p P p p b . p',
  },
  combate: {
    step: 0.165, drone: [73.4], room: 0.14, voices: ['gaita', 'frauta'],
    lead: 'D4 E4 F4 A4 - G4 | F4 E4 D4 E4 - C4 | D4 E4 F4 G4 - F4 | E4 C4 A3 D4 - - | A4 - B4 C5 B4 A4 | G4 - A4 F4 E4 D4 | F4 G4 A4 G4 F4 E4 | D4 C4 E4 D4 - . |' +
      ' D5 - C5 A4 - F4 | G4 A4 B4 C5 - G4 | A4 - F4 D4 F4 A4 | G4 - E4 C4 - . | D5 - C5 D5 E5 D5 | C5 B4 A4 G4 - E4 | F4 E4 D4 E4 F4 G4 | A4 - - D4 - .',
    chords: 'Dm Dm Dm Am Am Dm F Dm Dm C Dm C Dm C Dm Dm',
    bass: 'D3 . D3 A2 . D3 D3 . D3 C3 . C3 D3 . D3 A2 . D3 F3 . E3 D3 . C3', drum: 'b . p P . p b p p P . p',
  },
  jefe: {
    step: 0.18, drone: [73.4, 77.8], room: 0.35, voices: ['corna', 'gaita'],
    lead: 'D4 - - . . Eb4 | D4 - C4 . . . | D4 - F4 Eb4 - D4 | C4 - Bb3 A3 - - | . . . D4 - Eb4 | F4 - Ab4 G4 - F4 | Eb4 - D4 Eb4 - C4 | D4 - - - . . |' +
      ' F4 - - G4 - Ab4 | G4 - F4 Eb4 - D4 | Eb4 - F4 G4 - Bb4 | Ab4 - G4 F4 - - | D5 - C5 Bb4 - Ab4 | G4 - Ab4 F4 - Eb4 | D4 - Eb4 F4 Eb4 D4 | C4 - Eb4 D4 - .',
    bass: 'D2 . . D2 . . Eb2 . . D2 . . D2 . . D2 . D2 C2 . . Eb2 . .', drum: 'b . . b . . P . p b . b b . p b . . P . p P p P',
  },
};
export type SongId = keyof typeof SONGS;

const cells = (s: string): string[] => s.split(' ').filter((c) => c && c !== '|');
const parsed = new Map<Song, { lead: string[]; bass: string[]; drum: string[]; chords: string[] }>();
/** Volumen de cada instrumento para que ninguno tape a otro. */
const LEVEL: Record<Voice, number> = { gaita: 0.042, frauta: 0.1, harpa: 0.16, coro: 0.3, corna: 0.075 };

/** Programa la corchea `i` en el instante del kit. */
export function playStep(song: Song, i: number, k: Kit): void {
  if (!parsed.has(song)) parsed.set(song, { lead: cells(song.lead), bass: cells(song.bass), drum: cells(song.drum), chords: cells(song.chords ?? '') });
  const { lead, bass, drum, chords } = parsed.get(song)!;
  const voice = (v: string[], play: (f: number, dur: number) => void) => {
    const n = v[i % v.length];
    if (!n || n === '.' || n === '-') return;
    let len = 1;
    while (len < v.length && v[(i + len) % v.length] === '-') len++;
    play(hz(n), len * song.step);
  };
  const who = song.voices[Math.floor(i / lead.length) % 2], sung = song.step > 0.2;
  voice(lead, (f, d) => {
    // El mordente solo cae en las notas largas: en todas cansaría.
    const grace = d > song.step * 1.5 ? f * 1.122 : 0;
    if (who === 'gaita') k.gaita(f, d, LEVEL.gaita, grace);
    else if (who === 'frauta') k.frauta(f * (sung ? 1 : 2), d, LEVEL.frauta * (sung ? 1 : 0.7), grace * (sung ? 1 : 2));
    else k[who](f, d, LEVEL[who]);
  });
  const chord = chords[Math.floor((i % lead.length) / 6)];
  if (chord) {
    const notes = CHORDS[chord].split(' '), at = i % 6;
    k.harpa(hz(notes[at]), song.step * 1.6, at === 0 ? 0.075 : at === 3 ? 0.055 : 0.038);
    if (!bass.length && at === 0) k.tone({ f: hz(notes[0]), dur: song.step * 5, vol: 0.13, type: 'sine', attack: 0.012 });
  }
  voice(bass, (f, d) => k.tone({ f, dur: d + 0.15, vol: 0.2, type: 'sine', attack: 0.01 }).tone({ f: f * 2, dur: d, vol: 0.05 }));
  const hit = drum[i % drum.length];
  if (hit === 'b') k.tone({ f: 105, to: 46, dur: 0.24, vol: 0.4, type: 'sine' }).noise({ f: 900, q: 0.7, dur: 0.02, vol: 0.12 });
  if (hit === 'p' || hit === 'P') {
    // Pandeireta: el parche y un puñado de ferreñas que no caen todas a la vez.
    const hard = hit === 'P';
    k.noise({ f: 7200, q: 1.4, dur: hard ? 0.13 : 0.06, vol: hard ? 0.1 : 0.05 }).noise({ f: 5200, q: 3, dur: 0.05, vol: hard ? 0.06 : 0.025, at: 0.018 });
    if (hard) k.tone({ f: 260, to: 180, dur: 0.06, vol: 0.1 });
  }
}
