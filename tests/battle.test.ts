import { describe, expect, it } from 'vitest';
import { autoAction } from '../src/combat/autoplay';
import { Battle, PARRY_MP, type Action, type BattleEvent, type Reaction } from '../src/combat/battle';
import { affinity, baseDamage } from '../src/combat/formulas';
import { seeded } from '../src/combat/rng';
import { getStatus, statsAt } from '../src/combat/unit';
import { CHARACTERS } from '../src/data/characters';
import { MANADA, O_QUE_SOSTEN, PROBA_PINCHEROTO, URCO, VOLTA } from '../src/data/encounters';
import { SKILLS } from '../src/data/skills';
import type { Encounter } from '../src/data/types';

const make = (seed = 1, order?: string[]) => new Battle(O_QUE_SOSTEN, seeded(seed), order);
const BOSS = 'sosten#0';

/** Avanza hasta el turno de alguien; mientras tanto los demás se defienden. */
function until(b: Battle, id: string): BattleEvent[] {
  const all: BattleEvent[] = [];
  for (let i = 0; i < 200; i++) {
    all.push(...b.advance());
    if (!b.actor || b.actor.id === id) return all;
    all.push(...b.perform(b.actor.enemy ? b.enemyAction() : { type: 'skill', skill: 'defend' }));
  }
  throw new Error(`Nunca le toca a ${id}`);
}

function kill(b: Battle, id: string) {
  const u = b.unit(id);
  u.hp = 0;
  u.statuses = [];
}

describe('fórmulas', () => {
  it('stats de nivel 1 = tabla del GDD + arma', () => {
    expect(statsAt(CHARACTERS.breixo, 1)).toEqual({ hp: 62, mp: 16, atq: 18, def: 11, mag: 10, vel: 10 });
  });
  it('aplica físico, mágico y debilidad', () => {
    const b = make();
    const boss = b.unit(BOSS), breixo = b.unit('breixo'), cernu = b.unit('cernu');
    expect(baseDamage(breixo, boss, SKILLS.attack)).toBeCloseTo(breixo.stats.atq - boss.stats.def / 2);
    expect(baseDamage(cernu, boss, SKILLS.lostrego)).toBeCloseTo((cernu.stats.mag * 1.6 - boss.stats.mag / 2) * 1.5);
    expect(affinity(boss, 'agua')).toBe('resist');
  });
  it('nunca baja de 1', () => {
    const b = make();
    b.unit(BOSS).stats.def = 9999;
    expect(baseDamage(b.unit('eira'), b.unit(BOSS), SKILLS.attack)).toBe(1);
  });
});

describe('cola de turnos', () => {
  it('la previsión coincide con lo que ocurre', () => {
    const b = make();
    b.party.forEach((u) => (u.hp = u.stats.hp = 99999));
    b.advance();
    const expected = b.upcoming(12).map((u) => u.id);
    const real: string[] = [];
    for (let i = 0; i < 12; i++) {
      real.push(b.actor!.id);
      b.perform(b.actor!.enemy ? b.enemyAction() : { type: 'skill', skill: 'defend' });
      b.advance();
    }
    expect(real).toEqual(expected);
  });
});

describe('relevo', () => {
  it('el suplente entra justo en el turno del caído y actúa', () => {
    const b = make();
    const t = b.unit('sabela').t;
    kill(b, 'sabela');
    const ev = until(b, 'eira');
    expect(ev).toContainEqual({ type: 'relief', slot: 3, out: 'sabela', in: 'eira' });
    expect(b.now).toBeCloseTo(t);
    expect(b.actor!.id).toBe('eira');
    expect(b.field[3].id).toBe('eira');
    expect(b.reserve[0].id).toBe('sabela');
  });
  it('la cola anuncia al suplente en lugar del caído', () => {
    const b = make();
    kill(b, 'cernu');
    const ids = b.upcoming(10).map((u) => u.id);
    expect(ids).toContain('eira');
    expect(ids).not.toContain('cernu');
  });
  it('si caen dos y hay un suplente, releva al que antes le tocaba', () => {
    const b = make();
    kill(b, 'xabarin');
    kill(b, 'sabela');
    until(b, 'eira');
    expect(b.field.map((u) => u.id)).toEqual(['breixo', 'xabarin', 'cernu', 'eira']);
  });
  it('si cae todo el campo, la reserva entra al instante y no hay derrota', () => {
    const b = make();
    until(b, BOSS);
    for (const u of b.field) { u.hp = 1; u.stats.mag = 0; u.statuses = []; }
    b.actor!.actions = 3;
    b.perform(b.enemyAction());
    expect(b.field.every((u) => u.hp === 0)).toBe(true);
    expect(b.result).toBeNull();
    const now = b.now;
    b.advance();
    expect(b.actor!.id).toBe('eira');
    expect(b.now).toBe(now);
  });
  it('sin nadie en pie, derrota', () => {
    const b = make();
    kill(b, 'eira');
    until(b, BOSS);
    for (const u of b.field) { u.hp = 1; u.statuses = []; }
    b.actor!.actions = 3;
    expect(b.perform(b.enemyAction()).at(-1)).toEqual({ type: 'end', result: 'defeat' });
  });
  it('levantar al caído antes de su turno cancela el relevo', () => {
    const b = make();
    b.items.ondas = 1;
    b.unit(BOSS).stats.atq = 0; // que un crítico no provoque otro relevo
    kill(b, 'xabarin');
    until(b, 'breixo');
    b.perform({ type: 'item', item: 'ondas', target: 'xabarin' });
    until(b, 'xabarin');
    expect(b.reserve[0].id).toBe('eira');
  });
  it('levantar a un caído en la reserva lo deja disponible para relevar', () => {
    const b = make();
    b.items.ondas = 1;
    b.unit(BOSS).stats.atq = 0; // que un crítico no provoque otro relevo
    kill(b, 'eira');
    kill(b, 'xabarin');
    until(b, 'breixo');
    b.perform({ type: 'item', item: 'ondas', target: 'eira' });
    until(b, 'eira');
    expect(b.field[1].id).toBe('eira');
  });
});

describe('acciones', () => {
  it('cambiar consume el turno y el entrante espera el suyo', () => {
    const b = make();
    until(b, 'breixo');
    const now = b.now;
    b.perform({ type: 'swap', reserve: 'eira' });
    expect(b.field[0].id).toBe('eira');
    expect(b.unit('eira').t).toBeCloseTo(now + 100 / b.unit('eira').stats.vel);
  });
  it('no permite cambiar por un caído ni gastar MP que no hay', () => {
    const b = make();
    kill(b, 'eira');
    until(b, 'breixo');
    expect(b.invalid({ type: 'swap', reserve: 'eira' })).not.toBeNull();
    b.actor!.mp = 0;
    expect(() => b.perform({ type: 'skill', skill: 'fio', target: BOSS })).toThrow();
  });
  it('Aguantar a liña desvía el golpe a Breixo y caduca en su turno', () => {
    const b = make();
    until(b, 'breixo');
    b.perform({ type: 'skill', skill: 'lina', target: 'sabela' });
    b.unit('sabela').statuses.push({ id: 'taunt', turns: 9, value: 0, sourceId: 'sabela' });
    const before = b.unit('sabela').hp;
    b.actor = b.unit(BOSS);
    b.perform(b.enemyAction());
    expect(b.unit('sabela').hp).toBe(before);
    expect(b.unit('breixo').hp).toBeLessThan(b.unit('breixo').stats.hp);
    until(b, 'breixo');
    expect(getStatus(b.unit('sabela'), 'cover')).toBeUndefined();
  });
  it('el veneno puede rematar al jefe y dar la victoria', () => {
    const b = make();
    const boss = b.unit(BOSS);
    boss.hp = 1;
    boss.statuses.push({ id: 'poison', turns: 3, value: 10, sourceId: 'eira' });
    expect(until(b, BOSS).at(-1)).toEqual({ type: 'end', result: 'victory' });
  });
  it('avisa un turno antes de la crecida', () => {
    const b = make();
    until(b, BOSS);
    b.actor!.actions = 2;
    expect(b.perform(b.enemyAction()).at(-1)?.type).toBe('message');
    expect(b.nextMove(b.unit(BOSS))).toBe('q_crecida');
  });
});

describe('el Urco', () => {
  /** Juega lo mejor posible: acierta todas las paradas y se cura o defiende si hace falta. */
  const best = (enc: Encounter, seed: number, act: (b: Battle) => Action) => {
    const b = new Battle(enc, seeded(seed)), foe: string[] = [];
    for (let i = 0; !b.result && i < 200; i++) {
      b.advance();
      if (!b.actor) continue;
      if (!b.actor.enemy) { b.perform(act(b)); continue; }
      const a = b.enemyAction() as Extract<Action, { type: 'skill' }>;
      foe.push(a.skill);
      b.perform(a, SKILLS[a.skill].hits!.map((): Reaction => 'parry'));
    }
    return { b, foe };
  };
  it('la primera vez no se le gana, ni parándolo todo y defendiéndose', () => {
    for (let seed = 1; seed <= 40; seed++) for (const skill of ['attack', 'defend']) {
      const { b, foe } = best(URCO, seed, () => ({ type: 'skill', skill, target: skill === 'attack' ? 'urco_mar#0' : undefined }));
      expect(b.result).toBe('defeat');
      expect(foe).toEqual(['u_dentada', 'u_dentada', 'u_marea']);
    }
  });
  it('sin parar nada se llega igual a la marea: da tiempo a aprender', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const b = new Battle(URCO, seeded(seed));
      for (let n = 0; n < 2;) {
        b.advance();
        if (b.actor!.enemy) { b.perform(b.enemyAction()); n++; } else b.perform({ type: 'skill', skill: 'attack', target: 'urco_mar#0' });
      }
      expect(b.result).toBeNull();
    }
  });
  it('en esa pelea no hay técnicas ni contragolpe', () => {
    const b = new Battle(URCO, seeded(1));
    until(b, 'breixo');
    expect(b.invalid({ type: 'skill', skill: 'ferro', target: 'urco_mar#0' })).not.toBeNull();
    b.actor = b.unit('urco_mar#0');
    expect(b.perform({ type: 'skill', skill: 'u_dentada', target: 'breixo' }, ['parry']).map((e) => e.type)).toEqual(['act', 'parry']);
  });
  it('al volver, el hierro encendido lo detiene sin matarlo', () => {
    const { b } = best(VOLTA, 3, autoAction);
    expect(b.result).toBe('victory');
    expect(b.unit('urco#0').hp).toBeGreaterThan(0);
  });
  it('distingue a los enemigos repetidos', () => {
    expect(new Battle(MANADA, seeded(1)).enemies.map((e) => e.name.at(-1))).toEqual(['A', 'B', 'C']);
  });
});

describe('defensa a tiempo', () => {
  /** El jefe ataca a Breixo con `skill` y el jugador responde. */
  function attack(skill: string, reactions: Reaction[], setup: (b: Battle) => void = () => {}) {
    const b = make(3);
    b.unit('breixo').mp = 0;
    setup(b);
    b.actor = b.unit(BOSS);
    return { b, ev: b.perform({ type: 'skill', skill, target: 'breixo' }, reactions) };
  }
  const full = (b: Battle) => b.unit('breixo').hp === b.unit('breixo').stats.hp;

  it('parar evita el daño, devuelve MP y responde', () => {
    const { b, ev } = attack('q_pancada', ['parry']);
    expect(full(b)).toBe(true);
    expect(b.unit('breixo').mp).toBe(PARRY_MP);
    expect(ev.some((e) => e.type === 'act' && e.skill === 'contra')).toBe(true);
    expect(b.unit(BOSS).hp).toBeLessThan(b.unit(BOSS).stats.hp);
  });
  it('esquivar evita el daño, sin MP ni respuesta', () => {
    const { b } = attack('q_pancada', ['dodge']);
    expect([full(b), b.unit('breixo').mp, b.unit(BOSS).hp]).toEqual([true, 0, b.unit(BOSS).stats.hp]);
  });
  it('en un ataque doble, parar solo uno deja pasar la mitad y no hay respuesta', () => {
    const lost = (r: Reaction[]) => {
      const { b } = attack('q_derrube', r, (x) => (x.unit('breixo').stats.hp = x.unit('breixo').hp = 999));
      expect(b.unit(BOSS).hp).toBe(b.unit(BOSS).stats.hp);
      return 999 - b.unit('breixo').hp;
    };
    expect(lost(['parry', null]) / lost([null, null])).toBeCloseTo(0.5, 1);
  });
  it('la Crecida no se para: a tiempo se aguanta a la mitad', () => {
    const lost = (r: Reaction[]) => {
      const { b, ev } = attack('q_crecida', r, (x) => x.field.forEach((u) => (u.stats.hp = u.hp = 999)));
      expect(ev.some((e) => e.type === 'act' && e.skill === 'contra')).toBe(false);
      return b.field.reduce((n, u) => n + 999 - u.hp, 0);
    };
    expect(lost(['parry']) / lost([null])).toBeCloseTo(0.5, 1);
  });
  it('si alguien cubre, es quien para', () => {
    const { b, ev } = attack('q_pancada', ['parry'], (x) => x.unit('breixo').statuses.push({ id: 'cover', turns: 1, value: 0, sourceId: 'xabarin' }));
    expect(ev.find((e) => e.type === 'parry')).toMatchObject({ unit: 'xabarin' });
    expect(full(b)).toBe(true);
  });
  it('la respuesta puede dar la victoria', () => {
    const { b } = attack('q_pancada', ['parry'], (x) => (x.unit(BOSS).hp = 1));
    expect(b.result).toBe('victory');
  });
});

describe('Pincheroto', () => {
  const trial = (seed = 1) => new Battle(PROBA_PINCHEROTO, seeded(seed));
  const echoes = (ev: BattleEvent[]) => ev.filter((e) => e.type === 'act' && e.echo);

  it('la criatura repite a la mitad en su siguiente turno, una sola vez y sin gastar MP', () => {
    const b = trial();
    until(b, 'pincheroto');
    const hit = b.perform({ type: 'skill', skill: 'londra', target: BOSS }).find((e) => e.type === 'damage')!;
    const mp = b.unit('pincheroto').mp;
    const ev = until(b, 'pincheroto');
    expect(echoes(ev)).toHaveLength(1);
    const again = ev[ev.findIndex((e) => e.type === 'act' && e.echo) + 1];
    if (hit.type !== 'damage' || again.type !== 'damage') throw new Error('Falta el daño');
    // Variación de ±10 % en ambas tiradas.
    expect(again.amount / hit.amount).toBeGreaterThan(0.35);
    expect(again.amount / hit.amount).toBeLessThan(0.7);
    expect(b.unit('pincheroto').mp).toBe(mp);
    b.perform({ type: 'skill', skill: 'defend' });
    expect(echoes(until(b, 'pincheroto'))).toHaveLength(0);
  });
  it('si cae o se retira, la criatura se va', () => {
    const b = trial();
    until(b, 'pincheroto');
    b.perform({ type: 'skill', skill: 'londra', target: BOSS });
    b.actor = b.unit('pincheroto');
    b.perform({ type: 'swap', reserve: 'cernu' });
    expect(b.unit('pincheroto').echo).toBeUndefined();

    const c = trial();
    until(c, 'pincheroto');
    c.perform({ type: 'skill', skill: 'londra', target: BOSS });
    c.unit('pincheroto').hp = 1;
    c.unit('pincheroto').statuses.push({ id: 'taunt', turns: 9, value: 0, sourceId: 'pincheroto' });
    c.actor = c.unit(BOSS);
    c.perform({ type: 'skill', skill: 'q_pancada', target: 'pincheroto' });
    expect(c.unit('pincheroto').hp).toBe(0);
    expect(c.unit('pincheroto').echo).toBeUndefined();
  });
  it('la repetición puede rematar al jefe y dar la victoria', () => {
    const b = trial();
    until(b, 'pincheroto');
    b.perform({ type: 'skill', skill: 'londra', target: BOSS });
    b.unit(BOSS).hp = 1;
    b.unit(BOSS).t = 1e6;
    until(b, 'pincheroto');
    expect(b.result).toBe('victory');
  });
  it('la madera arde y aguanta el agua', () => {
    const u = trial().unit('pincheroto');
    expect([affinity(u, 'fuego'), affinity(u, 'agua'), affinity(u, 'tierra')]).toEqual(['weak', 'resist', 'resist']);
  });
});

it.each([O_QUE_SOSTEN, PROBA_PINCHEROTO])('500 combates completos respetan los invariantes ($id)', (encounter) => {
  const broken: string[] = [];
  for (let seed = 1; seed <= 500; seed++) {
    const b = new Battle(encounter, seeded(seed));
    for (let turns = 0; !b.result; turns++) {
      b.advance();
      if (b.actor) b.perform(b.actor.enemy ? b.enemyAction() : autoAction(b));
      const ok = new Set(b.party.map((u) => u.id)).size === encounter.party.length
        && [...b.party, ...b.enemies].every((u) => u.hp >= 0 && u.hp <= u.stats.hp && u.mp >= 0)
        && Object.values(b.items).every((n) => n >= 0);
      if (!ok || turns >= 400) {
        broken.push(`semilla ${seed}, turno ${turns}`);
        break;
      }
    }
  }
  expect(broken).toEqual([]);
});
