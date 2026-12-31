import type { Skill } from './types';

const list: Skill[] = [
  { id: 'attack', name: 'Atacar', mp: 0, desc: 'Golpe con el arma.', kind: 'physical', target: 'enemy', power: 1 },
  { id: 'defend', name: 'Defender', mp: 0, desc: 'Recibe la mitad de daño hasta su próximo turno.', kind: 'status', target: 'self', status: { id: 'defend', turns: 1 } },

  { id: 'contra', name: 'Contragolpe', mp: 0, desc: 'Respuesta a una parada perfecta (×1,5).', kind: 'physical', target: 'enemy', power: 1.5 },

  // Breixo
  { id: 'fio', name: 'Fío do Alén', mp: 4, desc: 'Corte Sagrado (×1,4).', kind: 'physical', target: 'enemy', power: 1.4, element: 'sagrado' },
  { id: 'ferro', name: 'Ferro aceso', mp: 4, desc: 'Corte de Fuego (×1,4).', kind: 'physical', target: 'enemy', power: 1.4, element: 'fuego' },
  { id: 'lina', name: 'Aguantar a liña', mp: 3, desc: 'Recibe por un aliado los golpes dirigidos a él, a mitad de daño. No cubre ataques de grupo.', kind: 'status', target: 'otherAlly', status: { id: 'cover', turns: 1 } },

  { id: 'mare', name: 'Maré alta', mp: 8, desc: 'Un tajo largo como una ola: Agua a todos (×1,1).', kind: 'physical', target: 'enemies', power: 1.1, element: 'agua' },

  { id: 'salitre', name: 'Corte de salitre', mp: 4, desc: 'Corte de Agua (×1,4).', kind: 'physical', target: 'enemy', power: 1.4, element: 'agua' },
  { id: 'novena', name: 'A novena', mp: 13, desc: 'La ola con la que se nace: Sagrado a todos (×1,7).', kind: 'physical', target: 'enemies', power: 1.7, element: 'sagrado' },

  // Cernu
  { id: 'lostrego', name: 'Lóstrego', mp: 5, desc: 'Magia de Trueno (×1,6).', kind: 'magic', target: 'enemy', power: 1.6, element: 'trueno' },
  { id: 'lume', name: 'Lume vello', mp: 5, desc: 'Magia de Fuego (×1,6).', kind: 'magic', target: 'enemy', power: 1.6, element: 'fuego' },
  { id: 'casca', name: 'Casca de carballo', mp: 4, desc: 'DEF +30 % a un aliado durante 3 turnos.', kind: 'status', target: 'ally', status: { id: 'defUp', turns: 3, value: 0.3 } },
  { id: 'treboada', name: 'Treboada', mp: 9, desc: 'Tormenta entera: Trueno a todos (×1,2).', kind: 'magic', target: 'enemies', power: 1.2, element: 'trueno' },

  // Artai
  { id: 'faisca', name: 'Faísca', mp: 4, desc: 'Magia de Trueno (×1,4).', kind: 'magic', target: 'enemy', power: 1.4, element: 'trueno' },
  { id: 'labarada', name: 'Labarada', mp: 7, desc: 'Magia de Fuego a todos (×1,1).', kind: 'magic', target: 'enemies', power: 1.1, element: 'fuego' },
  { id: 'desatado', name: 'Alento desatado', mp: 6, desc: 'Su próximo hechizo hace el doble. Le cuesta un 10 % de sus HP.', kind: 'status', target: 'self', status: { id: 'focus', turns: 9, value: 2 }, cost: 0.1 },
  { id: 'sarabia', name: 'Sarabia', mp: 8, desc: 'Granizo: Agua a todos (×1,3).', kind: 'magic', target: 'enemies', power: 1.3, element: 'agua' },

  { id: 'raio', name: 'Raio mestre', mp: 11, desc: 'El rayo de Cernu, por fin (×2,5).', kind: 'magic', target: 'enemy', power: 2.5, element: 'trueno' },
  { id: 'estrelas', name: 'Fogo de estrelas', mp: 15, desc: 'Cae despacio: Sagrado a todos (×1,9).', kind: 'magic', target: 'enemies', power: 1.9, element: 'sagrado' },

  // Sabela
  { id: 'mans', name: 'Mans quentes', mp: 4, desc: 'Cura a un aliado (MAG ×1,8).', kind: 'heal', target: 'ally', power: 1.8 },
  { id: 'luz', name: 'Luz mansa', mp: 5, desc: 'Magia Sagrada (×1,5).', kind: 'magic', target: 'enemy', power: 1.5, element: 'sagrado' },
  { id: 'auga', name: 'Auga limpa', mp: 3, desc: 'Quita los estados alterados de un aliado.', kind: 'cleanse', target: 'ally' },
  { id: 'nana', name: 'Nana', mp: 9, desc: 'Canta bajo: cura a todo el grupo (MAG ×1,1).', kind: 'heal', target: 'allies', power: 1.1 },

  { id: 'faro', name: 'Luz do faro', mp: 11, desc: 'Un barrido de luz: Sagrado a todos (×1,4).', kind: 'magic', target: 'enemies', power: 1.4, element: 'sagrado' },
  { id: 'arrolo', name: 'Arrolo', mp: 15, desc: 'La nana entera: cura mucho a todo el grupo (MAG ×1,9).', kind: 'heal', target: 'allies', power: 1.9 },

  // Xabarín
  { id: 'fondo', name: 'Corte fondo', mp: 8, desc: 'Un tajo sin prisa y sin adornos (×2,3).', kind: 'physical', target: 'enemy', power: 2.3 },
  { id: 'embestida', name: 'Embestida', mp: 4, desc: 'Con todo el monte detrás: golpe de Tierra (×1,6).', kind: 'physical', target: 'enemy', power: 1.6, element: 'tierra' },
  { id: 'bruar', name: 'Bruar', mp: 2, desc: 'Atrae los golpes individuales durante 2 turnos.', kind: 'status', target: 'self', status: { id: 'taunt', turns: 2 } },
  { id: 'coiro', name: 'Coiro duro', mp: 3, desc: 'DEF propia +50 % durante 2 turnos.', kind: 'status', target: 'self', status: { id: 'defUp', turns: 2, value: 0.5 } },
  { id: 'fozar', name: 'Fozar', mp: 6, desc: 'Levanta el suelo: Tierra a todos (×1,1).', kind: 'physical', target: 'enemies', power: 1.1, element: 'tierra' },

  { id: 'tremor', name: 'Tremor', mp: 10, desc: 'Un pisotón que se nota en el valle de al lado: Tierra a todos (×1,6).', kind: 'physical', target: 'enemies', power: 1.6, element: 'tierra' },
  { id: 'testarada', name: 'Testarada', mp: 9, desc: 'Sin arma y sin pensar (×2,5).', kind: 'physical', target: 'enemy', power: 2.5 },

  // Eira
  { id: 'man', name: 'Man lixeira', mp: 0, desc: 'Intenta robar un objeto.', kind: 'steal', target: 'enemy' },
  { id: 'gume', name: 'Gume sucio', mp: 3, desc: 'Golpe Oscuro (×0,9) que envenena durante 3 turnos.', kind: 'physical', target: 'enemy', power: 0.9, element: 'oscuro', status: { id: 'poison', turns: 3, value: 0.5 } },
  { id: 'area', name: 'Area nos ollos', mp: 3, desc: 'Ciega 2 turnos: los golpes físicos fallan la mitad de las veces.', kind: 'status', target: 'enemy', status: { id: 'blind', turns: 2 } },
  { id: 'dousfios', name: 'Dous fíos', mp: 5, desc: 'Los dos puñales a la vez (×1,8).', kind: 'physical', target: 'enemy', power: 1.8 },

  { id: 'paso', name: 'Paso de sombra', mp: 8, desc: 'Aparece detrás: Oscuro (×2,2).', kind: 'physical', target: 'enemy', power: 2.2, element: 'oscuro' },
  { id: 'chuvia', name: 'Chuvia de coitelos', mp: 11, desc: 'Nadie sabe dónde los guardaba: a todos (×1,6).', kind: 'physical', target: 'enemies', power: 1.6 },

  // Pincheroto
  { id: 'cervo', name: 'O Cervo', mp: 8, desc: 'Llama al ciervo: Tierra a todos (×1,5). Repite a la mitad en su próximo turno.', kind: 'magic', target: 'enemies', power: 1.5, element: 'tierra', summon: 'cervo' },
  { id: 'londra', name: 'A Londra', mp: 6, desc: 'Llama a la nutria: Agua (×1,8). Repite a la mitad en su próximo turno.', kind: 'magic', target: 'enemy', power: 1.8, element: 'agua', summon: 'londra' },
  { id: 'curuxa', name: 'A Curuxa', mp: 7, desc: 'Llama a la lechuza: Oscuro (×1,4) y ciega. Repite a la mitad en su próximo turno.', kind: 'magic', target: 'enemy', power: 1.4, element: 'oscuro', status: { id: 'blind', turns: 2 }, summon: 'curuxa' },
  { id: 'raices', name: 'Raíces', mp: 8, desc: 'Arraiga al grupo: DEF +30 % a todos durante 3 turnos.', kind: 'status', target: 'allies', status: { id: 'defUp', turns: 3, value: 0.3 } },

  { id: 'souto', name: 'O Souto', mp: 12, desc: 'Da sombra un momento: cura a todo el grupo (MAG ×1,5).', kind: 'heal', target: 'allies', power: 1.5 },
  { id: 'espinas', name: 'Toxo bravo', mp: 13, desc: 'Un tojal entero, de golpe: Tierra a todos (×2).', kind: 'magic', target: 'enemies', power: 2, element: 'tierra' },

  // Lo que se aprende después del final
  { id: 'decima', name: 'A décima', mp: 16, desc: 'La ola que nadie cuenta: Sagrado (×3,1).', kind: 'physical', target: 'enemy', power: 3.1, element: 'sagrado' },
  { id: 'marfonda', name: 'Mar de fondo', mp: 18, desc: 'Llega cuando ya parecía tranquilo: Agua a todos (×2,3).', kind: 'physical', target: 'enemies', power: 2.3, element: 'agua' },
  { id: 'lumieira', name: 'Lumieira', mp: 14, desc: 'Una sola luz, pero toda: Sagrado (×2,8).', kind: 'magic', target: 'enemy', power: 2.8, element: 'sagrado' },
  { id: 'alborada', name: 'Alborada', mp: 22, desc: 'Se hace de día un momento: cura muchísimo a todo el grupo (MAG ×2,8).', kind: 'heal', target: 'allies', power: 2.8 },
  { id: 'dobrefondo', name: 'Dobre fondo', mp: 13, desc: 'Sale de donde no cabía nadie: Oscuro (×3).', kind: 'physical', target: 'enemy', power: 3, element: 'oscuro' },
  { id: 'troco', name: 'Cambio xusto', mp: 17, desc: 'Devuelve todo lo que debía, a puñaladas: a todos (×2,3).', kind: 'physical', target: 'enemies', power: 2.3 },
  { id: 'resio', name: 'O resío', mp: 18, desc: 'Moja sin mojar: cura a todo el grupo (MAG ×2,2).', kind: 'heal', target: 'allies', power: 2.2 },
  { id: 'cenanos', name: 'Cen anos', mp: 20, desc: 'Todo lo que iba a crecer, ahora: Tierra a todos (×2,6).', kind: 'magic', target: 'enemies', power: 2.6, element: 'tierra' },
  { id: 'borralla', name: 'Borralla', mp: 17, desc: 'Ceniza que aún quema: Fuego a todos (×2,4).', kind: 'magic', target: 'enemies', power: 2.4, element: 'fuego' },
  { id: 'trono', name: 'O trono sen nome', mp: 22, desc: 'El trueno que no contestaba: Trueno a todos (×2,7).', kind: 'magic', target: 'enemies', power: 2.7, element: 'trueno' },
  { id: 'penaviva', name: 'Pena viva', mp: 14, desc: 'Pega con el suelo entero: Tierra (×3,1).', kind: 'physical', target: 'enemy', power: 3.1, element: 'tierra' },
  { id: 'aterra', name: 'Aguantar a terra', mp: 14, desc: 'Carga con todos: DEF +50 % al grupo durante 3 turnos.', kind: 'status', target: 'allies', status: { id: 'defUp', turns: 3, value: 0.5 } },

  // Especiales: con poca vida, pulsando a tiempo
  { id: 'nove', name: 'Nove ondas', mp: 0, desc: 'Tajos sagrados, uno por ola. Pulsa a tiempo cada uno.', kind: 'physical', target: 'enemy', power: 3, element: 'sagrado', beats: [0.8, 1.2, 1.6, 1.85, 2.1] },
  { id: 'fendido', name: 'Carballo fendido', mp: 0, desc: 'Tres rayos sobre todos los enemigos. Pulsa cuando caen.', kind: 'magic', target: 'enemies', power: 2.6, element: 'trueno', beats: [0.9, 1.6, 2.4] },
  { id: 'compartido', name: 'Alento compartido', mp: 0, desc: 'Reparte el aliento: cura a todo el grupo. Pulsa con cada respiración.', kind: 'heal', target: 'allies', power: 2.4, beats: [1, 1.9, 2.8] },
  { id: 'bravo', name: 'Porco bravo', mp: 0, desc: 'Escarba y embiste. Dos golpes lentos y uno que no lo es.', kind: 'physical', target: 'enemy', power: 3.4, beats: [1, 1.9, 2.2] },
  { id: 'cen', name: 'Cen cortes', mp: 0, desc: 'Los que dé tiempo. Ocho pulsaciones muy seguidas.', kind: 'physical', target: 'enemy', power: 3.2, beats: [0.8, 1.02, 1.24, 1.46, 1.8, 2.02, 2.24, 2.46] },
  { id: 'fraga', name: 'A fraga enteira', mp: 0, desc: 'Ciervo, nutria y lechuza a la vez contra todos. Pulsa al llamar a cada uno.', kind: 'magic', target: 'enemies', power: 2.6, element: 'tierra', beats: [0.9, 1.5, 2.3] },
  { id: 'choiva', name: 'Choiva de estrelas', mp: 0, desc: 'Lo que Cernu no llegó a enseñarle. Seis chispas a destiempo sobre todos.', kind: 'magic', target: 'enemies', power: 2.7, element: 'trueno', beats: [0.8, 1.3, 1.55, 2.1, 2.35, 2.9] },

  // O Que Sostén
  { id: 'q_pancada', name: 'Pancada', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [1] },
  { id: 'q_derrube', name: 'Derrube', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.5, hits: [1.3, 1.9], line: 'Brazos sin dueño arrancan un sillar del pilar.' },
  { id: 'q_crecida', name: 'Crecida', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.35, element: 'agua', hits: [1.3], brace: true, line: 'El río vuelve de golpe.' },

  // Afogado, vixía y Caturo
  { id: 'a_aperta', name: 'Aperta', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [1.5], rhythms: [{ hits: [2.1] }, { hits: [2.3], feints: [1.2] }, { hits: [1.3, 2.4] }] },
  { id: 'a_arrastre', name: 'Arrastre', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.3, hits: [1.05], rhythms: [{ hits: [1.6] }, { hits: [1.9], feints: [1] }] },
  { id: 'v_lanza', name: 'Lanzada', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [0.8], rhythms: [{ hits: [1.35] }, { hits: [1.6], feints: [0.8] }, { hits: [0.8, 1.15] }, { hits: [2.2], feints: [0.8, 1.45] }] },
  { id: 'v_dobre', name: 'Lanza dobre', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.3, hits: [0.85, 1.4], rhythms: [{ hits: [0.85, 1.9] }, { hits: [0.9, 1.25] }, { hits: [0.85, 2.3], feints: [1.55] }] },
  { id: 'c_gancho', name: 'Gancho', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [1.15], rhythms: [{ hits: [1.8] }, { hits: [2], feints: [1.1] }] },
  { id: 'c_cadea', name: 'Cadea', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.35, hits: [0.9, 1.4, 2.2], line: 'La cadena da dos vueltas. La tercera tarda.' },
  { id: 'c_sal', name: 'Sal nos ollos', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 0.6, hits: [0.75], status: { id: 'blind', turns: 2 } },

  // Mámoa y furnas
  { id: 't_couce', name: 'Couce', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [0.7], rhythms: [{ hits: [1.5], feints: [0.75] }, { hits: [0.7, 1.05] }, { hits: [2], feints: [0.65, 1.25] }, { hits: [0.7, 1.05, 1.9] }] },
  { id: 't_trapela', name: 'Trapela', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.3, hits: [1.7], rhythms: [{ hits: [1.8], feints: [0.9] }, { hits: [0.9, 2] }], line: 'El trasno esconde algo a la espalda y se ríe.' },
  { id: 's_toque', name: 'Toque baleiro', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.1, element: 'oscuro', hits: [1.2], rhythms: [{ hits: [1.9] }, { hits: [2.1], feints: [1.2] }, { hits: [1.2, 1.6] }] },
  { id: 's_nome', name: 'Sen nome', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 0.8, element: 'oscuro', hits: [1.5], rhythms: [{ hits: [1, 2.1] }], status: { id: 'blind', turns: 2 } },
  { id: 'd_saba', name: 'Saba mollada', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.1, element: 'agua', hits: [1.1], rhythms: [{ hits: [1, 1.7] }, { hits: [1, 1.7, 2.7] }, { hits: [2.4], feints: [1, 1.7] }] },
  { id: 'd_lavar', name: 'Lavar', mp: 0, desc: '', kind: 'heal', target: 'ally', power: 1.6, line: 'La lavandeira retuerce la tela y el agua sale limpia.' },

  // El monte
  { id: 'o_peso', name: 'Peso', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.1, hits: [1.1], rhythms: [{ hits: [1.7], feints: [0.8] }, { hits: [0.9, 1.6] }, { hits: [2.3], feints: [0.9, 1.6] }] },
  { id: 'o_sono', name: 'Mal sono', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 0.9, element: 'oscuro', hits: [1.6], rhythms: [{ hits: [1.1, 2] }], status: { id: 'blind', turns: 2 }, line: 'El tardo cuenta granos con el dedo. Pierde la cuenta y vuelve a empezar.' },
  { id: 'x_cabezada', name: 'Cabezada', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [1], rhythms: [{ hits: [0.9, 1.5] }, { hits: [1.9], feints: [1] }] },
  { id: 'x_escarba', name: 'Escarba', mp: 0, desc: '', kind: 'status', target: 'self', status: { id: 'defUp', turns: 2, value: 0.3 }, line: 'Xabarín baja la cabeza y escarba.' },
  { id: 'x_embiste', name: 'Embestida', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.9, hits: [1.7], rhythms: [{ hits: [1.4, 1.8] }, { hits: [2.4], feints: [1.4] }], line: 'Se lanza con todo el monte detrás.' },

  // A fraga
  // El soldado del Limia. El nombre solo se lo lleva si algún golpe llega.
  { id: 'x_lanza', name: 'Lanza', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.15, hits: [1, 1.6], rhythms: [{ hits: [1.7], feints: [0.9] }, { hits: [0.9, 1.3, 2.2] }, { hits: [1, 2.3], feints: [1.7] }] },
  { id: 'x_nome', name: 'Probarse un nombre', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1, element: 'oscuro', hits: [1.5], rhythms: [{ hits: [1.1, 2.1] }, { hits: [2.2], feints: [1.2] }], status: { id: 'nameless', turns: 99 }, line: 'Prueba a decir tu nombre. Le queda casi bien.' },
  { id: 'x_firme', name: 'Presente', mp: 0, desc: '', kind: 'physical', target: 'enemies', power: 1, hits: [1.6], brace: true, line: 'Golpea el escudo con la lanza. Contesta toda la fila, y no hay fila.' },
  { id: 'x_lista', name: 'Pasar lista', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 0.7, element: 'agua', hits: [1.2, 2], rhythms: [{ hits: [1, 1.7, 2.6] }, { hits: [1.4, 2.6], feints: [2] }], line: 'Lee nombres que no son de nadie de aquí. El río sube a escuchar.' },
  { id: 'r_pilum', name: 'Pilum', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [0.9], rhythms: [{ hits: [1.5], feints: [0.75] }, { hits: [0.9, 1.3] }, { hits: [2.1], feints: [0.8, 1.4] }] },
  { id: 'r_gladio', name: 'Gladio', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.25, hits: [0.8, 1.2], rhythms: [{ hits: [0.8, 1.2, 1.6] }, { hits: [0.8, 1.9] }, { hits: [0.8, 1.15, 2.1] }] },
  { id: 'r_escudo', name: 'Escudos', mp: 0, desc: '', kind: 'status', target: 'allies', status: { id: 'defUp', turns: 2, value: 0.4 }, line: 'Juntan los escudos.' },
  { id: 'r_frecha', name: 'Frecha', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [0.7], rhythms: [{ hits: [1.6] }, { hits: [0.7, 1.05] }, { hits: [1.9], feints: [0.7] }] },
  { id: 'r_spatha', name: 'Spatha', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.2, hits: [0.9, 1.5], rhythms: [{ hits: [0.9, 1.3, 2] }, { hits: [1.8], feints: [0.9] }] },
  { id: 'r_carga', name: 'Á carga', mp: 0, desc: '', kind: 'physical', target: 'enemies', power: 0.95, hits: [1.5], brace: true, line: 'Toda la línea avanza a la vez.' },

  // Pico Sacro
  { id: 'b_dente', name: 'Dentada', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 0.9, hits: [0.75], rhythms: [{ hits: [1.6], feints: [0.75] }, { hits: [0.75, 1.1] }, { hits: [2.2], feints: [0.8, 1.5] }], status: { id: 'poison', turns: 2, value: 0.35 } },
  { id: 'b_cuspe', name: 'Cuspe', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.2, element: 'tierra', hits: [1.3], rhythms: [{ hits: [1.3, 1.8] }], status: { id: 'blind', turns: 2 } },
  { id: 'g_maza', name: 'Tronco', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.2, hits: [1.9], rhythms: [{ hits: [2.5], feints: [1.2] }, { hits: [1.4, 2.6] }] },
  { id: 'g_pisada', name: 'Pisada', mp: 0, desc: '', kind: 'physical', target: 'enemies', power: 0.8, element: 'tierra', hits: [1.4], brace: true, line: 'El olláparo levanta un pie. Tarda en bajarlo.' },
  { id: 'e_cola', name: 'Coleada', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.1, hits: [1.2], rhythms: [{ hits: [1.2, 1.7] }, { hits: [2], feints: [1.1] }] },
  { id: 'e_morde', name: 'Mordisco', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.3, hits: [0.9, 1.6], rhythms: [{ hits: [1.7], feints: [0.9] }, { hits: [0.9, 1.3, 2.2] }], status: { id: 'poison', turns: 3, value: 0.25 } },
  { id: 'e_alento', name: 'Alento de pedra', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.7, element: 'fuego', hits: [1.5], brace: true, line: 'La sierpe suelta el aire que guardaba.' },

  // Castro Lupario
  { id: 'k_fio', name: 'Fío negro', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.5, element: 'oscuro', hits: [1.2], rhythms: [{ hits: [1, 1.5, 2.3] }, { hits: [2], feints: [1.1] }] },
  { id: 'k_coitelo', name: 'Coitelo de ouro', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.1, hits: [0.8], rhythms: [{ hits: [0.8, 1.15] }, { hits: [1.7], feints: [0.8] }] },
  { id: 'k_pranto', name: 'Pranto', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.7, element: 'oscuro', hits: [1.6], brace: true, line: 'Grita. No es su voz.' },

  // O Alén
  { id: 'z_raiz', name: 'Raíz', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.1, hits: [1.1], rhythms: [{ hits: [1.1, 1.5] }, { hits: [2], feints: [1.1] }, { hits: [0.9, 1.3, 2.2] }] },
  { id: 'z_sorbo', name: 'Sorbo', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.6, element: 'oscuro', hits: [1.6], rhythms: [{ hits: [2.3], feints: [1.2] }, { hits: [1.2, 1.9] }] },
  { id: 'z_nomes', name: 'Todos os nomes', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 2, element: 'oscuro', hits: [0.9, 1.4, 1.9, 2.8], line: 'Habla con las voces de los que se bebió. El último tarda.' },
  { id: 'z_sede', name: 'A Sede', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.8, element: 'oscuro', hits: [1.7], brace: true, line: 'Todo se inclina hacia él.' },

  // Las mazmorras opcionales
  { id: 'n_toque', name: 'Toque', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.3, element: 'agua', hits: [1.3], rhythms: [{ hits: [1.1, 1.7] }, { hits: [2.2], feints: [1.2] }] },
  { id: 'n_corrente', name: 'Corrente', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.3, hits: [1, 1.7], rhythms: [{ hits: [1, 1.4, 2.1] }, { hits: [1.9], feints: [1] }] },
  { id: 'n_asolagar', name: 'Asolagar', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.6, element: 'agua', hits: [1.6], brace: true, line: 'La laguna contesta al cuerno.' },
  { id: 'w_dentada', name: 'Dentada', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.1, hits: [0.8], rhythms: [{ hits: [0.8, 1.15] }, { hits: [1.7], feints: [0.8] }, { hits: [0.8, 1.15, 2] }] },
  { id: 'w_ouveo', name: 'Ouveo', mp: 0, desc: '', kind: 'status', target: 'self', status: { id: 'defUp', turns: 2, value: 0.3 }, line: 'Aúlla. Abajo, en el valle, atrancan una puerta.' },
  { id: 'w_salto', name: 'Salto', mp: 0, desc: '', kind: 'physical', target: 'enemies', power: 1, hits: [1.5], brace: true, line: 'Pasa por encima del fuego, y por encima de todos.' },

  // El camino del oeste
  { id: 'y_garfio', name: 'Garfio', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.1, hits: [0.9], rhythms: [{ hits: [0.9, 1.4] }, { hits: [1.9], feints: [1] }, { hits: [0.9, 1.3, 2.2] }] },
  { id: 'y_fanal', name: 'Fanal', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1, element: 'fuego', hits: [1.3], rhythms: [{ hits: [2], feints: [1.1] }, { hits: [1.1, 1.9] }], status: { id: 'blind', turns: 2 }, line: 'El raqueiro levanta el farol. Parece un barco amigo.' },
  { id: 'y_peteiro', name: 'Peteiro', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 0.95, element: 'oscuro', hits: [0.8], rhythms: [{ hits: [0.8, 1.2, 1.6] }, { hits: [1.7], feints: [0.8] }] },
  { id: 'y_tenaza', name: 'Tenaza', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.25, hits: [1.3], rhythms: [{ hits: [1.3, 2.1] }, { hits: [2.3], feints: [1.4] }] },
  { id: 'y_gadoupa', name: 'Gadoupa', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.2, hits: [0.9, 1.5], rhythms: [{ hits: [0.9, 1.3, 2.1] }, { hits: [1.8], feints: [0.9] }, { hits: [1, 2.2], feints: [1.6] }] },
  { id: 'y_paso', name: 'Paso pechado', mp: 0, desc: '', kind: 'physical', target: 'enemies', power: 1, hits: [1.6], brace: true, line: 'Os corta el paso. Todo el paso.' },
  { id: 'y_engulir', name: 'Engulir', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.7, element: 'oscuro', hits: [1.8], rhythms: [{ hits: [2.5], feints: [1.3] }, { hits: [1.4, 2.4] }], line: 'Abre la boca. Dentro hay luz, y gente.' },
  { id: 'y_croar', name: 'Croar', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.4, element: 'agua', hits: [1.6], brace: true, line: 'Croa. El acantilado croa con él.' },
  { id: 'y_arrastre', name: 'Arrastre', mp: 0, desc: '', kind: 'physical', target: 'enemies', power: 1, element: 'agua', hits: [1.5], brace: true, line: 'La cadena barre toda la cumbre.' },
  { id: 'y_raiola', name: 'Raiola', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.3, element: 'fuego', hits: [1], rhythms: [{ hits: [1, 1.5] }, { hits: [1.9], feints: [0.9] }, { hits: [1, 1.4, 2.4] }] },
  { id: 'y_brasa', name: 'Brasa', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.7, element: 'fuego', hits: [1.5], rhythms: [{ hits: [1.3, 2.3] }, { hits: [2.4], feints: [1.4] }] },
  { id: 'y_posta', name: 'A posta', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.5, element: 'fuego', hits: [1.7], brace: true, line: 'Se pone. Encima de vosotros.' },

  // Los que se han ido sumando: cada uno pega con lo suyo
  { id: 'f_lapa', name: 'Lapa', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.1, element: 'fuego', hits: [1], rhythms: [{ hits: [1.7], feints: [0.9] }, { hits: [0.9, 1.4] }, { hits: [2.2], feints: [0.8, 1.5] }] },
  { id: 'f_engano', name: 'Engano', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 0.8, element: 'fuego', hits: [1.5], rhythms: [{ hits: [2], feints: [1] }], status: { id: 'blind', turns: 2 }, line: 'La luz se aparta un poco, para que la sigas.' },
  { id: 'p_croio', name: 'Croio', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.15, element: 'tierra', hits: [1.4], rhythms: [{ hits: [2] }, { hits: [2.2], feints: [1.2] }, { hits: [1.2, 2] }] },
  { id: 'p_derrubo', name: 'Derrubo', mp: 0, desc: '', kind: 'physical', target: 'enemies', power: 0.65, element: 'tierra', hits: [1.6], brace: true, line: 'La piedra se inclina. Toda.' },
  { id: 'm_picado', name: 'Picado', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 0.95, hits: [0.8], rhythms: [{ hits: [1.4], feints: [0.7] }, { hits: [0.7, 1.1, 1.9] }, { hits: [1.9], feints: [0.7, 1.2] }] },
  { id: 'm_chio', name: 'Chío', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 0.8, element: 'oscuro', hits: [1.2], rhythms: [{ hits: [1, 1.8] }], status: { id: 'blind', turns: 2 } },
  { id: 'h_raio', name: 'Raio', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.3, element: 'trueno', hits: [1.5], rhythms: [{ hits: [2.1], feints: [1.1] }, { hits: [1.1, 1.9] }] },
  { id: 'h_sarabia', name: 'Pedrazo', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 0.7, element: 'agua', hits: [1.5], brace: true, line: 'El nubeiro sacude la capa. Cae hielo.' },
  { id: 'j_chuchar', name: 'Chuchar', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.1, element: 'oscuro', hits: [1.3], rhythms: [{ hits: [1.9], feints: [1] }, { hits: [1.1, 1.6, 2.4] }], status: { id: 'poison', turns: 3, value: 0.25 } },
  { id: 'i_lingua', name: 'Lingua', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [0.7], rhythms: [{ hits: [1.8] }, { hits: [2.1], feints: [0.7] }], status: { id: 'poison', turns: 2, value: 0.25 } },
  { id: 'i_bufo', name: 'Bufo', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.1, element: 'agua', hits: [1.4], rhythms: [{ hits: [1.1, 1.9] }] },
  { id: 'v_grolo', name: 'Grolo', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.2, element: 'oscuro', hits: [1.2], rhythms: [{ hits: [1.2, 1.7] }, { hits: [2], feints: [1.1] }], line: 'El sedento te mira la boca.' },

  // Los que guardan a los cuatro
  { id: 'v_conta', name: 'Contar', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.2, hits: [0.9, 1.3, 1.7], rhythms: [{ hits: [0.9, 1.3, 2.2] }, { hits: [1, 2.3], feints: [1.6] }], line: 'Uno, dos y tres. Cobra por adelantado.' },
  { id: 'v_ouro', name: 'Ouro vello', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.35, element: 'tierra', hits: [1.4], rhythms: [{ hits: [1.1, 1.9] }, { hits: [2.2], feints: [1.2] }] },
  { id: 'v_peche', name: 'Peche', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1, element: 'oscuro', hits: [1.6], brace: true, line: 'La cueva cierra la mano.' },
  { id: 'v_farpa', name: 'Farpa', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.05, hits: [0.85], rhythms: [{ hits: [0.85, 1.4] }, { hits: [1.8], feints: [0.9] }, { hits: [0.85, 1.25, 2.1] }] },
  { id: 'v_lingoa', name: 'Lingua de lume', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.3, element: 'fuego', hits: [0.9, 1.5], rhythms: [{ hits: [0.9, 1.3, 2.2] }, { hits: [1.9], feints: [1] }] },
  { id: 'v_muxica', name: 'Muxica', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1, element: 'fuego', hits: [1.2], rhythms: [{ hits: [1.8], feints: [0.9] }, { hits: [1, 1.6] }] },
  { id: 'v_queimada', name: 'Queimada', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.15, element: 'fuego', hits: [1.7], brace: true, line: 'Respira hondo. Se lleva el aire de todos.' },
  { id: 'v_lampo', name: 'Lampo', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.35, element: 'trueno', hits: [1], rhythms: [{ hits: [2.1], feints: [1] }, { hits: [1, 1.35] }, { hits: [2.4], feints: [0.9, 1.6] }] },
  { id: 'v_trono', name: 'Trono', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 1.1, element: 'trueno', hits: [1.6], brace: true, line: 'Primero la luz. Luego, contáis hasta uno.' },
  { id: 'v_balde', name: 'Balde', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.2, element: 'agua', hits: [1.5], rhythms: [{ hits: [1.2, 2] }, { hits: [2.3], feints: [1.3] }] },
  { id: 'v_viga', name: 'Viga', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.35, hits: [1.7], rhythms: [{ hits: [2.4], feints: [1.3] }, { hits: [1.4, 2.4] }] },
  { id: 'v_barro', name: 'Barro', mp: 0, desc: '', kind: 'magic', target: 'enemy', power: 1.1, element: 'tierra', hits: [1.3], rhythms: [{ hits: [1.1, 1.8] }, { hits: [2.1], feints: [1.2] }], status: { id: 'blind', turns: 2 } },
  { id: 'v_ruina', name: 'Ruina montium', mp: 0, desc: '', kind: 'physical', target: 'enemies', power: 1.15, element: 'tierra', hits: [1.9], brace: true, line: 'Se deja caer. Así lo hacían los ingenieros.' },

  // Lobo da néboa
  { id: 'u_dentada', name: 'Dentellada', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [1.2] },
  { id: 'u_cadea', name: 'Cadena', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.4, hits: [1, 1.7] },
  { id: 'u_marea', name: 'Marea', mp: 0, desc: '', kind: 'magic', target: 'enemies', power: 14, element: 'agua', hits: [1.5], brace: true, line: 'El mar entra entero.' },
  { id: 'l_dentada', name: 'Dentada', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1, hits: [0.9], rhythms: [{ hits: [0.9] }, { hits: [1.6], feints: [0.85] }, { hits: [0.9, 1.25] }] },
  { id: 'l_salto', name: 'Salto', mp: 0, desc: '', kind: 'physical', target: 'enemy', power: 1.4, hits: [1.35], rhythms: [{ hits: [1.35] }, { hits: [2], feints: [1.15] }] },
];

export const SKILLS: Record<string, Skill> = Object.fromEntries(list.map((s) => [s.id, s]));
