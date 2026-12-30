/** Música: modo dórico de re, compás de 6/8 (el de la muiñeira) y un bordón de gaita al fondo. */
import { Kit } from './sounds';

export interface Song {
  /** Segundos por corchea. */
  step: number;
  /** Notas del bordón, que suena siempre. */
  drone: number[];
  /** Una nota por corchea; punto = silencio, guion = se alarga la anterior. Cada voz se repite a su propio largo. */
  lead: string;
  bass: string;
  /** b bombo · p pandeireta · P pandeireta fuerte */
  drum: string;
}

const NAMES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 'D4' → Hz; 'Bb3' admite bemol. */
export function hz(note: string): number {
  const flat = note[1] === 'b', oct = Number(note[note.length - 1]);
  return 440 * 2 ** ((NAMES[note[0]] - (flat ? 1 : 0) + (oct - 4) * 12 - 9) / 12);
}

export const SONGS: Record<'aldea' | 'camino' | 'cova' | 'combate' | 'jefe' | 'alen' | 'alba', Song> = {
  aldea: {
    step: 0.3, drone: [73.4, 110],
    lead: 'D4 - - A4 - G4 F4 - E4 D4 - - C4 - - E4 - D4 D4 - - . . . F4 - - G4 - A4 C5 - A4 G4 - - F4 - E4 D4 - C4 D4 - - . . . . . . . . .',
    bass: 'D3 - - - - - . . . A2 - - C3 - - - - - G2 - - A2 - -', drum: '',
  },
  camino: {
    step: 0.26, drone: [73.4, 110],
    lead: 'A4 - . G4 - . F4 - E4 D4 - - . . . D4 - E4 F4 - . E4 - . C4 - D4 A3 - - . . . . . . D4 - F4 G4 - A4 Bb4 - A4 G4 - - F4 - D4 E4 - C4 D4 - - . . .',
    bass: 'D3 - . D3 - . C3 - . C3 - . Bb2 - . Bb2 - . A2 - . A2 - .', drum: 'b . . . . p . . . b . p',
  },
  cova: {
    step: 0.38, drone: [55, 82.4],
    lead: 'A3 - - . . . C4 - Bb3 A3 - - . . . . . . E4 - - D4 - . C4 - - . . . . . . . . . G3 - A3 Bb3 - - A3 - - . . . . . .',
    bass: 'A2 - - - - - . . . . . . F2 - - - - - . . . . . .', drum: 'b . . . . . . . p . . .',
  },
  alen: {
    step: 0.42, drone: [49, 73.4],
    lead: 'D4 - - - - . Eb4 - - D4 - - . . . . . . A3 - - - - . Bb3 - - G3 - - . . . . . . . . .',
    bass: 'D2 - - - - - . . . . . . Bb2 - - - - - A2 - - - . .', drum: 'b . . b . . . . . . . .',
  },
  // La de la aldea, en claro.
  alba: {
    step: 0.3, drone: [73.4, 110],
    lead: 'D4 - F4 A4 - G4 F4 - E4 F4 - - A4 - B4 C5 - A4 G4 - - . . . F4 - A4 D5 - C5 A4 - G4 F4 - E4 D4 - E4 F4 - - D4 - - . . .',
    bass: 'D3 - . A2 - . F2 - . C3 - . Bb2 - . F2 - . G2 - . A2 - .', drum: '. . . . . p . . . . . p',
  },
  combate: {
    step: 0.165, drone: [73.4],
    lead: 'D4 E4 F4 A4 - G4 F4 E4 D4 E4 - C4 D4 E4 F4 G4 - F4 E4 C4 A3 D4 - - A4 - B4 C5 B4 A4 G4 - A4 F4 E4 D4 F4 G4 A4 G4 F4 E4 D4 C4 E4 D4 - .',
    bass: 'D3 . D3 A2 . D3 D3 . D3 C3 . C3 D3 . D3 A2 . D3 F3 . E3 D3 . C3', drum: 'b . p P . p b p p P . p',
  },
  jefe: {
    step: 0.18, drone: [73.4, 77.8],
    lead: 'D4 - - . . Eb4 D4 - C4 . . . D4 - F4 Eb4 - D4 C4 - Bb3 A3 - - . . . D4 - Eb4 F4 - Ab4 G4 - F4 Eb4 - D4 Eb4 - C4 D4 - - . . .',
    bass: 'D2 . . D2 . . Eb2 . . D2 . . D2 . . D2 . D2 C2 . . Eb2 . .', drum: 'b . . b . . P . p b . .',
  },
};
export type SongId = keyof typeof SONGS;

const cells = (s: string): string[] => (s ? s.split(' ') : []);
const parsed = new Map<Song, { lead: string[]; bass: string[]; drum: string[] }>();

/** Programa la corchea `i` en el instante del kit. */
export function playStep(song: Song, i: number, k: Kit): void {
  if (!parsed.has(song)) parsed.set(song, { lead: cells(song.lead), bass: cells(song.bass), drum: cells(song.drum) });
  const { lead, bass, drum } = parsed.get(song)!;
  const voice = (v: string[], play: (f: number, dur: number) => void) => {
    const n = v[i % v.length];
    if (!n || n === '.' || n === '-') return;
    let len = 1;
    while (len < v.length && v[(i + len) % v.length] === '-') len++;
    play(hz(n), len * song.step);
  };
  // Cuerda pulsada con un poco de aire, como un arpa pequeña.
  voice(lead, (f, d) => k.tone({ f, dur: d + 0.35, vol: 0.13, attack: 0.008 }).tone({ f: f * 2.003, dur: d * 0.6 + 0.1, vol: 0.035, type: 'sine' }));
  voice(bass, (f, d) => k.tone({ f, dur: d + 0.15, vol: 0.2, type: 'sine', attack: 0.01 }).tone({ f, dur: d, vol: 0.05 }));
  const hit = drum[i % drum.length];
  if (hit === 'b') k.tone({ f: 105, to: 46, dur: 0.22, vol: 0.4, type: 'sine' });
  if (hit === 'p' || hit === 'P') k.noise({ f: 6500, q: 1.2, dur: hit === 'P' ? 0.12 : 0.06, vol: hit === 'P' ? 0.12 : 0.06 });
}
