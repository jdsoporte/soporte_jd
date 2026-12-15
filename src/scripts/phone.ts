// Celulares animados (desplazamiento, toques, carrito) y simulador «Así viaja un pedido».
// Cada celular es un conjunto de «estados»: un estado describe cómo se ve la pantalla completa y el
// reproductor va pasando de uno a otro. Así también se puede saltar a cualquier paso con un clic.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = <T extends HTMLElement = HTMLElement>(r: ParentNode, s: string) => r.querySelector<T>(s);
const qa = <T extends HTMLElement = HTMLElement>(r: ParentNode, s: string) => Array.from(r.querySelectorAll<T>(s));
const money = (n: number) => '$ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const DOMICILIO = 4000;

function tap(el: Element | null) {
  if (!el) return;
  el.classList.remove('tap');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('tap');
  window.setTimeout(() => el.classList.remove('tap'), 750);
}
const offTop = (el: HTMLElement, root: HTMLElement) => {
  let y = 0; let n: HTMLElement | null = el;
  while (n && n !== root) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
  return y;
};

/* ---------- Estados ---------- */
interface AppS {
  at: number; step?: number; f?: string;
  y?: string; tabs?: boolean; cat?: number; add?: Record<string, number>;
  tap?: string; bump?: boolean; sheet?: 'co' | 'tr'; trk?: number; press?: boolean;
}
interface WaiterS {
  at: number; step?: number; f?: string;
  mesa?: number; q?: Record<string, number>; btn?: 'press' | 'done'; tap?: string;
}

function appApply(dv: HTMLElement, s: AppS) {
  const roll = q(dv, '.app-roll')!;
  const em = parseFloat(getComputedStyle(roll).fontSize) || 10;
  let y = 0;
  if (s.y === 'end') y = Math.max(0, roll.offsetHeight - (roll.parentElement as HTMLElement).clientHeight);
  else if (s.y) { const el = q(roll, s.y); if (el) y = Math.max(0, offTop(el, roll) - (s.tabs ? 6.2 : 3.6) * em); }
  roll.style.setProperty('--y', `-${(y / em).toFixed(2)}em`);

  dv.classList.toggle('tabs', !!s.tabs);
  qa(dv, '.app-tabs span').forEach((t, i) => t.classList.toggle('on', i === (s.cat ?? 0)));
  const tb = q(dv, '.app-tabs')!;
  const chip = qa(tb, 'span')[s.cat ?? 0];
  if (chip) tb.scrollTo({ left: Math.max(0, chip.offsetLeft - 18), behavior: reduce ? 'auto' : 'smooth' });

  let n = 0, total = 0;
  const lineas: string[] = [];
  qa(dv, '.app-add').forEach(b => {
    const c = s.add?.[b.dataset.k!] ?? 0;
    n += c; total += c * Number(b.dataset.p);
    b.classList.toggle('has', c > 0);
    const e = q(b, 'em'); if (e) e.textContent = c ? String(c) : '';
    if (c) lineas.push(`<li><span>${c} x ${b.dataset.n}</span><b>${money(c * Number(b.dataset.p))}</b></li>`);
  });
  ['.app-cart', '.app-cb', '.app-cl'].forEach(sel => q(dv, sel)?.classList.toggle('has', n > 0));
  q(dv, '[data-cn]')!.textContent = String(n);
  q(dv, '[data-bn]')!.textContent = String(n);
  q(dv, '[data-ct]')!.textContent = money(total);

  if (s.sheet) dv.dataset.sheet = s.sheet; else delete dv.dataset.sheet;
  const lines = q(dv, '[data-lines]');
  if (lines) {
    lines.innerHTML = lineas.join('') + `<li><span>Domicilio</span><b>${money(DOMICILIO)}</b></li>`;
    const t = q(dv, '[data-sht]'); if (t) t.textContent = money(total + DOMICILIO);
    const trk = q(dv, '.sh-trk'); if (trk) trk.dataset.trk = String(s.trk ?? 0);
    const send = q(dv, '.sh-send'); send?.classList.toggle('press', !!s.press);
    const txt = q(dv, '[data-shs]'); if (txt) txt.textContent = s.press ? 'Enviando…' : 'Enviar pedido por WhatsApp';
  }
  if (s.tap) tap(q(dv, s.tap));
  if (s.bump) { const c = q(dv, '.app-cart')!; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
}

function waiterApply(dv: HTMLElement, s: WaiterS) {
  q(dv, '.wt')!.classList.toggle('go', !!s.mesa);
  qa(dv, '.wt-mesas span').forEach(m => m.classList.toggle('on', Number(m.dataset.m) === s.mesa));
  q(dv, '[data-wt]')!.textContent = s.mesa ? `Mesa ${s.mesa}` : 'Mesas';
  q(dv, '[data-ws]')!.textContent = s.mesa ? 'Para comer' : 'Elige una mesa';
  let total = 0;
  qa(dv, '.wt-l li').forEach(li => {
    const c = s.q?.[li.dataset.k!] ?? 0;
    total += c * Number(li.dataset.p);
    q(li, '.qty b')!.textContent = String(c);
  });
  q(dv, '[data-wtot]')!.textContent = money(total);
  const btn = q(dv, '.wt-send')!;
  btn.classList.toggle('press', s.btn === 'press');
  btn.classList.toggle('done', s.btn === 'done');
  btn.textContent = s.btn === 'press' ? 'Enviando…' : s.btn === 'done' ? 'Enviado a cocina' : 'Enviar a cocina';
  if (s.tap) tap(q(dv, s.tap));
}

/* Portada y vitrina: el cliente recorre el menú y agrega 2 choripapas y 1 perro suizo (el ticket de cocina de al lado dice lo mismo) */
const UNO = { choripapa: 1 };
const DOS = { choripapa: 2 };
const TRES = { choripapa: 2, 'perro-suizo': 1 };
const B0 = '[data-b="0"]', B3 = '[data-b="3"]';
const HERO: AppS[] = [
  { at: 0 },
  { at: 2000, y: B0, tabs: true, cat: 0 },
  { at: 3500, y: B0, tabs: true, cat: 0, add: UNO, tap: '[data-k="choripapa"]', bump: true },
  { at: 4700, y: B0, tabs: true, cat: 0, add: DOS, tap: '[data-k="choripapa"]', bump: true },
  { at: 6300, y: B3, tabs: true, cat: 3, add: DOS },
  { at: 8000, y: B3, tabs: true, cat: 3, add: TRES, tap: '[data-k="perro-suizo"]', bump: true },
  { at: 9700, y: 'end', tabs: true, cat: 4, add: TRES },
  { at: 11400, y: 'end', tabs: true, cat: 4, add: TRES, tap: '.app-cart' },
];
const HERO_END = 13400;

/* Recorrido «en el salón»: el mesero toma la comanda y llega a la mesa y a la cocina */
const MESA: WaiterS[] = [
  { at: 0, step: 0 },
  { at: 1700, step: 0, mesa: 3, tap: '[data-m="3"]' },
  { at: 3400, step: 1, mesa: 3, q: { choripapa: 1 }, tap: '[data-k="choripapa"] .qty u:last-child' },
  { at: 4700, step: 1, mesa: 3, q: { choripapa: 2 }, tap: '[data-k="choripapa"] .qty u:last-child' },
  { at: 6000, step: 1, mesa: 3, q: { choripapa: 2, 'perro-suizo': 1 }, tap: '[data-k="perro-suizo"] .qty u:last-child' },
  { at: 7800, step: 2, mesa: 3, q: { choripapa: 2, 'perro-suizo': 1 }, btn: 'press', tap: '.wt-send' },
  { at: 8800, step: 2, f: 'sent', mesa: 3, q: { choripapa: 2, 'perro-suizo': 1 }, btn: 'done' },
];
const MESA_END = 16500;

/* Recorrido «desde casa»: el cliente pide con el enlace y el pedido llega al negocio */
const C1 = { choripapa: 1 };
const C2 = { choripapa: 1, 'hamb-doble': 1 };
const CASA: AppS[] = [
  { at: 0, step: 0 },
  { at: 1500, step: 0, y: B0, tabs: true, cat: 0 },
  { at: 3300, step: 0, y: B0, tabs: true, cat: 0, add: C1, tap: '[data-k="choripapa"]', bump: true },
  { at: 4900, step: 0, y: 'end', tabs: true, cat: 4, add: C1 },
  { at: 6700, step: 0, y: 'end', tabs: true, cat: 4, add: C2, tap: '[data-k="hamb-doble"]', bump: true },
  { at: 8300, step: 1, y: 'end', tabs: true, cat: 4, add: C2, tap: '.app-cart', sheet: 'co' },
  { at: 11300, step: 2, y: 'end', tabs: true, cat: 4, add: C2, sheet: 'co', press: true, tap: '.sh-send' },
  { at: 12500, step: 3, f: 'sent', y: 'end', tabs: true, cat: 4, add: C2, sheet: 'tr', trk: 0 },
  { at: 14200, step: 3, f: 'sent recv', y: 'end', tabs: true, cat: 4, add: C2, sheet: 'tr', trk: 0 },
  { at: 16300, step: 3, f: 'sent recv prep', y: 'end', tabs: true, cat: 4, add: C2, sheet: 'tr', trk: 1 },
  { at: 18400, step: 3, f: 'sent recv prep way', y: 'end', tabs: true, cat: 4, add: C2, sheet: 'tr', trk: 2 },
];
const CASA_END = 21500;

/* ---------- Reproductor ---------- */
interface Opt { gate?: () => boolean; tick?: (i: number, t: number) => void }
function runner(host: HTMLElement, at: number[], end: number, apply: (i: number) => void, opt: Opt = {}) {
  let i = 0, t = 0, on = !reduce, vis = false, seen = false, last = performance.now();
  const ok = () => !opt.gate || opt.gate();
  const go = (n: number, manual = false) => { i = n; t = at[n]; if (manual) on = false; apply(n); };
  new IntersectionObserver(es => es.forEach(e => {
    vis = e.isIntersecting;
    if (vis && !seen && ok()) { seen = true; if (on) go(0); }
  }), { threshold: .25 }).observe(host);
  const tick = (now: number) => {
    const dt = Math.min(120, now - last); last = now;
    const sc = host.closest('[data-scene]');
    if (on && vis && ok() && !document.hidden && (!sc || sc.classList.contains('on'))) {
      t += dt;
      const nx = at[i + 1];
      if (nx !== undefined ? t >= nx : t >= end) go(nx !== undefined ? i + 1 : 0);
      opt.tick?.(i, t);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  document.addEventListener('scene-on', e => {
    const d = (e as CustomEvent<HTMLElement>).detail;
    if (on && d.contains(host)) go(0);
  });
  return {
    go,
    auto(b: boolean) { on = b && !reduce; last = performance.now(); },
    get i() { return i; },
  };
}

/* Celulares sueltos (portada, vitrina y encabezado de Mi Menú Digital) */
qa(document, '[data-app="loop"]').forEach(dv => {
  const r = runner(dv, HERO.map(f => f.at), HERO_END, n => appApply(dv, HERO[n]));
  r.go(reduce ? 3 : 0);
  if (reduce) document.fonts?.ready.then(() => r.go(3));
});

/* Simulador «Así viaja un pedido» */
qa(document, '[data-sim]').forEach(root => {
  type Sc = 'mesa' | 'casa';
  let sc: Sc = 'mesa';
  const tabs = qa(root, '[data-tab]');
  const replay = q(root, '[data-replay]')!;
  const wDv = q(root, '[data-waiter]')!;
  const cDv = q(root, '[data-app="sim"]')!;
  const frames = { mesa: MESA, casa: CASA };
  const list = (k: Sc) => q(root, `[data-steps="${k}"]`)!;
  const stepOf = (k: Sc, i: number) => frames[k][i].step ?? 0;
  const startOf = (k: Sc, s: number) => frames[k].findIndex(f => (f.step ?? 0) === s);
  const lastOf = (k: Sc, s: number) => frames[k].reduce((m, f, i) => ((f.step ?? 0) === s ? i : m), 0);
  const endOf = (k: Sc) => (k === 'mesa' ? MESA_END : CASA_END);

  const paint = (k: Sc, i: number) => {
    const fr = frames[k][i];
    root.dataset.f = fr.f || '';
    if (k === 'mesa') waiterApply(wDv, fr as WaiterS); else appApply(cDv, fr as AppS);
    qa(list(k), '[data-s]').forEach((b, n) => { b.classList.toggle('on', n === stepOf(k, i)); b.style.setProperty('--p', '0'); });
  };
  const progress = (k: Sc, i: number, t: number) => {
    const s = stepOf(k, i);
    const a = frames[k][startOf(k, s)].at;
    const nx = startOf(k, s + 1);
    const b = nx < 0 ? endOf(k) : frames[k][nx].at;
    q(list(k), `[data-s="${s}"]`)?.style.setProperty('--p', String(Math.max(0, Math.min(1, (t - a) / (b - a)))));
  };
  const stage = q(root, '.sim-stage')!;
  const run = {
    mesa: runner(stage, frames.mesa.map(f => f.at), MESA_END, i => paint('mesa', i), { gate: () => sc === 'mesa', tick: (i, t) => progress('mesa', i, t) }),
    casa: runner(stage, frames.casa.map(f => f.at), CASA_END, i => paint('casa', i), { gate: () => sc === 'casa', tick: (i, t) => progress('casa', i, t) }),
  };
  const show = (k: Sc) => {
    sc = k;
    qa(root, '[data-for]').forEach(el => { el.hidden = el.dataset.for !== k; });
    qa(root, '[data-steps]').forEach(el => { el.hidden = el.dataset.steps !== k; });
    tabs.forEach(t => { const on = t.dataset.tab === k; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); });
    root.dataset.sc = k;
  };
  const restart = (k: Sc) => { show(k); replay.hidden = true; run[k].auto(true); run[k].go(reduce ? frames[k].length - 1 : 0); };

  tabs.forEach((t, n) => {
    t.addEventListener('click', () => restart(t.dataset.tab as Sc));
    t.addEventListener('keydown', e => {
      const key = (e as KeyboardEvent).key;
      if (key !== 'ArrowRight' && key !== 'ArrowLeft') return;
      e.preventDefault();
      const nx = tabs[(n + (key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      restart(nx.dataset.tab as Sc); nx.focus();
    });
  });
  (['mesa', 'casa'] as Sc[]).forEach(k => qa(list(k), '[data-s]').forEach(b => b.addEventListener('click', () => {
    run[k].go(lastOf(k, Number(b.dataset.s)), true);
    replay.hidden = reduce;
  })));
  replay.addEventListener('click', () => restart(sc));
  restart('mesa');
  if (reduce) document.fonts?.ready.then(() => restart('mesa'));
});
