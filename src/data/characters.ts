import type { CharacterDef } from './types';

const list: CharacterDef[] = [
  {
    id: 'breixo', name: 'Breixo', role: 'Guerrero',
    base: { hp: 62, mp: 16, atq: 14, def: 11, mag: 10, vel: 10 },
    growth: { hp: 8, mp: 2, atq: 1.8, def: 1.4, mag: 1.3, vel: 0.5 },
    weapon: { name: 'Espada corta de antenas', atq: 4, mag: 0 },
    crit: 0.05, joins: 1, limit: 'nove', learn: [[1, 'ferro'], [3, 'fio'], [6, 'salitre'], [8, 'lina'], [11, 'mare'], [16, 'fondo'], [22, 'novena'], [33, 'decima'], [42, 'marfonda']],
  },
  {
    id: 'cernu', name: 'Cernu', role: 'Druida',
    base: { hp: 48, mp: 30, atq: 7, def: 8, mag: 15, vel: 8 },
    growth: { hp: 5, mp: 3, atq: 0.7, def: 0.9, mag: 1.6, vel: 0.4 },
    weapon: { name: 'Bastón de tejo', atq: 2, mag: 4 },
    crit: 0.05, joins: 2, limit: 'fendido', learn: [[1, 'lostrego'], [3, 'casca'], [5, 'lume'], [10, 'treboada']],
  },
  {
    id: 'sabela', name: 'Sabela', role: 'Meiga',
    base: { hp: 46, mp: 32, atq: 6, def: 8, mag: 14, vel: 10 },
    growth: { hp: 5, mp: 3, atq: 0.7, def: 1, mag: 1.8, vel: 0.5 },
    weapon: { name: 'Hoz de bronce', atq: 2, mag: 3 },
    crit: 0.05, joins: 4, limit: 'compartido', learn: [[1, 'mans'], [3, 'luz'], [6, 'auga'], [12, 'nana'], [16, 'faro'], [21, 'arrolo'], [32, 'lumieira'], [41, 'alborada']],
  },
  {
    id: 'xabarin', name: 'Xabarín', role: 'Tanque',
    base: { hp: 88, mp: 8, atq: 16, def: 15, mag: 4, vel: 6 },
    growth: { hp: 12, mp: 1, atq: 2, def: 1.9, mag: 0.4, vel: 0.3 },
    weapon: { name: 'Maza de roble y hierro', atq: 5, mag: 0 },
    crit: 0.05, joins: 6, limit: 'bravo', learn: [[1, 'bruar'], [4, 'embestida'], [6, 'coiro'], [13, 'fozar'], [17, 'testarada'], [22, 'tremor'], [37, 'penaviva'], [46, 'aterra']],
  },
  {
    id: 'eira', name: 'Eira', role: 'Pícara',
    base: { hp: 50, mp: 14, atq: 12, def: 8, mag: 7, vel: 16 },
    growth: { hp: 6, mp: 2, atq: 1.6, def: 1, mag: 0.8, vel: 0.8 },
    weapon: { name: 'Par de puñales', atq: 3, mag: 0 },
    crit: 0.2, joins: 3, limit: 'cen', learn: [[1, 'man'], [3, 'gume'], [6, 'area'], [11, 'dousfios'], [16, 'paso'], [21, 'chuvia'], [34, 'dobrefondo'], [43, 'troco']],
  },
  {
    // Tocón vivo: aguanta el agua y la tierra, pero arde.
    id: 'pincheroto', name: 'Pincheroto', role: 'Invocador',
    base: { hp: 56, mp: 28, atq: 8, def: 12, mag: 14, vel: 7 },
    growth: { hp: 6, mp: 3, atq: 0.8, def: 1.3, mag: 1.7, vel: 0.3 },
    weapon: { name: 'Nariz de roble', atq: 2, mag: 4 },
    crit: 0.05, joins: 8, limit: 'fraga', learn: [[1, 'cervo'], [4, 'londra'], [7, 'curuxa'], [15, 'raices'], [18, 'souto'], [23, 'espinas'], [35, 'resio'], [44, 'cenanos']], weak: ['fuego'], resist: ['agua', 'tierra'],
  },
  {
    // Llega más verde que Cernu y crece más deprisa.
    id: 'artai', name: 'Artai', role: 'Aprendiz',
    base: { hp: 42, mp: 28, atq: 6, def: 6, mag: 13, vel: 11 },
    growth: { hp: 5, mp: 3, atq: 0.6, def: 0.8, mag: 2.3, vel: 0.5 },
    weapon: { name: 'Vara de avellano', atq: 1, mag: 3 },
    crit: 0.05, joins: 9, limit: 'choiva', learn: [[1, 'faisca'], [4, 'labarada'], [8, 'desatado'], [18, 'sarabia'], [21, 'raio'], [24, 'estrelas'], [36, 'borralla'], [45, 'trono']],
  },
];

export const CHARACTERS: Record<string, CharacterDef> = Object.fromEntries(list.map((c) => [c.id, c]));
