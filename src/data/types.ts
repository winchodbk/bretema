export type Element = 'agua' | 'fuego' | 'tierra' | 'trueno' | 'sagrado' | 'oscuro';

export interface Stats {
  hp: number;
  mp: number;
  atq: number;
  def: number;
  mag: number;
  vel: number;
}

export type StatusId = 'focus' | 'defUp' | 'defend' | 'cover' | 'taunt' | 'poison' | 'blind' | 'nameless';

export interface StatusSpec {
  id: StatusId;
  /** Turnos del portador. Los que duran "hasta el próximo turno" usan 1. */
  turns: number;
  /** defUp: fracción extra de DEF. poison: fracción del ATQ del atacante. */
  value?: number;
}

export type CreatureId = 'cervo' | 'londra' | 'curuxa';

export type TargetKind = 'enemy' | 'enemies' | 'ally' | 'allies' | 'otherAlly' | 'self' | 'fallen';
export type SkillKind = 'physical' | 'magic' | 'heal' | 'status' | 'cleanse' | 'steal';

/** Golpes y amagos de un ataque, en segundos desde que arranca. Un amago se ve, pero no suena ni golpea. */
export interface Rhythm { hits: number[]; feints?: number[] }

export interface Skill {
  id: string;
  name: string;
  mp: number;
  desc: string;
  kind: SkillKind;
  target: TargetKind;
  power?: number;
  element?: Element;
  status?: StatusSpec;
  /** Criatura que acude. Se queda y repite a mitad de daño al empezar el siguiente turno de quien llama. */
  summon?: CreatureId;
  /** Golpes de un enemigo: segundos desde que arranca hasta cada impacto. Cada uno se puede parar o esquivar. */
  hits?: number[];
  /** Otras maneras de lanzarlo, de fácil a difícil: salen según lo bien que se esté defendiendo el jugador. */
  rhythms?: Rhythm[];
  /** Ataque especial: instantes, en segundos, en que hay que pulsar. Cada acierto lo hace más fuerte. */
  beats?: number[];
  /** No se puede parar ni esquivar: a tiempo, solo se aguanta con la mitad de daño. */
  brace?: boolean;
  /** Fracción de sus HP que paga quien la usa. Nunca mata. */
  cost?: number;
  /** Frase que se muestra al usarla (movimientos enemigos). */
  line?: string;
}

export interface Item {
  id: string;
  name: string;
  desc: string;
  target: TargetKind;
  hp?: number;
  mp?: number;
  /** Fracción de HP máximo con la que se levanta un caído. */
  revive?: number;
  /** Quita veneno y ceguera. */
  cleanse?: boolean;
  price: number;
}

export interface CharacterDef {
  id: string;
  name: string;
  role: string;
  base: Stats;
  growth: Stats;
  weapon: { name: string; atq: number; mag: number };
  crit: number;
  /** Nivel con el que se une. */
  joins: number;
  /** Técnicas y nivel en que se aprenden. */
  learn: [number, string][];
  /** Ataque especial: solo con un tercio de los HP o menos. */
  limit: string;
  weak?: Element[];
  resist?: Element[];
}

export interface EnemyDef {
  id: string;
  name: string;
  stats: Stats;
  weak: Element[];
  resist: Element[];
  /** Secuencia fija de movimientos que el enemigo repite. */
  pattern: string[];
  /** Aviso que se muestra cuando el PRÓXIMO movimiento es la clave. */
  warnings?: Record<string, string>;
  steal?: { item: string; chance: number };
  /** Experiencia que da a cada uno. */
  xp: number;
  /** Más grande que los héroes: solo los sellos y lo que guardan. */
  big?: boolean;
  /** Se detiene con esta fracción de HP: el combate se gana sin matarlo. */
  mercy?: { at: number; line: string };
  /** Cambia de movimientos, una vez, al bajar de esta fracción de HP. */
  phase?: { at: number; pattern: string[]; line: string; /** Si cambian, sus debilidades nuevas. */ weak?: Element[] };
  /** Muestra su barra de vida arriba. */
  boss?: boolean;
  /** No actúa ni hace falta destruirlo para ganar. */
  inert?: boolean;
  /** Al empezar su turno se cura `amount` por cada enemigo `from` en pie. */
  drain?: { from: string; amount: number; line: string };
}

export interface Encounter {
  id: string;
  /** Combate de aprendizaje: la señal de defensa acompaña hasta el impacto. */
  teach?: boolean;
  /** Cautivo que se une al caer todos los enemigos `when`. */
  rescue?: { unit: string; when: string };
  /** Se pierde pase lo que pase: sin técnicas ni respuestas, y la historia sigue por la derrota. */
  doomed?: boolean;
  level: number;
  /** Al enemigo se le puede llamar por su nombre, si se han encontrado: solo escucha tras cambiar de fase. */
  naming?: { flag: string; names: string[]; right: string; deaf: string; wrong: string; done: string };
  /** Multiplica el ATQ y el MAG de los enemigos: los de antes vuelven crecidos. */
  power?: number;
  /** Multiplica sus HP; sin él, lo mismo que `power`. */
  bulk?: number;
  /** Para cuántos está pensado, si se puede llegar con menos: afloja algo, pero no lo iguala. */
  crowd?: number;
  /** Parte de un nivel que da a quien llega con el nivel previsto. Sin ella, la suma de los enemigos. */
  gain?: number;
  party: string[];
  /** Quien entra en esta pelea sin ser aún del grupo. */
  guests?: string[];
  enemies: string[];
  items: Record<string, number>;
}
