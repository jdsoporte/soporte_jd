// Menú de muestra que se ve dentro de los celulares de la página.
// Nombres, descripciones y precios son de ejemplo: no pertenecen a ningún cliente.
export interface Prod { k: string; n: string; d: string; p: number; img: string; best?: boolean }
export interface Cat { k: string; n: string; d: string; tile?: string; prods: Prod[] }

export const fmt = (n: number) => '$ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const CATS: Cat[] = [
  { k: 'choripapas', n: 'Choripapas', d: 'Papas a la francesa con chorizo y salsas', tile: '/img/menu/cat-choripapas.jpg', prods: [
    { k: 'choripapa', n: 'Choripapa', d: 'Papas a la francesa con chorizo artesanal, lechuga y salsas', p: 12000, img: '/img/menu/choripapa.jpg', best: true },
    { k: 'choripapa-esp', n: 'Choripapa especial', d: 'Nuestra choripapa más completa, con maíz tierno y queso', p: 17000, img: '/img/menu/choripapa.jpg' },
  ] },
  { k: 'chorizos', n: 'Chorizos', d: 'Chorizo artesanal asado al momento', tile: '/img/menu/cat-chorizos.jpg', prods: [
    { k: 'chorizo-patacon', n: 'Chorizo con patacón', d: 'Chorizo de cerdo artesanal acompañado de patacones', p: 6000, img: '/img/menu/chorizo-patacon.jpg' },
    { k: 'chorizo-papas', n: 'Chorizo con papas', d: 'Chorizo asado con papas a la francesa y salsa de la casa', p: 7000, img: '/img/menu/chorizo-papas.jpg' },
  ] },
  { k: 'salchipapas', n: 'Salchipapas', d: 'Con maíz, queso y las salsas de la casa', tile: '/img/menu/cat-salchipapas.jpg', prods: [
    { k: 'salchipapa', n: 'Salchipapa sencilla', d: 'Papas a la francesa con salchicha, lechuga, maíz y queso', p: 12000, img: '/img/menu/salchipapa.jpg' },
    { k: 'salchipapa-esp', n: 'Salchipapa especial', d: 'Papas, salchicha premium, cerdo y salsas', p: 17000, img: '/img/menu/salchipapa.jpg' },
  ] },
  { k: 'perros', n: 'Perros calientes', d: 'Pan suave y salchicha, como te gustan', tile: '/img/menu/cat-perros.jpg', prods: [
    { k: 'perro-sencillo', n: 'Perro sencillo', d: 'Perro caliente clásico con salchicha en pan suave', p: 5000, img: '/img/menu/perro-sencillo.jpg' },
    { k: 'perro-doble', n: 'Perro doble salchicha', d: 'Doble porción de salchicha, ideal para el hambre grande', p: 7000, img: '/img/menu/perro-doble.jpg' },
    { k: 'perro-suizo', n: 'Perro suizo', d: 'Pan suave, salchicha suiza, papá ripio y queso gratinado', p: 10000, img: '/img/menu/perro-suizo.jpg', best: true },
  ] },
  { k: 'hamburguesas', n: 'Hamburguesas', d: 'Pan brioche y carne artesanal', prods: [
    { k: 'hamb-doble', n: 'Hamburguesa doble carne', d: 'Pan brioche, doble carne artesanal y queso cheddar', p: 15000, img: '/img/menu/hamburguesa-doble.jpg' },
    { k: 'hamb-campesina', n: 'Hamburguesa campesina', d: 'Pan brioche, carne artesanal, tocineta, huevo y queso', p: 16000, img: '/img/menu/hamburguesa-campesina.jpg' },
  ] },
];

export const P: Record<string, Prod> = Object.fromEntries(CATS.flatMap(c => c.prods).map(p => [p.k, p]));
