import type { Item } from './types';

const list: Item[] = [
  { id: 'pan', name: 'Pan de landra', desc: 'Pan de bellota. Recupera 40 HP.', target: 'ally', hp: 40 },
  { id: 'mel', name: 'Mel de uz', desc: 'Miel de brezo. Recupera 20 MP.', target: 'ally', mp: 20 },
  { id: 'ondas', name: 'Auga das nove ondas', desc: 'Levanta a un caído con el 40 % de sus HP.', target: 'fallen', revive: 0.4 },
];

export const ITEMS: Record<string, Item> = Object.fromEntries(list.map((i) => [i.id, i]));
