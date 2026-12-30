/** Lo que comparten los guiones de todos los capítulos. */
import type { Line } from '../data/script';
import type { Prowler } from '../data/dungeons';
import { members, type Checkpoint } from '../save';
import type { FIGHTS } from './fights';
import type { Actor, MapScene, Script } from './map';

export type Fight = keyof typeof FIGHTS;
export type StartFight = (id: Fight, won: () => void) => void;

/** El combate tapa el mapa: el guion no avanza hasta ganarlo. */
export const battleOn = (m: MapScene, fight: StartFight) => function* (id: Fight): Script {
  let won = false;
  fight(id, () => { won = true; });
  yield () => won;
  yield m.wait(0.6);
};

export interface Hooks {
  fight: StartFight;
  /** Guarda en ese punto. */
  save: (at: Checkpoint) => void;
  /** Se va a otro punto de la historia, con su mapa. Sin punto, al título. */
  go: (at?: Checkpoint) => void;
  recruit: (id: string) => void;
  dismiss: (id: string) => void;
}
export type Chapter = (m: MapScene, from: Checkpoint, h: Hooks) => void;

/** Herramientas de escena para un mapa. */
export function director(m: MapScene, h: Hooks) {
  const p = m.player, chat = (lines: Line[]) => function* (): Script { yield m.say(lines); };
  const flags = m.world!.flags;
  /** Sitios detrás de Breixo cuando mira a la derecha. */
  const BEHIND: [number, number][] = [[-20, 5], [-18, -15], [-38, -4], [-37, 13], [-56, 4]];
  const kit = {
    p, chat, flags, battle: battleOn(m, h.fight),
    /** Los compañeros salen de detrás de Breixo y se colocan a su espalda. */
    *gather(dir: Actor['dir'], skip: string[] = []): Generator<ReturnType<MapScene['wait']>, Record<string, Actor>> {
      p.dir = dir;
      m.low = true;
      const ids = members(m.world!).filter((id) => id !== 'breixo' && !skip.includes(id));
      const spin = ([x, y]: [number, number]): [number, number] => (dir === 'right' ? [x, y] : dir === 'left' ? [-x, y] : dir === 'up' ? [y, -x] : [y, x]);
      const who = ids.map((id) => m.add(id, p.x, p.y + 1, dir));
      yield m.all(...who.map((a, i) => { const [x, y] = spin(BEHIND[i]); return m.walk(a, p.x + x, p.y + y, 60); }));
      for (const a of who) a.dir = dir;
      return Object.fromEntries(who.map((a) => [a.id, a]));
    },
    /** Vuelven con él. */
    *fold(): Script {
      m.low = false;
      const who = members(m.world!).map((id) => m.actors.get(id)).filter((a): a is Actor => !!a && a !== p && !a.hidden);
      yield m.all(...who.map((a) => m.walk(a, p.x, p.y + 1, 70)));
      for (const a of who) a.hidden = true;
    },
    /** Quienes rondan: pelean al tocar al grupo. */
    patrol(list: Prowler[]): void {
      m.prowlers.push(...list.map((o, i) => {
        const a = m.add(o.look, o.from.x, o.from.y, 'down', `ronda${i}`);
        return { a, path: [{ ...o.from }, { ...o.to }], run: function* () {
          yield* kit.battle(o.fight as Fight);
          a.hidden = true;
        } };
      }));
    },
    /** Aparece en un punto de la historia sin escena de entrada. */
    place(x: number, y: number, dir: Actor['dir'], goal: string): void {
      Object.assign(p, { x, y, dir });
      m.snap();
      m.goal = goal;
    },
    examine(list: Record<string, Line[]>): void { for (const [id, lines] of Object.entries(list)) m.touch.set(id, chat(lines)); },
    lit(...ids: { x: number; y: number }[]): void { for (const l of ids) m.lights.push({ x: l.x, y: l.y, r: 44 }); },
    *leave(at?: Checkpoint): Script {
      h.go(at);
      yield () => false;
    },
  };
  return kit;
}
