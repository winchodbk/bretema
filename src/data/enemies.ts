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
    id: 'lobo', name: 'Lobo de la niebla', xp: 8,
    stats: { hp: 26, mp: 0, atq: 13, def: 4, mag: 2, vel: 11 },
    weak: ['fuego'], resist: [],
    pattern: ['l_dentada', 'l_dentada', 'l_salto'],
  },
  {
    // La que manda la manada, monte adentro.
    id: 'loba', name: 'Loba vieja', xp: 16,
    stats: { hp: 104, mp: 0, atq: 54, def: 9, mag: 6, vel: 15 },
    weak: ['fuego'], resist: [],
    pattern: ['l_dentada', 'l_salto', 'l_dentada'],
  },
  {
    id: 'afogado', name: 'Ahogado', xp: 20,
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
    id: 'sombra', name: 'Sombra hueca', xp: 9,
    stats: { hp: 62, mp: 0, atq: 10, def: 6, mag: 30, vel: 10 },
    weak: ['sagrado'], resist: ['oscuro'],
    pattern: ['s_toque', 's_nome', 's_toque'],
  },
  {
    id: 'lavandeira', name: 'Lavandeira', xp: 16,
    stats: { hp: 92, mp: 0, atq: 12, def: 8, mag: 34, vel: 8 },
    weak: ['oscuro'], resist: ['agua'],
    pattern: ['d_saba', 'd_lavar'],
    steal: { item: 'mel', chance: 0.6 },
  },
  {
    id: 'vixia', name: 'Vigía de Lupa', xp: 20,
    stats: { hp: 60, mp: 0, atq: 26, def: 12, mag: 4, vel: 9 },
    weak: ['trueno'], resist: [],
    pattern: ['v_lanza', 'v_dobre', 'v_lanza'],
    steal: { item: 'mel', chance: 0.5 },
  },
  {
    id: 'caturo', name: 'Caturo', xp: 80, boss: true,
    stats: { hp: 440, mp: 0, atq: 64, def: 12, mag: 10, vel: 9 },
    weak: ['agua'], resist: ['tierra'],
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
    weak: ['fuego'], resist: ['tierra'],
    pattern: ['x_cabezada', 'x_cabezada', 'x_escarba', 'x_embiste'],
    warnings: { x_embiste: 'Va a embestir. Defiéndete, cúbrete o ciégalo.' },
    mercy: { at: 0.3, line: 'La máscara se raja de arriba abajo. Xabarín se para.' },
    steal: { item: 'mel', chance: 0.6 },
  },
  {
    id: 'lexionario', name: 'Legionario', xp: 18,
    stats: { hp: 150, mp: 0, atq: 74, def: 20, mag: 4, vel: 9 },
    weak: ['tierra'], resist: [],
    pattern: ['r_pilum', 'r_gladio', 'r_escudo', 'r_gladio'],
    steal: { item: 'pan', chance: 0.7 },
  },
  {
    id: 'sagitario', name: 'Sagitario', xp: 16,
    stats: { hp: 115, mp: 0, atq: 72, def: 10, mag: 4, vel: 14 },
    weak: ['oscuro'], resist: [],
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
    id: 'serpe', name: 'La Sierpe del Pico', xp: 190, boss: true, big: true,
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
    id: 'fio', name: 'Hilo', xp: 0, inert: true,
    stats: { hp: 150, mp: 0, atq: 0, def: 10, mag: 4, vel: 1 },
    weak: ['fuego'], resist: ['oscuro'],
    pattern: [],
  },
  {
    // Pide que le peguen: es la única manera de quitarse la piel vieja.
    id: 'vella', name: 'Cóbrega vieja', xp: 60, boss: true,
    stats: { hp: 620, mp: 0, atq: 82, def: 16, mag: 40, vel: 14 },
    weak: ['oscuro'], resist: ['tierra'],
    pattern: ['b_dente', 'e_cola', 'b_cuspe', 'e_cola'],
    mercy: { at: 0.2, line: 'La piel vieja se raja. La cóbrega cierra los ojos de gusto.' },
    steal: { item: 'mel', chance: 0.6 },
  },
  {
    // El padre de Sabela. Toca para que nadie oiga a los muertos, y él es uno.
    id: 'amaro', name: 'Amaro, el que toca', xp: 120, boss: true,
    stats: { hp: 900, mp: 0, atq: 60, def: 18, mag: 62, vel: 11 },
    weak: ['tierra'], resist: ['agua'],
    pattern: ['n_toque', 'n_corrente', 'n_toque', 'n_asolagar'],
    warnings: { n_asolagar: 'Amaro llena los pulmones. Las paredes empiezan a sudar.' },
    phase: { at: 0.5, pattern: ['n_corrente', 'n_asolagar', 'n_toque'], line: 'Toca más fuerte. Ya casi no se oye a Sabela.' },
    mercy: { at: 0.1, line: 'A Amaro se le acaba el aire que guardaba.' },
    steal: { item: 'augardente', chance: 0.6 },
  },
  {
    // El séptimo hijo. Muerde como quien pide perdón.
    id: 'lobishome', name: 'O sétimo fillo', xp: 150, boss: true,
    stats: { hp: 1000, mp: 0, atq: 88, def: 18, mag: 30, vel: 19 },
    weak: ['fuego'], resist: ['oscuro'],
    pattern: ['w_dentada', 'w_dentada', 'w_ouveo', 'w_salto'],
    warnings: { w_salto: 'El lobo se agacha detrás del fuego. Va a saltar sobre todos.' },
    mercy: { at: 0.12, line: 'El lobo se tumba. La piel le queda grande.' },
    steal: { item: 'caldo', chance: 0.6 },
  },
  {
    id: 'raposo', name: 'Raposo', xp: 12,
    stats: { hp: 78, mp: 0, atq: 46, def: 7, mag: 10, vel: 18 },
    weak: ['trueno'], resist: [],
    pattern: ['w_dentada', 't_trapela', 'w_dentada'],
    steal: { item: 'pan', chance: 0.8 },
  },
  {
    // Una luz que anda sola por el monte y no lleva a ningún sitio.
    id: 'fogo', name: 'Fuego fatuo', xp: 14,
    stats: { hp: 74, mp: 0, atq: 10, def: 5, mag: 44, vel: 13 },
    weak: ['agua'], resist: ['fuego', 'oscuro'],
    pattern: ['f_lapa', 'f_engano', 'f_lapa'],
  },
  {
    id: 'morcego', name: 'Murciélago', xp: 10,
    stats: { hp: 48, mp: 0, atq: 24, def: 5, mag: 18, vel: 17 },
    weak: ['trueno'], resist: ['oscuro'],
    pattern: ['m_picado', 'm_picado', 'm_chio'],
  },
  {
    // Un peñasco que se cansó de estar quieto.
    id: 'penedo', name: 'Penedo', xp: 26,
    stats: { hp: 190, mp: 0, atq: 74, def: 28, mag: 6, vel: 6 },
    weak: ['tierra'], resist: ['fuego', 'trueno'],
    pattern: ['p_croio', 'p_croio', 'p_derrubo'],
    warnings: { p_derrubo: 'El penedo se inclina hacia vosotros.' },
  },
  {
    id: 'sapo', name: 'Sapo de pozo', xp: 14,
    stats: { hp: 84, mp: 0, atq: 28, def: 9, mag: 26, vel: 9 },
    weak: ['oscuro'], resist: ['agua'],
    pattern: ['i_lingua', 'i_bufo', 'i_lingua'],
    steal: { item: 'triaga', chance: 0.7 },
  },
  {
    // Honda de cuero y bolsa de cantos: mojada no vale para nada.
    id: 'fundeiro', name: 'Hondero', xp: 16,
    stats: { hp: 110, mp: 0, atq: 70, def: 9, mag: 4, vel: 15 },
    weak: ['agua'], resist: [],
    pattern: ['r_frecha', 'p_croio', 'r_frecha'],
    steal: { item: 'pan', chance: 0.6 },
  },
  {
    // La meiga que entra de noche por las rendijas y sorbe a los que duermen.
    id: 'chuchona', name: 'Chuchona', xp: 24,
    stats: { hp: 96, mp: 0, atq: 28, def: 9, mag: 20, vel: 16 },
    weak: ['fuego'], resist: ['oscuro'],
    pattern: ['j_chuchar', 'm_chio', 'j_chuchar'],
    steal: { item: 'mel', chance: 0.6 },
  },
  {
    // Trae la tormenta debajo del sombrero.
    id: 'nubeiro', name: 'Nubeiro', xp: 30,
    stats: { hp: 130, mp: 0, atq: 20, def: 10, mag: 46, vel: 10 },
    weak: ['tierra'], resist: ['trueno', 'agua'],
    pattern: ['h_raio', 'h_sarabia', 'h_raio'],
    warnings: { h_sarabia: 'El nubeiro se agarra el sombrero con las dos manos.' },
    steal: { item: 'augardente', chance: 0.4 },
  },
  {
    // De tanto esperar a la puerta se les secó hasta el nombre.
    id: 'sedento', name: 'Sediento', xp: 28,
    stats: { hp: 215, mp: 0, atq: 70, def: 12, mag: 66, vel: 9 },
    weak: ['agua'], resist: ['oscuro'],
    pattern: ['v_grolo', 'a_aperta', 'v_grolo'],
  },
  {
    // Un dedo de lo que hay más abajo.
    id: 'raigame', name: 'Raigón', xp: 34,
    stats: { hp: 270, mp: 0, atq: 110, def: 18, mag: 62, vel: 11 },
    weak: ['fuego'], resist: ['agua'],
    pattern: ['z_raiz', 'z_sorbo'],
  },
  {
    // Una sombra que lleva siglos abajo: ya no recuerda ni que no recuerda.
    id: 'esquecido', name: 'Olvidado', xp: 26,
    stats: { hp: 200, mp: 0, atq: 20, def: 14, mag: 70, vel: 12 },
    weak: ['trueno'], resist: ['oscuro'],
    pattern: ['s_toque', 's_nome', 's_toque'],
  },
  {
    // Los que encienden luces para que los barcos se equivoquen de costa.
    id: 'raqueiro', name: 'Raqueiro', xp: 30,
    stats: { hp: 200, mp: 0, atq: 88, def: 16, mag: 50, vel: 13 },
    weak: ['agua'], resist: [],
    pattern: ['y_garfio', 'y_fanal', 'y_garfio'],
    steal: { item: 'augardente', chance: 0.4 },
  },
  {
    id: 'corvo', name: 'Cuervo del cabo', xp: 22,
    stats: { hp: 150, mp: 0, atq: 82, def: 10, mag: 40, vel: 20 },
    weak: ['sagrado'], resist: ['oscuro'],
    pattern: ['m_picado', 'y_peteiro', 'm_picado'],
    steal: { item: 'mel', chance: 0.5 },
  },
  {
    // Una centolla con más años que el faro. El caparazón solo cede a pedradas.
    id: 'centola', name: 'Centolla vieja', xp: 32,
    stats: { hp: 230, mp: 0, atq: 92, def: 32, mag: 30, vel: 7 },
    weak: ['tierra'], resist: ['agua', 'fuego'],
    pattern: ['y_tenaza', 'i_bufo', 'y_tenaza'],
    steal: { item: 'caldo', chance: 0.4 },
  },
  {
    // Guarda que nadie se vuelva del camino de los muertos. Nadie le avisó de que ya no pasan.
    id: 'vakner', name: 'O Vákner', xp: 220, boss: true,
    stats: { hp: 1500, mp: 0, atq: 94, def: 22, mag: 40, vel: 17 },
    weak: ['sagrado'], resist: ['oscuro'],
    pattern: ['y_gadoupa', 'w_dentada', 'y_gadoupa', 'y_paso'],
    warnings: { y_paso: 'El Vákner se pone entre vosotros y el camino de vuelta.' },
    phase: { at: 0.45, pattern: ['y_gadoupa', 'y_paso', 'w_dentada'], line: 'Se levanta sobre las patas de atrás. Era aún más alto.' },
    mercy: { at: 0.12, line: 'El Vákner baja la cabeza. Está muy cansado, y no de ahora.' },
    steal: { item: 'caldo', chance: 0.6 },
  },
  {
    // Se traga a los que esperan para que no pasen frío.
    id: 'sapovello', name: 'O Sapo Vello', xp: 220, boss: true,
    stats: { hp: 1700, mp: 0, atq: 82, def: 24, mag: 60, vel: 11 },
    weak: ['tierra'], resist: ['agua'],
    pattern: ['i_lingua', 'y_engulir', 'i_bufo', 'y_croar'],
    warnings: { y_croar: 'El sapo hincha la garganta. La hierba se tumba.' },
    mercy: { at: 0.1, line: 'El sapo tose. Algo se mueve en su barriga y quiere salir.' },
    steal: { item: 'triaga', chance: 0.8 },
  },
  {
    // El mismo de la playa. Vuelve a tener trabajo, y Breixo es el que le quedó a medias.
    id: 'urco_porta', name: 'O Urco', xp: 120, boss: true,
    stats: { hp: 1100, mp: 0, atq: 96, def: 20, mag: 50, vel: 15 },
    weak: ['fuego'], resist: ['agua'],
    pattern: ['l_dentada', 'u_cadea', 'l_salto', 'y_arrastre'],
    warnings: { y_arrastre: 'La cadena del Urco se tensa y arrastra piedras.' },
    mercy: { at: 0.2, line: 'El Urco se para. Vuelve a olerte. Hueles a vivo.' },
    steal: { item: 'ondas', chance: 0.4 },
  },
  {
    // El sol, harto de darse contra una puerta cerrada. Al ponerse rojo cambia lo que le duele.
    id: 'solpor', name: 'O Solpor', xp: 320, boss: true,
    stats: { hp: 2100, mp: 0, atq: 78, def: 24, mag: 78, vel: 15 },
    weak: ['agua'], resist: ['fuego', 'sagrado'],
    pattern: ['y_raiola', 'y_brasa', 'y_raiola', 'y_posta'],
    warnings: { y_posta: 'El sol toma aire. Las sombras se encogen.' },
    phase: { at: 0.5, pattern: ['y_brasa', 'y_posta', 'y_raiola'], line: 'El sol se pone rojo. Ya no teme al agua: teme a la noche.', weak: ['oscuro'] },
    mercy: { at: 0.06, line: 'El sol se detiene. Hacía mucho que nadie le enseñaba la puerta.' },
    steal: { item: 'ondas', chance: 0.6 },
  },
  {
    // Bruto llamó a los suyos desde la otra orilla y se dejó a uno. Contestó igual.
    id: 'respondeu', name: 'O Que Respondeu', xp: 400, boss: true,
    stats: { hp: 2100, mp: 0, atq: 90, def: 28, mag: 62, vel: 15 },
    weak: ['trueno'], resist: ['agua', 'oscuro'],
    pattern: ['x_lanza', 'x_nome', 'x_lanza', 'x_firme'],
    warnings: { x_firme: 'Se cuadra. Va a contestar a algo que nadie ha preguntado.' },
    phase: { at: 0.5, pattern: ['x_nome', 'x_lista', 'x_lanza', 'x_nome', 'x_firme'], line: 'Baja el escudo. Escucha, por si esta vez sí.' },
    steal: { item: 'augardente', chance: 0.6 },
  },
  {
    // Los que viven debajo desde antes de que hubiera arriba. Todo lo que tienen es de oro, y todo está contado.
    id: 'mouro', name: 'Mouro', xp: 60,
    stats: { hp: 210, mp: 0, atq: 92, def: 22, mag: 60, vel: 13 },
    weak: ['fuego'], resist: ['oscuro'],
    pattern: ['v_farpa', 'v_ouro', 'v_farpa'],
    steal: { item: 'augamel', chance: 0.4 },
  },
  {
    id: 'cintolo', name: 'O rei Cintolo', xp: 400, boss: true,
    stats: { hp: 1300, mp: 0, atq: 92, def: 26, mag: 64, vel: 14 },
    weak: ['sagrado'], resist: ['tierra', 'oscuro'],
    pattern: ['v_conta', 'v_ouro', 'v_conta', 'v_peche'],
    warnings: { v_peche: 'El rey cierra el puño. La cueva se encoge un poco.' },
    phase: { at: 0.45, pattern: ['v_ouro', 'v_peche', 'v_conta'], line: 'Ha perdido la cuenta. Eso sí que no lo perdona.' },
    steal: { item: 'augamel', chance: 0.8 },
  },
  {
    // Una brasa que se ha soltado de la madre.
    id: 'tizon', name: 'Tizón', xp: 60,
    stats: { hp: 180, mp: 0, atq: 40, def: 14, mag: 82, vel: 16 },
    weak: ['agua'], resist: ['fuego', 'tierra'],
    pattern: ['v_muxica', 'v_muxica', 'v_lingoa'],
  },
  {
    // No tiene maldad. Tiene hambre, que es peor.
    id: 'queima', name: 'A Queima', xp: 400, boss: true,
    stats: { hp: 1700, mp: 0, atq: 60, def: 24, mag: 88, vel: 17 },
    weak: ['oscuro'], resist: ['fuego', 'tierra'],
    pattern: ['v_lingoa', 'v_muxica', 'v_lingoa', 'v_queimada'],
    warnings: { v_queimada: 'El fuego se agacha. Va a tomar aire.' },
    phase: { at: 0.4, pattern: ['v_queimada', 'v_lingoa', 'v_muxica'], line: 'Se ha quedado en las brasas. Ahora sí se la puede mojar.', weak: ['agua', 'oscuro'] },
    steal: { item: 'empanada', chance: 0.6 },
  },
  {
    // Vuela delante de la tormenta para avisar. Avisa a picotazos.
    id: 'treboeiro', name: 'Pájaro de tormenta', xp: 60,
    stats: { hp: 190, mp: 0, atq: 84, def: 14, mag: 70, vel: 21 },
    weak: ['tierra'], resist: ['trueno'],
    pattern: ['v_farpa', 'v_lampo', 'm_picado'],
    steal: { item: 'augamel', chance: 0.3 },
  },
  {
    // Una nube con sombrero. Le preguntan mucho y contesta siempre lo mismo.
    id: 'tronante', name: 'O Tronante', xp: 400, boss: true,
    stats: { hp: 2000, mp: 0, atq: 70, def: 24, mag: 90, vel: 18 },
    weak: ['tierra'], resist: ['trueno', 'agua'],
    pattern: ['v_lampo', 'v_balde', 'v_lampo', 'v_trono'],
    warnings: { v_trono: 'Se hace un silencio muy corto. Es la luz, que va delante.' },
    phase: { at: 0.5, pattern: ['v_trono', 'v_lampo', 'v_lampo', 'v_balde'], line: 'Se le vuela el sombrero. No le ha hecho gracia.' },
    steal: { item: 'augamel', chance: 0.8 },
  },
  {
    id: 'terron', name: 'Terrón', xp: 60,
    stats: { hp: 260, mp: 0, atq: 96, def: 36, mag: 50, vel: 9 },
    weak: ['trueno'], resist: ['tierra', 'fuego'],
    pattern: ['v_barro', 'p_croio', 'v_viga'],
    steal: { item: 'empanada', chance: 0.4 },
  },
  {
    // Le han sacado lo de dentro a cestos. Se ha levantado a buscarlo.
    id: 'baleiro', name: 'O Monte Baleiro', xp: 400, boss: true,
    stats: { hp: 2300, mp: 0, atq: 100, def: 38, mag: 60, vel: 13 },
    weak: ['trueno'], resist: ['tierra', 'fuego'],
    pattern: ['v_viga', 'v_barro', 'v_viga', 'v_ruina'],
    warnings: { v_ruina: 'Cae polvo del techo. El monte ha dejado de sujetarse.' },
    phase: { at: 0.5, pattern: ['v_ruina', 'v_viga', 'v_barro', 'v_viga'], line: 'Se le cae la cara. Debajo hay galerías, y más galerías.' },
    steal: { item: 'empanada', chance: 0.8 },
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
