/** Idiomas. El juego está escrito en castellano; en gallego, cada frase se busca al pintarla. */
export type Lang = 'es' | 'gl';
const KEY = 'bretema.idioma';

const exact = new Map<string, string>();
/** Frases con huecos: «{} monedas». Las que tienen más letra fija van primero. */
const shapes: { re: RegExp; to: string; fixed: number }[] = [];
for (const list of Object.values(import.meta.glob<[string, string][]>('../data/gl/*.ts', { eager: true, import: 'default' }))) {
  for (const [es, raw] of list) {
    const gl = raw === '=' ? es : raw;
    if (!es.includes('{}')) { exact.set(es, gl); continue; }
    // Dos huecos seguidos cuentan como uno.
    const parts = es.replace(/(\{\})+/g, '{}').split('{}').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    shapes.push({ re: new RegExp(`^${parts.join('(.+?)')}$`), to: gl.replace(/(\{\})+/g, '{}'), fixed: es.replace(/\{\}/g, '').length });
  }
}
shapes.sort((a, b) => b.fixed - a.fixed);

let lang: Lang = 'es';
const cache = new Map<string, string>();
/** Lo que se ha pedido en gallego y no está. Lo miran las pruebas. */
export const missing = new Set<string>();

export const language = (): Lang => lang;
export function setLang(to: Lang, remember = true): void {
  lang = to;
  if (typeof document !== 'undefined') document.documentElement.lang = to;
  if (remember) try { localStorage.setItem(KEY, to); } catch { /* sin memoria */ }
}
/** El idioma elegido o, la primera vez, el del navegador. */
export function startLang(): void {
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* sin memoria */ }
  setLang(saved === 'gl' || saved === 'es' ? saved : navigator.language.startsWith('gl') ? 'gl' : 'es', false);
}

export function tr(s: string): string {
  if (lang === 'es' || !s) return s;
  let to = exact.get(s) ?? cache.get(s);
  if (to !== undefined) return to;
  for (const m of shapes) {
    const hit = m.re.exec(s);
    if (!hit) continue;
    let i = 1;
    to = m.to.replace(/\{\}/g, () => tr(hit[i++]));
    break;
  }
  if (to === undefined) { missing.add(s); to = s; }
  if (cache.size > 2000) cache.clear();
  cache.set(s, to);
  return to;
}
