// Guía «¿Qué cámara necesito y dónde la pongo?»
// Los escenarios y la geometría del dibujo viven aquí para que la página (al construirse) y el script
// (al mover los controles) dibujen exactamente lo mismo.
// Las alturas y distancias son ejemplos ajustables. Los límites de ángulo (vertical) y de píxeles son
// valores de referencia de guías de fabricantes y de la norma IEC 62676-4; cada lugar se revisa en sitio.

export type Veredicto = 'ok' | 'warn' | 'bad' | 'info';

export interface Escenario {
  id: string;
  tab: string;
  icon: string;
  titulo: string;
  modo: 'lado' | 'techo';
  obj: 'placa' | 'rostro' | 'persona' | 'vehiculo' | 'sala';
  extra?: 'mostrador';
  rotulo: string;
  th: number;                      // altura del objetivo sobre el piso, en metros
  h: [number, number, number];     // altura de la cámara: mínimo, máximo, inicial
  d: [number, number, number];     // distancia al objetivo: mínimo, máximo, inicial
  sc: number;                      // píxeles del dibujo por metro
  fov: number;                     // semiángulo ilustrativo del campo de visión, en grados
  lim?: [number, number];          // ángulo vertical en grados: [bien, aceptable]
  minH?: number;                   // altura mínima para quedar fuera del alcance de la mano (orientativa)
  camara: string;
  instalar: string;
  evita: string;
  msg: Partial<Record<Veredicto, [string, string]>>;
}

export const escenarios: Escenario[] = [
  {
    id: 'placas', tab: 'Placas de vehículos', icon: 'car', titulo: 'Leer las placas de los vehículos',
    modo: 'lado', obj: 'placa', rotulo: 'placa', th: 0.6, h: [1.5, 6, 3], d: [4, 15, 8], sc: 20, fov: 8, lim: [30, 30],
    camara: 'Una cámara pensada para placas (LPR o ANPR) o con analítica de placas, con obturador rápido e iluminación infrarroja para la noche. Si queda en la calle, con carcasa antivandálica.',
    instalar: 'De frente al carril (o por detrás), con poco giro hacia un lado. Una cámara por carril. El vehículo debe pasar despacio y la placa verse grande en la imagen: como referencia, más de unos 130 píxeles de ancho.',
    evita: 'Contraluz y faros de frente, ángulos muy abiertos hacia un lado y una sola cámara para varios carriles.',
    msg: {
      ok: ['Ángulo vertical de {a}°: dentro de lo recomendado', 'La placa llega casi de frente y se puede leer. Como referencia, conviene no pasar de unos 30° de inclinación.'],
      bad: ['Ángulo vertical de {a}°: demasiado inclinado', 'Con más de unos 30° la placa se deforma y cuesta leerla. Baja la cámara o ponla más lejos del vehículo.'],
    },
  },
  {
    id: 'rostros', tab: 'Rostros en una entrada', icon: 'scanface', titulo: 'Reconocer los rostros de quienes entran',
    modo: 'lado', obj: 'rostro', rotulo: 'rostro', th: 1.6, h: [2, 3.5, 2.5], d: [1.5, 6, 4], sc: 56, fov: 16, lim: [15, 20],
    camara: 'Cámara de alta resolución (por ejemplo, 4 MP o más) y, si quieres reconocimiento facial, con analítica de rostros según el modelo. Que maneje bien el contraluz (WDR) y tenga visión nocturna.',
    instalar: 'De frente a quien entra, un poco por encima de la cabeza y con poca inclinación. Para poder identificar a una persona, el rostro debe ocupar unos 40 píxeles de ancho o más en la imagen.',
    evita: 'Puertas de vidrio con el sol de frente, luz fuerte detrás de la persona y cámaras tan altas que solo ven la cabeza.',
    msg: {
      ok: ['Ángulo vertical de {a}°: dentro de lo recomendado', 'La cámara ve el rostro de frente, que es lo que necesitan el reconocimiento y la identificación.'],
      warn: ['Ángulo vertical de {a}°: en el límite', 'Todavía sirve, pero con más inclinación se ve más la frente que la cara. Baja un poco la cámara o aléjala de la puerta.'],
      bad: ['Ángulo vertical de {a}°: demasiado inclinado', 'Se ve la parte de arriba de la cabeza y se pierde el rostro. Baja la cámara o aléjala de la puerta.'],
    },
  },
  {
    id: 'mostrador', tab: 'Mostrador o caja', icon: 'store', titulo: 'Ver al cliente y la caja en un mostrador',
    modo: 'lado', obj: 'rostro', extra: 'mostrador', rotulo: 'rostro', th: 1.6, h: [2, 3, 2.2], d: [1.8, 4.5, 2.8], sc: 64, fov: 24, lim: [15, 20],
    camara: 'Un domo o mini domo de alta resolución (4 MP o más) frente al cliente, para reconocer su rostro. Si quieres ver también las manos y el dinero, otra cámara cenital (desde arriba) sobre la caja.',
    instalar: 'Detrás del cajero, a unos 2 a 2,5 m de altura y un poco desplazada del centro, para que el cajero no tape la cara del cliente. Ajusta el ángulo para que no se vea el teclado del datáfono.',
    evita: 'Apuntar al teclado del datáfono o a pantallas con datos de clientes, y encuadrar la puerta con la luz de frente.',
    msg: {
      ok: ['Ángulo vertical de {a}°: dentro de lo recomendado', 'La cámara ve el rostro del cliente de frente. Para ver también las manos y el dinero, suma una cámara cenital sobre la caja.'],
      warn: ['Ángulo vertical de {a}°: en el límite', 'Baja un poco la cámara o aléjala del mostrador, si el lugar lo permite.'],
      bad: ['Ángulo vertical de {a}°: demasiado inclinado', 'Con tanta inclinación no se reconoce bien el rostro. Si no puedes bajarla o alejarla, agrega otra cámara de frente.'],
    },
  },
  {
    id: 'exterior', tab: 'Exterior expuesto', icon: 'shield', titulo: 'Cuidar un punto expuesto a golpes',
    modo: 'lado', obj: 'persona', rotulo: 'persona', th: 1.6, h: [2.2, 5, 3.2], d: [3, 12, 6], sc: 32, fov: 22, minH: 2.5,
    camara: 'Domo antivandálico: carcasa reforzada (IK10), protección contra polvo y agua (IP66 o IP67) e infrarrojo para la noche. Para reconocer rostros o placas, con la analítica y la resolución que pida el caso.',
    instalar: 'Fuera del alcance de la mano (por encima de unos 2,5 m, valor orientativo), con la base bien fijada a una superficie firme y el cable protegido por tubo o canaleta.',
    evita: 'Ponerla al alcance de una escalera, un muro bajo o un techo al que se pueda subir, y dejar cables sueltos a la vista.',
    msg: {
      ok: ['Altura de {h} m: fuera del alcance de la mano', 'Es más difícil que la golpeen o la muevan. Aun así, la carcasa antivandálica protege si alguien llega a alcanzarla.'],
      bad: ['Altura de {h} m: al alcance de la mano', 'Es más fácil que la golpeen o la muevan. Sube la cámara por encima de unos 2,5 m (valor orientativo).'],
    },
  },
  {
    id: 'parqueadero', tab: 'Parqueadero o patio', icon: 'warehouse', titulo: 'Cubrir un parqueadero o un patio',
    modo: 'lado', obj: 'vehiculo', rotulo: 'vehículo', th: 0.9, h: [3, 8, 5], d: [8, 30, 18], sc: 12, fov: 16,
    camara: 'Cámaras bala de buen alcance para tramos largos, o una PTZ para recorrer toda el área; en patios muy grandes, varias cámaras bien repartidas. Con carcasa antivandálica si queda expuesta.',
    instalar: 'En alto, en esquinas, postes o aleros, apuntando a lo largo del área para cubrir más distancia. Revisa que árboles, vehículos o columnas no tapen la vista.',
    evita: 'Confiar en una sola PTZ para vigilar todo: mira un punto a la vez. Y pedirle a una cámara de pocos megapíxeles que identifique a distancias grandes.',
    msg: {
      info: ['Ángulo vertical de {a}° y distancia de {L} m', 'En áreas grandes importa cubrir bien la zona y elegir la resolución según el ancho que quieres ver: usa la calculadora de más abajo.'],
    },
  },
  {
    id: 'sala', tab: 'Salón u oficina', icon: 'building', titulo: 'Ver todo un salón, una bodega o un call center',
    modo: 'techo', obj: 'sala', rotulo: '', th: 0, h: [2.4, 4.5, 3], d: [0, 0, 0], sc: 40, fov: 62,
    camara: 'Domo de techo u ojo de pez: una sola cámara ve todo el espacio y la aplicación endereza la imagen. En salones grandes, varias cámaras repartidas.',
    instalar: 'En el centro del techo, o sobre los pasillos y los puestos de trabajo. En un call center, también una cámara en la entrada para ver quién llega.',
    evita: 'Encuadrar las pantallas con datos de clientes y dejar columnas o estantes que tapen zonas.',
    msg: {
      info: ['Cámara a {h} m del piso', 'En el centro del techo ve todo el salón. A más altura cubre más piso, pero cada persona se ve más pequeña.'],
    },
  },
];

/* ---------- Geometría del dibujo (viewBox 520 x 300) ---------- */
const W = 520, GY = 244, X0 = 108, XD = 72;
const r2 = (v: number) => Math.round(v * 100) / 100;
/** Número con un decimal y coma: 3 -> «3,0». */
export const c1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');

export function veredicto(e: Escenario, h: number, d: number): { k: Veredicto; a: number; t: string; m: string } {
  const dist = Math.hypot(h - e.th, d);
  const a = e.modo === 'techo' ? 0 : Math.round((Math.atan2(h - e.th, d) * 180) / Math.PI);
  let k: Veredicto = 'info';
  if (e.lim) k = a <= e.lim[0] ? 'ok' : a <= e.lim[1] ? 'warn' : 'bad';
  else if (e.minH !== undefined) k = h >= e.minH - 1e-9 ? 'ok' : 'bad';
  const [t, m] = e.msg[k] ?? e.msg.info ?? ['', ''];
  const f = (s: string) => s.replace('{a}', String(a)).replace('{h}', c1(h)).replace('{L}', c1(dist)).replace('{d}', c1(d));
  return { k, a, t: f(t), m: f(m) };
}

/** Texto alternativo del dibujo, para lectores de pantalla. */
export function alt(e: Escenario, h: number, d: number): string {
  const v = veredicto(e, h, d);
  if (e.modo === 'techo') return `Diagrama lateral de un salón: la cámara está en el centro del techo, a ${c1(h)} metros del piso, y ve todo el espacio.`;
  return `Diagrama lateral: la cámara está a ${c1(h)} metros de altura y el objetivo (${e.rotulo}) a ${c1(d)} metros. El ángulo vertical es de ${v.a} grados.`;
}

function persona(x: number, th: number, sc: number): string {
  const r = Math.max(5, 0.115 * sc), cy = GY - th * sc, hip = GY - 0.9 * sc, top = cy + r + 1.5, w = Math.max(6, 0.2 * sc);
  return `<g class="pp"><circle cx="${r2(x)}" cy="${r2(cy)}" r="${r2(r)}"/><rect x="${r2(x - w)}" y="${r2(top)}" width="${r2(2 * w)}" height="${r2(hip - top)}" rx="${r2(w * 0.55)}"/><path d="M${r2(x - w * 0.45)} ${r2(hip)}V${GY}M${r2(x + w * 0.45)} ${r2(hip)}V${GY}"/></g>`;
}

function auto(x: number, sc: number): string {
  const L = 4.4 * sc, yb = GY - 0.95 * sc, yh = GY - 0.25 * sc, rw = 0.32 * sc, yt = GY - 1.45 * sc;
  return `<g class="p-car"><rect x="${r2(x)}" y="${r2(yb)}" width="${r2(L)}" height="${r2(yh - yb)}" rx="${r2(0.18 * sc)}"/><path d="M${r2(x + 0.95 * sc)} ${r2(yb)}L${r2(x + 1.4 * sc)} ${r2(yt)}H${r2(x + 3.05 * sc)}L${r2(x + 3.5 * sc)} ${r2(yb)}"/><circle cx="${r2(x + 0.85 * sc)}" cy="${r2(GY - rw)}" r="${r2(rw)}"/><circle cx="${r2(x + 3.55 * sc)}" cy="${r2(GY - rw)}" r="${r2(rw)}"/></g>`;
}

function mostrador(xt: number, sc: number): string {
  const w = 0.5 * sc, x = xt - 0.95 * sc, top = GY - sc;
  return `<g class="p-mst"><rect x="${r2(x)}" y="${r2(top)}" width="${r2(w)}" height="${r2(sc)}"/><rect class="reg" x="${r2(x + 0.04 * sc)}" y="${r2(top - 0.28 * sc)}" width="${r2(0.42 * sc)}" height="${r2(0.28 * sc)}" rx="3"/><text class="p-lb" x="${r2(x + w / 2)}" y="${r2(top - 0.28 * sc - 8)}" text-anchor="middle">caja</text></g>`;
}

const dimV = (y0: number, y1: number, label: string) =>
  `<path class="p-dim" d="M${XD} ${r2(y0)}V${r2(y1)}M${XD - 6} ${r2(y0)}h12M${XD - 6} ${r2(y1)}h12"/><text class="p-dl" x="${XD - 9}" y="${r2((y0 + y1) / 2 + 5)}" text-anchor="end">${label}</text>`;

const dimD = (x0: number, x1: number, label: string) => {
  const y = GY + 26;
  return `<path class="p-ref" d="M${x0} ${GY}V${y + 6}M${r2(x1)} ${GY}V${y + 6}"/><path class="p-dim" d="M${x0} ${y}H${r2(x1)}M${x0} ${y - 6}v12M${r2(x1)} ${y - 6}v12"/><text class="p-dl" x="${r2((x0 + x1) / 2)}" y="${y + 24}" text-anchor="middle">${label}</text>`;
};

/** Contenido del dibujo (para dentro de un <g>) con la cámara a la altura h y el objetivo a la distancia d. */
export function draw(e: Escenario, h: number, d: number): string {
  const v = veredicto(e, h, d);
  const px = (m: number) => m * e.sc;
  const o: string[] = [`<g class="pk pk-${v.k}">`];
  o.push(`<rect class="p-floor" x="0" y="${GY}" width="${W}" height="${300 - GY}"/><path class="p-gnd" d="M0 ${GY}H${W}"/>`);

  if (e.modo === 'techo') {
    const yc = GY - px(h), rw = px(8), cx = X0 + rw / 2, t = (GY - yc) * Math.tan((e.fov * Math.PI) / 180);
    o.push(`<clipPath id="pc-${e.id}"><rect x="${X0}" y="${r2(yc)}" width="${r2(rw)}" height="${r2(GY - yc)}"/></clipPath>`);
    o.push(`<rect class="p-wall" x="${X0 - 14}" y="${r2(yc - 12)}" width="${r2(rw + 28)}" height="12"/><rect class="p-wall" x="${X0 - 14}" y="${r2(yc - 12)}" width="14" height="${r2(GY - yc + 12)}"/><rect class="p-wall" x="${r2(X0 + rw)}" y="${r2(yc - 12)}" width="14" height="${r2(GY - yc + 12)}"/>`);
    o.push(`<path class="p-wedge" clip-path="url(#pc-${e.id})" d="M${r2(cx)} ${r2(yc + 6)}L${r2(cx - t)} ${GY}H${r2(cx + t)}z"/>`);
    for (const m of [1.3, 4, 6.6]) o.push(persona(X0 + px(m), 1.6, e.sc));
    o.push(`<path class="p-cam" d="M${r2(cx - 12)} ${r2(yc)}a12 12 0 0 0 24 0z"/><circle class="p-lens" cx="${r2(cx)}" cy="${r2(yc + 6)}" r="3"/>`);
    o.push(`<text class="p-lb" x="${r2(cx)}" y="${r2(yc - 20)}" text-anchor="middle">domo u ojo de pez</text>`);
    o.push(dimV(yc, GY, `H ${c1(h)} m`));
    o.push('</g>');
    return o.join('');
  }

  const P = { x: X0, y: GY - px(h) };
  const T = { x: X0 + px(d), y: GY - px(e.th) };
  const dx = T.x - P.x, dy = T.y - P.y, len = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  const w = (e.fov * Math.PI) / 180, L = len * 1.12 + 16;
  const ex1 = P.x + L * Math.cos(a - w), ey1 = P.y + L * Math.sin(a - w), ex2 = P.x + L * Math.cos(a + w), ey2 = P.y + L * Math.sin(a + w);
  o.push(`<clipPath id="pc-${e.id}"><rect x="0" y="0" width="${W}" height="${GY}"/></clipPath>`);
  o.push(`<rect class="p-wall" x="${X0 - 22}" y="14" width="22" height="${GY - 14}"/>`);
  o.push(`<path class="p-wedge" clip-path="url(#pc-${e.id})" d="M${r2(P.x)} ${r2(P.y)}L${r2(ex1)} ${r2(ey1)}L${r2(ex2)} ${r2(ey2)}z"/>`);

  if (e.obj === 'placa') o.push(auto(T.x, e.sc));
  if (e.obj === 'vehiculo') o.push(auto(T.x - px(2.2), e.sc));
  if (e.extra === 'mostrador') o.push(mostrador(T.x, e.sc));
  if (e.obj === 'rostro' || e.obj === 'persona') o.push(persona(T.x, e.th, e.sc));

  o.push(`<path class="p-los" d="M${r2(P.x)} ${r2(P.y)}L${r2(T.x)} ${r2(T.y)}"/>`);
  o.push(`<circle class="p-tgt" cx="${r2(T.x)}" cy="${r2(T.y)}" r="7"/><circle class="p-tdot" cx="${r2(T.x)}" cy="${r2(T.y)}" r="2.2"/>`);

  const car = e.obj === 'placa' || e.obj === 'vehiculo';
  const tx = e.obj === 'placa' ? T.x + 4 : T.x, ty = car ? GY - px(1.45) - 10 : T.y - 18;
  o.push(`<text class="p-lb" x="${r2(tx)}" y="${r2(ty)}" text-anchor="${e.obj === 'placa' ? 'start' : 'middle'}">${e.rotulo}</text>`);

  const ra = Math.min(54, Math.max(30, len * 0.32));
  const ax = P.x + ra * Math.cos(a), ay = P.y + ra * Math.sin(a);
  o.push(`<path class="p-ref" d="M${r2(P.x)} ${r2(P.y)}H${r2(P.x + ra + 10)}"/><path class="p-arc" d="M${r2(P.x + ra)} ${r2(P.y)}A${r2(ra)} ${r2(ra)} 0 0 1 ${r2(ax)} ${r2(ay)}"/>`);
  o.push(`<text class="p-dl p-ang" x="${r2(P.x + ra + 16)}" y="${r2(P.y - 8)}">${v.a}°</text>`);

  o.push(`<g transform="translate(${r2(P.x)} ${r2(P.y)}) rotate(${r2((a * 180) / Math.PI)})"><rect class="p-cam" x="0" y="-8" width="27" height="16" rx="5"/><circle class="p-lens" cx="28" cy="0" r="4"/></g><circle class="p-pin" cx="${r2(P.x)}" cy="${r2(P.y)}" r="4"/>`);
  o.push(dimV(P.y, GY, `H ${c1(h)} m`));
  o.push(dimD(P.x, T.x, `D ${c1(d)} m`));
  o.push('</g>');
  return o.join('');
}

/* ---------- Resolución: píxeles por metro (norma IEC 62676-4, edición 2014) ---------- */
export const niveles = [
  { id: 'identificar', t: 'Identificar', ppm: 250, d: 'distinguir a una persona de otra con seguridad' },
  { id: 'reconocer', t: 'Reconocer', ppm: 125, d: 'reconocer a alguien que ya conoces' },
  { id: 'observar', t: 'Observar', ppm: 63, d: 'ver rasgos generales: ropa, tamaño y lo que hace' },
  { id: 'detectar', t: 'Detectar', ppm: 25, d: 'saber que hay una persona' },
];
/** Píxeles horizontales de cada resolución. */
export const anchoPx: Record<string, number> = { '1': 1280, '2': 1920, '4': 2560, '8': 3840 };
