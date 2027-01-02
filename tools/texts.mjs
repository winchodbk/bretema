/** Saca los textos que se ven: `node tools/texts.mjs`. Los de plantilla llevan {} en cada hueco. */
import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';

const SKIP = /^(src\/data\/(gl|village|dungeons|wilds|afterlands)|src\/audio|src\/scenes\/(?!battle|title|atlas|trophies|saves)|src\/map\/(scenery|souls|walkers|minimap)|src\/combat\/(rng|autoplay|unit)|src\/ui\/(pixelfont|capitals|input|pad))/;
export function files(dir = 'src') { return readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : `${dir}/${f.name}`)).filter((f) => f.endsWith('.ts') && !SKIP.test(f)).sort(); }
/** ¿Se lee? Con espacio, o palabra en mayúscula, o con signos del castellano. */
const shown = (s) => /[a-záéíóúñ]/i.test(s) && (/^[^a-z#./<]/.test(s) || /[ ]/.test(s) || /[áéíóúñ¿¡…]/.test(s)) && !/^(#|[A-G][b#]?\d|\.|M\d)/.test(s) && !/^[\s.o#\-|_A-Z%~,=:]+$/.test(s) && !/(^| )(px|sans|2d|rgb)/.test(s);
export function texts(file) {
  const src = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true), out = [];
  const visit = (n) => {
    if (ts.isImportDeclaration(n) || ts.isTypeNode(n) || (ts.isCallExpression(n) && /^(document|console|matchMedia|addEventListener)/.test(n.expression.getText()))) return;
    if (ts.isPropertyAssignment(n) && ts.isStringLiteral(n.name)) return visit(n.initializer);
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) { if (shown(n.text)) out.push(n.text); return; }
    if (ts.isTemplateExpression(n)) { const s = n.head.text + n.templateSpans.map((x) => '{}' + x.literal.text).join(''); if (shown(s.replace(/\{\}/g, 'x')) && /[a-záéíóúñ]{2}/i.test(s.replace(/\{\}/g, ''))) out.push(s); }
    ts.forEachChild(n, visit);
  };
  visit(src);
  return out;
}
if (process.argv[1].endsWith('texts.mjs')) {
  const seen = new Set();
  for (const f of files()) { const list = texts(f).filter((s) => !seen.has(s) && seen.add(s)); if (list.length) console.log(`== ${f}\n${list.join('\n')}`); }
}
