import type { Item } from './types';

const list: Item[] = [
  { id: 'pan', name: 'Pan de bellota', desc: 'Oscuro y dulzón. Recupera 40 HP.', target: 'ally', hp: 40, price: 12 },
  { id: 'mel', name: 'Miel de brezo', desc: 'De las colmenas del monte. Recupera 20 MP.', target: 'ally', mp: 20, price: 24 },
  { id: 'ondas', name: 'Agua de las nueve olas', desc: 'Levanta a un caído con el 40 % de sus HP.', target: 'fallen', revive: 0.4, price: 90 },
  { id: 'caldo', name: 'Caldo de unto', desc: 'Caldo espeso y caliente. Recupera 140 HP.', target: 'ally', hp: 140, price: 45 },
  { id: 'augardente', name: 'Aguardiente de hierbas', desc: 'Quema al bajar. Recupera 60 MP.', target: 'ally', mp: 60, price: 70 },
  { id: 'empanada', name: 'Empanada de sardinas', desc: 'La de Camala. Recupera 320 HP.', target: 'ally', hp: 320, price: 130 },
  { id: 'augamel', name: 'Hidromiel', desc: 'Miel, agua y paciencia. Recupera 130 MP.', target: 'ally', mp: 130, price: 180 },
  { id: 'triaga', name: 'Triaga', desc: 'Remedio amargo: quita el veneno y la ceguera.', target: 'ally', cleanse: true, price: 18 },
];

export const ITEMS: Record<string, Item> = Object.fromEntries(list.map((i) => [i.id, i]));
