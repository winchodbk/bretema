import type { EnemyDef } from './types';

const list: EnemyDef[] = [
  {
    id: 'sosten', name: 'O Que Sostén', xp: 150, boss: true, big: true,
    stats: { hp: 760, mp: 0, atq: 63, def: 18, mag: 52, vel: 11 },
    weak: ['trueno'], resist: ['agua'],
    pattern: ['q_pancada', 'q_derrube', 'q_pancada', 'q_crecida'],
    warnings: { q_crecida: 'El río se retira y deja las piedras al aire. Va a volver.' },
    steal: { item: 'ondas', chance: 0.5 },
  },
  {
    // El perro negro que sale del mar a llevarse a alguien. Aquí no hay nada que hacer.
    id: 'urco_mar', name: 'O Urco', xp: 0, boss: true,
    stats: { hp: 999, mp: 0, atq: 26, def: 90, mag: 60, vel: 9 },
    weak: [], resist: ['fuego', 'agua', 'tierra', 'trueno', 'oscuro'],
    pattern: ['u_dentada', 'u_dentada', 'u_marea'],
    warnings: { u_marea: 'El Urco levanta la cabeza. El mar se levanta con él.' },
  },
  {
    id: 'urco', name: 'O Urco', xp: 24, boss: true,
    stats: { hp: 120, mp: 0, atq: 20, def: 6, mag: 10, vel: 9 },
    weak: ['fuego'], resist: ['agua'],
    pattern: ['u_dentada', 'u_dentada', 'u_cadea'],
    mercy: { at: 0.15, line: 'El Urco se para. Ya no sabe si llevarte o seguirte.' },
  },
  {
    id: 'lobo', name: 'Lobo da néboa', xp: 8,
    stats: { hp: 26, mp: 0, atq: 13, def: 4, mag: 2, vel: 11 },
    weak: ['fuego'], resist: [],
    pattern: ['l_dentada', 'l_dentada', 'l_salto'],
  },
  {
    id: 'afogado', name: 'Afogado', xp: 20,
    stats: { hp: 56, mp: 0, atq: 26, def: 8, mag: 4, vel: 6 },
    weak: ['trueno'], resist: ['agua'],
    pattern: ['a_aperta', 'a_arrastre'],
  },
  {
    // Pequeño, cojo y con la mano agujereada: amaga más que pega.
    id: 'trasno', name: 'Trasno', xp: 6,
    stats: { hp: 42, mp: 0, atq: 22, def: 6, mag: 6, vel: 15 },
    weak: ['fuego'], resist: ['tierra'],
    pattern: ['t_couce', 't_couce', 't_trapela'],
    steal: { item: 'pan', chance: 0.7 },
  },
  {
    // Lo que queda de un muerto cuando ya se lo han bebido.
    id: 'sombra', name: 'Sombra baleira', xp: 9,
    stats: { hp: 62, mp: 0, atq: 10, def: 6, mag: 30, vel: 10 },
    weak: ['sagrado'], resist: ['oscuro'],
    pattern: ['s_toque', 's_nome', 's_toque'],
  },
  {
    id: 'lavandeira', name: 'Lavandeira', xp: 16,
    stats: { hp: 92, mp: 0, atq: 12, def: 8, mag: 34, vel: 8 },
    weak: ['fuego'], resist: ['agua'],
    pattern: ['d_saba', 'd_lavar'],
    steal: { item: 'mel', chance: 0.6 },
  },
  {
    id: 'vixia', name: 'Vixía de Lupa', xp: 20,
    stats: { hp: 60, mp: 0, atq: 26, def: 12, mag: 4, vel: 9 },
    weak: ['trueno'], resist: [],
    pattern: ['v_lanza', 'v_dobre', 'v_lanza'],
    steal: { item: 'mel', chance: 0.5 },
  },
  {
    id: 'caturo', name: 'Caturo', xp: 80, boss: true,
    stats: { hp: 440, mp: 0, atq: 64, def: 12, mag: 10, vel: 9 },
    weak: ['trueno'], resist: [],
    pattern: ['c_gancho', 'c_cadea', 'c_gancho', 'c_sal'],
    drain: { from: 'estaca', amount: 18, line: 'Las estacas beben de Sabela.' },
    steal: { item: 'pan', chance: 0.6 },
  },
  {
    id: 'estaca', name: 'Estaca', xp: 0, inert: true,
    stats: { hp: 40, mp: 0, atq: 0, def: 4, mag: 4, vel: 1 },
    weak: ['fuego'], resist: ['agua'],
    pattern: [],
  },
  {
    // Se sienta en el pecho de quien duerme. Si se le echan granos, los cuenta: solo sabe hasta cien.
    id: 'tardo', name: 'Tardo', xp: 16,
    stats: { hp: 110, mp: 0, atq: 50, def: 9, mag: 40, vel: 12 },
    weak: ['sagrado'], resist: ['oscuro'],
    pattern: ['o_peso', 'o_sono', 'o_peso'],
    steal: { item: 'pan', chance: 0.6 },
  },
  {
    id: 'xabarin', name: 'Xabarín', xp: 100, boss: true,
    stats: { hp: 880, mp: 0, atq: 74, def: 20, mag: 6, vel: 14 },
    weak: ['trueno'], resist: ['tierra'],
    pattern: ['x_cabezada', 'x_cabezada', 'x_escarba', 'x_embiste'],
    warnings: { x_embiste: 'Va a embestir. Defiéndete, cúbrete o ciégalo.' },
    mercy: { at: 0.3, line: 'La máscara se raja de arriba abajo. Xabarín se para.' },
    steal: { item: 'mel', chance: 0.6 },
  },
  {
    id: 'lexionario', name: 'Lexionario', xp: 18,
    stats: { hp: 150, mp: 0, atq: 74, def: 20, mag: 4, vel: 9 },
    weak: ['trueno'], resist: [],
    pattern: ['r_pilum', 'r_gladio', 'r_escudo', 'r_gladio'],
    steal: { item: 'pan', chance: 0.7 },
  },
  {
    id: 'sagitario', name: 'Sagitario', xp: 16,
    stats: { hp: 115, mp: 0, atq: 72, def: 10, mag: 4, vel: 14 },
    weak: ['fuego'], resist: [],
    pattern: ['r_frecha', 'r_frecha', 'r_pilum'],
    steal: { item: 'mel', chance: 0.5 },
  },
  {
    id: 'decurion', name: 'Decio, decurión', xp: 130, boss: true,
    stats: { hp: 850, mp: 0, atq: 80, def: 22, mag: 8, vel: 14 },
    weak: ['trueno'], resist: [],
    pattern: ['r_spatha', 'r_escudo', 'r_spatha', 'r_carga'],
    warnings: { r_carga: 'Decio levanta el brazo. La línea va a cargar.' },
    steal: { item: 'ondas', chance: 0.5 },
  },
  {
    id: 'cobra', name: 'Cóbrega', xp: 22,
    stats: { hp: 125, mp: 0, atq: 76, def: 12, mag: 36, vel: 15 },
    weak: ['agua'], resist: ['tierra'],
    pattern: ['b_dente', 'b_cuspe', 'b_dente'],
  },
  {
    // Un solo ojo y ninguna malicia: guarda lo que le dijeron que guardase.
    id: 'ollaparo', name: 'Olláparo', xp: 90, boss: true,
    stats: { hp: 900, mp: 0, atq: 100, def: 18, mag: 6, vel: 11 },
    weak: ['oscuro'], resist: ['tierra'],
    pattern: ['g_maza', 'g_maza', 'g_pisada'],
    warnings: { g_pisada: 'El olláparo busca dónde pisar.' },
    steal: { item: 'pan', chance: 0.9 },
  },
  {
    id: 'serpe', name: 'A Serpe do Pico', xp: 190, boss: true, big: true,
    stats: { hp: 1350, mp: 0, atq: 72, def: 24, mag: 44, vel: 12 },
    weak: ['agua'], resist: ['fuego', 'tierra'],
    pattern: ['e_cola', 'e_morde', 'e_cola', 'e_alento'],
    warnings: { e_alento: 'La sierpe se hincha. La piedra de alrededor se calienta.' },
    phase: { at: 0.4, pattern: ['e_morde', 'e_alento', 'e_cola'], line: 'Se le cae la piel vieja. Debajo hay más.' },
    steal: { item: 'ondas', chance: 0.5 },
  },
  {
    id: 'lupa', name: 'Lupa', xp: 200, boss: true,
    stats: { hp: 1300, mp: 0, atq: 82, def: 20, mag: 60, vel: 17 },
    weak: ['sagrado'], resist: ['oscuro'],
    pattern: ['k_fio', 'k_coitelo', 'k_fio', 'k_pranto'],
    warnings: { k_pranto: 'Lupa se lleva las manos a la garganta.' },
    drain: { from: 'fio', amount: 40, line: 'Los hilos le devuelven lo que pierde.' },
    mercy: { at: 0.12, line: 'Lupa suelta el cuchillo. No lo había cogido ella.' },
    steal: { item: 'ondas', chance: 0.5 },
  },
  {
    id: 'fio', name: 'Fío', xp: 0, inert: true,
    stats: { hp: 150, mp: 0, atq: 0, def: 10, mag: 4, vel: 1 },
    weak: ['sagrado', 'fuego'], resist: ['oscuro'],
    pattern: [],
  },
  {
    // Un dedo de lo que hay más abajo.
    id: 'raigame', name: 'Raigame', xp: 34,
    stats: { hp: 270, mp: 0, atq: 110, def: 18, mag: 62, vel: 11 },
    weak: ['fuego'], resist: ['agua'],
    pattern: ['z_raiz', 'z_sorbo'],
  },
  {
    // Una sombra que lleva siglos abajo: ya no recuerda ni que no recuerda.
    id: 'esquecido', name: 'Esquecido', xp: 26,
    stats: { hp: 200, mp: 0, atq: 20, def: 14, mag: 70, vel: 12 },
    weak: ['sagrado'], resist: ['oscuro'],
    pattern: ['s_toque', 's_nome', 's_toque'],
  },
  {
    id: 'ente', name: 'O Que Bebe', xp: 400, boss: true, big: true,
    stats: { hp: 2300, mp: 0, atq: 92, def: 24, mag: 60, vel: 15 },
    weak: ['sagrado'], resist: ['oscuro', 'agua'],
    pattern: ['z_raiz', 'z_sorbo', 'z_raiz', 'z_sede'],
    warnings: { z_sede: 'Deja de moverse. Todo empieza a inclinarse hacia él.' },
    phase: { at: 0.5, pattern: ['z_nomes', 'z_sorbo', 'z_sede', 'z_raiz'], line: 'Se abre. Dentro hay gente, y mira hacia fuera.' },
    steal: { item: 'ondas', chance: 0.5 },
  },
];

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(list.map((e) => [e.id, e]));
