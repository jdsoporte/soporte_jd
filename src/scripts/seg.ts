// Interacciones de la página de seguridad electrónica y redes.
// Cada bloque busca sus elementos por atributos data-*; si uno no está en la página, simplemente no hace nada.
import { WA_NUM, wa } from '../data/seg';
import { escenarios, draw, veredicto, alt, c1, niveles, anchoPx } from '../data/ubicacion';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const num = (el: Element | null, d: number) => {
  const v = parseFloat(String((el as HTMLInputElement | null)?.value ?? '').replace(',', '.'));
  return Number.isFinite(v) ? v : d;
};
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Avisa cuando un elemento entra o sale de la pantalla (para pausar lo que no se ve). */
function watch(el: Element, cb: (visible: boolean) => void, threshold = 0.3) {
  new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { threshold }).observe(el);
}

/** En pantallas angostas la escena se desliza de lado: la centra sobre el elemento activo. */
function follow(pan: HTMLElement | null, el: Element | null) {
  if (!pan || !el || pan.scrollWidth <= pan.clientWidth + 4) return;
  const p = pan.getBoundingClientRect(), r = el.getBoundingClientRect();
  pan.scrollTo({ left: pan.scrollLeft + (r.left + r.width / 2) - (p.left + p.width / 2), behavior: reduce ? 'auto' : 'smooth' });
}

/** Grupo de botones tipo radio con flechas del teclado. */
function radios(btns: HTMLElement[], onPick: (b: HTMLElement) => void) {
  const mark = (b: HTMLElement) => btns.forEach(x => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
  btns.forEach((b, i) => {
    b.addEventListener('click', () => { mark(b); onPick(b); });
    b.addEventListener('keydown', e => {
      const k = (e as KeyboardEvent).key;
      const n = btns.length;
      const to = k === 'ArrowRight' || k === 'ArrowDown' ? (i + 1) % n : k === 'ArrowLeft' || k === 'ArrowUp' ? (i - 1 + n) % n : -1;
      if (to < 0) return;
      e.preventDefault(); btns[to].focus(); mark(btns[to]); onPick(btns[to]);
    });
  });
  mark(btns.find(b => b.getAttribute('aria-checked') === 'true') ?? btns[0]);
}

/* ================= Recorridos paso a paso (cableado, videoportero, telefonía) ================= */
const PAUSE = '<rect x="14" y="4" width="5" height="16" rx="1"/><rect x="5" y="4" width="5" height="16" rx="1"/>';
function stepper(root: HTMLElement, onStep: (n: number) => void, ms = 6500) {
  const btns = $$('[data-step]', root);
  const cap = $('[data-cap]', root);
  const play = $('[data-play]', root);
  const playIcon = play?.querySelector('svg')?.innerHTML ?? '';
  let cur = 0, elapsed = 0, vis = false, auto = !reduce, last = performance.now();
  const sync = () => {
    if (!play) return;
    play.setAttribute('aria-label', auto ? 'Pausar la animación' : 'Reanudar la animación');
    const s = play.querySelector('svg');
    if (s) s.innerHTML = auto ? PAUSE : playIcon;
  };
  const go = (n: number) => {
    cur = (n + btns.length) % btns.length; elapsed = 0;
    btns.forEach((b, k) => {
      b.classList.toggle('on', k === cur);
      b.setAttribute('aria-current', k === cur ? 'step' : 'false');
      b.style.setProperty('--p', '0');
    });
    if (cap) cap.textContent = btns[cur].querySelector('small')?.textContent ?? '';
    onStep(cur);
  };
  btns.forEach((b, k) => b.addEventListener('click', () => { auto = false; sync(); go(k); }));
  play?.addEventListener('click', () => { auto = !auto; elapsed = 0; sync(); });
  watch(root, v => { vis = v; });
  sync(); go(0);
  const handle = { pause: () => { auto = false; sync(); } };
  if (reduce) return handle;
  const tick = (t: number) => {
    const dt = Math.min(t - last, 100); last = t;
    if (auto && vis && !document.hidden) {
      elapsed += dt;
      btns[cur].style.setProperty('--p', String(Math.min(1, elapsed / ms)));
      if (elapsed >= ms) go(cur + 1);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return handle;
}

$$('[data-flow=cable]').forEach(root => {
  const svg = $<SVGElement>('svg[data-cable]', root);
  if (!svg) return;
  const nd = $$<SVGElement>('.nd', svg), cn = $$<SVGElement>('.cn', svg), br = $$<SVGElement>('.br', svg);
  const pan = $('.sg-pan', root);
  stepper(root, k => {
    nd.forEach((n, i) => { n.classList.toggle('on', i === k); n.classList.toggle('done', i < k); });
    cn.forEach((c, i) => c.classList.toggle('on', i < k));
    br.forEach(b => b.classList.toggle('on', (b.dataset.b === 'perm' && k === 1) || (b.dataset.b === 'chan' && k === 3)));
    follow(pan, nd[k]);
  });
});

$$('[data-flow=door]').forEach(root => {
  const svg = $<SVGElement>('svg[data-door]', root);
  if (!svg) return;
  const pan = $('.sg-pan', root);
  const focus = ['.plate', '.mon', '.cant'];
  stepper(root, k => { svg.dataset.s = String(k); follow(pan, $(focus[k], svg)); });
});

$$('[data-flow=tel]').forEach(root => {
  const svg = $<SVGElement>('svg[data-tel]', root);
  if (!svg) return;
  const calls = ['int', 'in', 'out'];
  stepper(root, k => { svg.dataset.call = calls[k] ?? 'int'; });
});

/* ---- Call center con Issabel: configuración paso a paso y simulador de una llamada ---- */
type Paso = { on: string[]; done: string[]; c: number[]; rec?: boolean };
type Ev = Paso & { t: string; m: string };
// Qué nodos y conectores se iluminan en cada paso de la configuración (los números son los data-c de EscenaCfg).
const CFG: Paso[] = [
  { on: ['tronc'], done: ['prov'], c: [0] },
  { on: ['ruta'], done: ['prov', 'tronc'], c: [0, 1] },
  { on: ['hor', 'cer'], done: ['prov', 'tronc', 'ruta'], c: [0, 1, 2, 4] },
  { on: ['ivr'], done: ['prov', 'tronc', 'ruta', 'hor'], c: [0, 1, 2, 3] },
  { on: ['cola', 'ag'], done: ['prov', 'tronc', 'ruta', 'hor', 'ivr'], c: [0, 1, 2, 3, 5, 6] },
  { on: ['ag', 'tronc', 'prov'], done: [], c: [8, 0] },
  { on: ['rec'], done: ['prov', 'tronc', 'ruta', 'hor', 'ivr', 'cola', 'ag'], c: [0, 1, 2, 3, 5, 6, 7], rec: true },
];
const SIM_MS = 1800;
const RUTA = ['prov', 'tronc', 'ruta', 'hor'];
const SIM: Record<'open' | 'closed', { ev: Ev[]; fin: [string, string, string] }> = {
  open: {
    ev: [
      { on: ['prov'], done: [], c: [], t: 'Entra la llamada', m: 'Un cliente marca tu número y la llamada llega desde tu proveedor de telefonía.' },
      { on: ['tronc'], done: ['prov'], c: [0], t: 'Llega por la troncal SIP', m: 'La troncal, registrada con tu proveedor, recibe la llamada y se la entrega a la central.' },
      { on: ['ruta'], done: ['prov', 'tronc'], c: [0, 1], t: 'La ruta entrante la recibe', m: 'La ruta de ese número envía la llamada a la condición de horario.' },
      { on: ['hor'], done: ['prov', 'tronc', 'ruta'], c: [0, 1, 2], t: 'La central revisa el horario', m: 'Es martes a las 10:00 a. m., dentro del horario de atención: la llamada sigue al menú de voz.' },
      { on: ['ivr'], done: RUTA, c: [0, 1, 2, 3], t: 'Menú de voz', m: 'El cliente escucha el saludo y marca 2 para Soporte.' },
      { on: ['cola'], done: [...RUTA, 'ivr'], c: [0, 1, 2, 3, 5], t: 'Espera en la cola', m: 'Escucha la música en espera mientras la central timbra a los agentes de Soporte.' },
      { on: ['ag'], done: [...RUTA, 'ivr', 'cola'], c: [0, 1, 2, 3, 5, 6], rec: true, t: 'Un agente contesta', m: 'La llamada se conecta con el agente y queda grabada en el servidor.' },
      { on: ['rec'], done: [...RUTA, 'ivr', 'cola', 'ag'], c: [0, 1, 2, 3, 5, 6, 7], t: 'Registro y reportes', m: 'Al terminar, la llamada queda en el registro con su fecha, su duración y su resultado, y suma a los reportes.' },
    ],
    fin: ['Llamada atendida dentro de horario', 'Entró por la troncal, pasó por el horario y el menú de voz, esperó en la cola y la atendió un agente. Quedó grabada y registrada.', 'ok'],
  },
  closed: {
    ev: [
      { on: ['prov'], done: [], c: [], t: 'Entra la llamada', m: 'Un cliente marca tu número un sábado en la noche.' },
      { on: ['tronc'], done: ['prov'], c: [0], t: 'Llega por la troncal SIP', m: 'La troncal recibe la llamada y se la entrega a la central.' },
      { on: ['ruta'], done: ['prov', 'tronc'], c: [0, 1], t: 'La ruta entrante la recibe', m: 'La ruta de ese número envía la llamada a la condición de horario.' },
      { on: ['hor', 'cer'], done: ['prov', 'tronc', 'ruta'], c: [0, 1, 2, 4], t: 'La central revisa el horario', m: 'Son las 8:00 p. m. de un sábado, fuera del horario de atención: la llamada va al mensaje de cerrado.' },
      { on: ['cer'], done: RUTA, c: [0, 1, 2, 4], t: 'Mensaje y buzón de voz', m: 'El cliente escucha el horario de atención y puede dejar un mensaje en el buzón de voz. Al equipo le llega un aviso por correo.' },
    ],
    fin: ['Llamada fuera de horario: mensaje y buzón', 'No llegó a los agentes: la central la desvió al mensaje de cerrado y al buzón de voz.', 'warn'],
  },
};

$$('[data-flow=cfg]').forEach(root => {
  const svg = $<SVGElement>('svg[data-cfg]', root);
  if (!svg) return;
  const pan = $('.sg-pan', root);
  const nodes = $$<SVGElement>('[data-n]', svg), links = $$<SVGElement>('[data-c]', svg);
  const fics = $$('[data-fic]', root.closest('section') ?? document);
  const box = $('.sg-status', root), st = $('[data-llam-t]', root), sm = $('[data-llam-m]', root), cap = $('[data-cap]', root);
  const idle: [string, string] = [st?.textContent ?? '', sm?.textContent ?? ''];
  let timers: number[] = [];
  const halt = () => { timers.forEach(t => clearTimeout(t)); timers = []; };
  const say = (t: string, m: string, k: string) => { if (st) st.textContent = t; if (sm) sm.textContent = m; if (box) box.dataset.k = k; };
  const paint = (p: Paso) => {
    nodes.forEach(n => {
      const id = n.dataset.n ?? '';
      n.classList.toggle('on', p.on.includes(id));
      n.classList.toggle('done', p.done.includes(id) && !p.on.includes(id));
      n.classList.toggle('rec-on', !!p.rec && id === 'ag');
    });
    links.forEach(l => l.classList.toggle('on', p.c.includes(Number(l.dataset.c))));
    follow(pan, nodes.find(n => n.dataset.n === p.on[0]) ?? null);
  };
  const run = stepper(root, k => {
    halt(); say(idle[0], idle[1], 'info');
    if (cap) cap.hidden = false;
    paint(CFG[k]);
    fics.forEach((f, i) => f.classList.toggle('on', i === k));
  }, 7000);
  $$('[data-llam]', root).forEach(b => b.addEventListener('click', () => {
    const s = SIM[b.dataset.llam === 'closed' ? 'closed' : 'open'];
    const n = s.ev.length;
    halt(); run.pause();
    if (cap) cap.hidden = true;                           // en pantallas angostas ese texto describe el paso de configuración, no la llamada
    $$('[data-step]', root).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-current', 'false'); });
    const end = () => say(s.fin[0], s.fin[1], s.fin[2]);
    const show = (i: number) => { paint(s.ev[i]); say(`Paso ${i + 1} de ${n}: ${s.ev[i].t}`, s.ev[i].m, 'info'); };
    if (reduce) { paint(s.ev[n - 1]); end(); return; }
    show(0);
    for (let i = 1; i < n; i++) timers.push(window.setTimeout(() => show(i), i * SIM_MS));
    timers.push(window.setTimeout(end, n * SIM_MS));
  }));
});

/* ================= Plano del encabezado ================= */
const plan = $('[data-plan]');
if (plan) {
  const bar = $('.plan-bar', plan)!;
  const btns = $$('[data-layer-btn]', plan);
  const card = $('.plan-card', plan)!;
  const cI = $('.pc-i', card)!, cT = $('.pc-t', card)!, cD = $('.pc-d', card)!, cA = $('.pc-a', card)!;
  const hot = $$<SVGElement>('.sgh', plan);
  let cur = 0, auto = !reduce, vis = true;
  const info = (t: string, d: string, h?: string) => { cT.textContent = t; cD.textContent = d; if (h) cA.setAttribute('href', h); };
  const layerOf = (el: Element) => btns.find(b => b.dataset.layerBtn !== 'all' && el.closest('.ly-' + b.dataset.layerBtn));
  const setLayer = (k: number) => {
    cur = k;
    const b = btns[k];
    plan.dataset.layer = b.dataset.layerBtn;
    btns.forEach((x, i) => { x.classList.toggle('on', i === k); x.setAttribute('aria-selected', String(i === k)); x.tabIndex = i === k ? 0 : -1; });
    hot.forEach(h => h.classList.remove('on'));
    info(b.dataset.t ?? '', b.dataset.d ?? '', b.dataset.h);
    const s = b.querySelector('svg');
    if (s) cI.replaceChildren(s.cloneNode(true));
    bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  };
  btns.forEach((b, k) => {
    b.addEventListener('click', () => { auto = false; setLayer(k); });
    b.addEventListener('keydown', e => {
      const key = (e as KeyboardEvent).key;
      const to = key === 'ArrowRight' ? (k + 1) % btns.length : key === 'ArrowLeft' ? (k - 1 + btns.length) % btns.length : -1;
      if (to < 0) return;
      e.preventDefault(); auto = false; setLayer(to); btns[to].focus();
    });
  });
  hot.forEach(h => {
    const show = () => {
      auto = false;
      hot.forEach(x => x.classList.toggle('on', x === h));
      info(h.dataset.t ?? '', h.dataset.d ?? '', (layerOf(h) ?? btns[cur]).dataset.h);
    };
    h.addEventListener('pointerenter', show);
    h.addEventListener('focus', show);
    h.addEventListener('click', show);
    h.addEventListener('keydown', e => {
      const k = (e as KeyboardEvent).key;
      if (k === 'Enter' || k === ' ') { e.preventDefault(); show(); }
    });
  });
  setLayer(0);
  watch(plan, v => { vis = v; }, 0.25);
  if (!reduce) window.setInterval(() => { if (auto && vis && !document.hidden) setLayer((cur + 1) % btns.length); }, 5600);
}

/* ================= Pestañas ================= */
$$('[data-tabs]').forEach(root => {
  const tabs = $$('[role=tab]', root);
  const panels = $$('[role=tabpanel]', root);
  if (!tabs.length) return;
  const scope = root.closest('[data-alarm-wrap]') ?? document;
  const set = (id: string, focus = false) => {
    tabs.forEach(t => {
      const on = t.dataset.tab === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.forEach(p => { p.hidden = p.dataset.panel !== id; });
    if (root.dataset.sync === 'alarm') {
      const s = $<SVGElement>('svg[data-alarm]', scope);
      if (s) s.dataset.type = id;
    }
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => set(t.dataset.tab ?? ''));
    t.addEventListener('keydown', e => {
      const k = (e as KeyboardEvent).key, n = tabs.length;
      const to = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
      if (to < 0) return;
      e.preventDefault(); set(tabs[to].dataset.tab ?? '', true);
    });
  });
  set((tabs.find(t => t.getAttribute('aria-selected') === 'true') ?? tabs[0]).dataset.tab ?? '');
});

/* ================= Cantonera eléctrica ================= */
$$('[data-cant-wrap]').forEach(root => {
  const svg = $<SVGElement>('svg[data-cant]', root);
  if (!svg) return;
  const box = $('.sg-status', root)!, title = $('[data-status]', root)!, msg = $('[data-msg]', root)!;
  let mode = 'secure', power = true, pulse = false, touched = false, vis = false, tm = 0;
  const say = (locked: boolean): [string, string, string] => {
    if (mode === 'secure') {
      if (!power) return ['Puerta cerrada sin energía', 'Este modelo se queda cerrado cuando falta la energía, así la puerta sigue protegida.', 'locked'];
      return locked
        ? ['Puerta cerrada', 'Con energía y sin pulso, la cantonera mantiene el pestillo bloqueado.', 'locked']
        : ['Puerta liberada', 'El pulso libera la pieza del marco: la puerta se abre sin usar la llave y después vuelve a bloquear.', 'open'];
    }
    if (!power) return ['Puerta liberada sin energía', 'Este modelo libera la puerta cuando falta la energía: sirve en salidas de emergencia, pero la puerta queda sin seguro si se va la luz.', 'open'];
    return locked
      ? ['Puerta cerrada', 'Con energía, la cantonera mantiene el pestillo bloqueado.', 'locked']
      : ['Puerta liberada', 'Al interrumpirse la energía un instante, la cantonera libera la puerta.', 'open'];
  };
  const render = (over?: [string, string, string]) => {
    const locked = mode === 'secure' ? !(power && pulse) : power && !pulse;
    svg.dataset.lock = locked ? 'locked' : 'released';
    svg.dataset.pw = power ? 'on' : 'off';
    const [t, m, k] = over ?? say(locked);
    title.textContent = t; msg.textContent = m; box.dataset.k = k;
  };
  const touch = () => { if (!touched) { touched = true; pulse = false; } clearTimeout(tm); };
  const modes = $$('[data-mode]', root);
  radios(modes, b => { touch(); mode = b.dataset.mode ?? 'secure'; pulse = false; render(); });
  $$('[data-act]', root).forEach(b => b.addEventListener('click', () => {
    touch();
    const a = b.dataset.act;
    if (a === 'pulse') {
      if (!power) {
        render(['Sin energía no hay pulso', mode === 'secure'
          ? 'Para recibir un pulso, la cantonera necesita energía. Restablécela e inténtalo de nuevo.'
          : 'La puerta ya está liberada porque no hay energía. Restablécela para volver a bloquearla.', mode === 'secure' ? 'locked' : 'open']);
        return;
      }
      pulse = true; render();
      tm = window.setTimeout(() => { pulse = false; render(); }, 3400);
    }
    if (a === 'cut') { power = false; pulse = false; render(); }
    if (a === 'restore') { power = true; pulse = false; render(); }
  }));
  render();
  watch(svg, v => { vis = v; }, 0.4);
  if (!reduce) window.setInterval(() => {
    if (touched || !vis || document.hidden) return;
    pulse = true; render();
    window.setTimeout(() => { if (!touched) { pulse = false; render(); } }, 2600);
  }, 6200);
});

/* ================= Alarma ================= */
$$('[data-alarm-wrap]').forEach(root => {
  const svg = $<SVGElement>('svg[data-alarm]', root);
  const toast = $('[data-toast]', root);
  if (!svg || !toast) return;
  const tSpan = toast.querySelector('span')!;
  const box = $('.sg-status', root)!, title = $('[data-status]', root)!, msg = $('[data-msg]', root)!;
  let st = 'off', who = 'out', trg = '', tt = 0, t2 = 0, t3 = 0, touched = false, vis = false, step = 0;
  const say = (txt: string, warn = false) => {
    tSpan.textContent = txt; toast.classList.toggle('warn', warn); toast.hidden = false;
    clearTimeout(tt); tt = window.setTimeout(() => { toast.hidden = true; }, 3000);
  };
  const view = () => {
    svg.dataset.st = st; svg.dataset.int = who;
    if (trg) svg.dataset.trg = trg; else delete svg.dataset.trg;
  };
  const status = (t: string, m: string, k: string) => { title.textContent = t; msg.textContent = m; box.dataset.k = k; };
  const fire = (what: 'door' | 'pir') => {
    const first = st !== 'alarm';
    st = 'alarm';
    trg = trg.includes(what) ? trg : (trg + ' ' + what).trim();
    view();
    say(what === 'door' ? 'Alarma: puerta principal' : 'Alarma: movimiento', true);
    status('Alarma activada', 'Suena la sirena y la central envía el aviso. Pulsa «Desarmar» para silenciarla.', 'alarm');
    if (first) { clearTimeout(t2); t2 = window.setTimeout(() => say('Aviso enviado al celular'), 1600); }
  };
  const act = (a: string) => {
    clearTimeout(t3);
    if (a === 'arm') {
      st = 'armed'; who = 'out'; trg = ''; view();
      say('Alarma armada');
      status('Alarma armada', 'Los sensores están vigilando. Abre la puerta o entra al local para ver cómo reacciona.', 'locked');
    } else if (a === 'door') {
      who = 'door'; view();
      if (st === 'armed') fire('door');
      else if (st === 'off') status('Puerta abierta, alarma desarmada', 'Con la alarma desarmada puedes abrir y entrar sin que suene nada.', 'locked');
    } else if (a === 'enter') {
      const before = who;
      who = 'in'; view();
      if (st === 'armed') {
        if (before === 'out') { fire('door'); t3 = window.setTimeout(() => fire('pir'), 1300); }
        else fire('pir');
      } else if (st === 'alarm') fire('pir');
      else status('Entras sin problema', 'Con la alarma desarmada los sensores no reaccionan.', 'locked');
    } else if (a === 'disarm') {
      st = 'off'; trg = ''; view();
      say('Alarma desarmada');
      status('Alarma desarmada', 'La sirena se silencia y los sensores quedan en reposo.', 'locked');
    }
  };
  $$('[data-a]', root).forEach(b => b.addEventListener('click', () => { touched = true; act(b.dataset.a ?? ''); }));
  view();
  watch(svg, v => { vis = v; }, 0.4);
  const demo = ['arm', 'door', 'enter', 'disarm'];
  if (!reduce) window.setInterval(() => {
    if (touched || !vis || document.hidden) return;
    act(demo[step++ % demo.length]);
  }, 2600);
});

/* ================= Calculadoras ================= */
$$('[data-calc-rec]').forEach(root => {
  const f = (k: string) => $(`[data-f=${k}]`, root);
  const o = (k: string) => $(`[data-o=${k}]`, root)!;
  const run = () => {
    const n = clamp(num(f('n'), 1), 1, 64), mp = num(f('mp'), 2), cod = num(f('cod'), 1);
    const d = clamp(num(f('d'), 30), 1, 365), h = clamp(num(f('h'), 24), 1, 24);
    const mbps = mp * cod;                       // consumo aproximado por cámara
    const gbDay = n * mbps * 10.8 * (h / 24);    // 1 Mbps ≈ 10,8 GB por día
    const total = gbDay * d;
    const show = (gb: number) => (gb >= 1000 ? `${nf.format(gb / 1000)} TB` : `${nf.format(gb)} GB`);
    o('tb').textContent = show(total);
    o('mbps').textContent = `${nf.format(mbps)} Mbps`;
    o('gb').textContent = show(gbDay);
  };
  $$('[data-f]', root).forEach(el => { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
});

$$('[data-calc-poe]').forEach(root => {
  const f = (k: string) => $(`[data-f=${k}]`, root);
  const o = (k: string) => $(`[data-o=${k}]`, root)!;
  const meter = $('.sg-meter', root)!;
  const run = () => {
    const have = clamp(num(f('w'), 0), 0, 5000);
    const need = Math.max(0, num(f('af'), 0)) * 15.4 + Math.max(0, num(f('at'), 0)) * 30 + Math.max(0, num(f('bt'), 0)) * 60;
    const pct = have > 0 ? need / have : need > 0 ? 2 : 0;
    const state = pct <= 0.8 ? 'ok' : pct <= 1 ? 'tight' : 'over';
    meter.dataset.st = state;
    (o('bar') as HTMLElement).style.setProperty('--w', `${Math.min(100, pct * 100).toFixed(1)}%`);
    o('need').textContent = `${nf.format(Math.ceil(need))} W`;
    o('have').textContent = `${nf.format(have)} W`;
    o('msg').textContent = state === 'ok' ? 'Cabe con margen.' : state === 'tight' ? 'Cabe, con poco margen.' : 'No alcanza: hace falta un switch con más potencia PoE.';
  };
  $$('[data-f]', root).forEach(el => { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
});

/* ================= Guía: qué cámara necesito y dónde la pongo ================= */
$$('[data-plc]').forEach(root => {
  $$('.plc', root).forEach(panel => {
    const e = escenarios.find(x => x.id === panel.dataset.panel);
    const ctl = $('[data-ctl]', panel), g = $('[data-g]', panel), svg = $('[data-svg]', panel);
    const ver = $('.plc-ver', panel), vt = $('[data-vt]', panel), vm = $('[data-vm]', panel);
    if (!e || !ctl || !g || !svg || !ver || !vt || !vm) return;
    ctl.hidden = false;                                   // sin JavaScript los controles no se muestran: el dibujo queda con los valores de ejemplo
    const rh = $<HTMLInputElement>('[data-r=h]', panel), rd = $<HTMLInputElement>('[data-r=d]', panel);
    const vh = $('[data-v=h]', panel), vd = $('[data-v=d]', panel);
    const pan = $('.sg-pan', panel);
    // En pantallas angostas el dibujo se desliza de lado: al mover los controles, deja a la vista la cámara y el objetivo
    // (si no caben los dos, el objetivo).
    const keep = () => {
      const t = $('.p-tgt', g), c = $('.p-cam', g);
      if (!pan || !t || !c || pan.scrollWidth <= pan.clientWidth + 4) return;
      const p = pan.getBoundingClientRect(), a = c.getBoundingClientRect(), b = t.getBoundingClientRect(), m = 24;
      const fit = b.right - a.left <= p.width - 2 * m;
      if (fit && a.left < p.left + m) pan.scrollLeft -= p.left + m - a.left;
      else if (b.right > p.right - m) pan.scrollLeft += b.right - (p.right - m);
      else if (!fit && b.left < p.left + m) pan.scrollLeft -= p.left + m - b.left;
    };
    const run = () => {
      const h = num(rh, e.h[2]), d = rd ? num(rd, e.d[2]) : e.d[2];
      g.innerHTML = draw(e, h, d);
      keep();
      const v = veredicto(e, h, d);
      ver.dataset.k = v.k; vt.textContent = v.t; vm.textContent = v.m;
      svg.setAttribute('aria-label', alt(e, h, d));
      if (vh) vh.textContent = `${c1(h)} m`;
      if (vd) vd.textContent = `${c1(d)} m`;
      rh?.setAttribute('aria-valuetext', `${c1(h)} metros`);
      rd?.setAttribute('aria-valuetext', `${c1(d)} metros`);
    };
    [rh, rd].forEach(r => r?.addEventListener('input', run));
  });
});

/* ================= Calculadora de resolución (píxeles por metro) ================= */
$$('[data-calc-res]').forEach(root => {
  const f = (k: string) => $<HTMLInputElement>(`[data-f=${k}]`, root);
  const o = (k: string) => $(`[data-o=${k}]`, root)!;
  const lis = $$('[data-lv]', root), chips = $$('[data-w]', root);
  const n0 = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
  const ppmOf = (id: string) => niveles.find(n => n.id === id)?.ppm ?? 0;
  const run = () => {
    const w = clamp(num(f('w'), 8), 1, 80);
    const px = anchoPx[String(Math.round(num(f('mp'), 4)))] ?? 2560;
    const ppm = px / w;
    const lv = niveles.find(n => ppm >= n.ppm);           // el nivel más alto que se alcanza
    const ancho = (id: string) => nf.format(px / ppmOf(id));
    o('ppm').textContent = `${n0.format(ppm)} px/m`;
    o('lvl').textContent = lv?.t ?? 'Menos que detectar';
    o('max').textContent = `${ancho('identificar')} m`;
    let k = 'ok', txt = 'Alcanza para identificar a una persona, es decir, distinguirla de otra con seguridad.';
    if (lv?.id === 'reconocer') { k = 'warn'; txt = `Alcanza para reconocer a alguien que ya conoces, pero no para identificar con seguridad a un desconocido. Para identificar, deja la zona en ${ancho('identificar')} m de ancho o menos, o sube la resolución.`; }
    else if (lv?.id === 'observar') { k = 'warn'; txt = `Sirve para ver rasgos generales (ropa, tamaño y lo que hace), no para reconocer un rostro. Para reconocer, la zona debería medir ${ancho('reconocer')} m de ancho o menos, o necesitas más resolución.`; }
    else if (lv?.id === 'detectar') { k = 'bad'; txt = `Solo alcanza para saber que hay una persona. Para ver rasgos generales, la zona debería medir ${ancho('observar')} m de ancho o menos, o necesitas más resolución.`; }
    else if (!lv) { k = 'bad'; txt = `Con tan pocos píxeles por metro ni siquiera se detecta bien a una persona. Reduce el ancho de la zona (como máximo ${ancho('detectar')} m para detectar) o reparte la vigilancia en más cámaras.`; }
    const box = o('txt');
    box.textContent = txt; box.dataset.k = k;
    lis.forEach(li => {
      const p = ppmOf(li.dataset.lv ?? '');
      li.classList.toggle('ok', ppm >= p);
      li.classList.toggle('on', li.dataset.lv === lv?.id);
    });
    chips.forEach(c => c.setAttribute('aria-pressed', String(Number(c.dataset.w) === w)));
  };
  chips.forEach(c => c.addEventListener('click', () => { const i = f('w'); if (i) i.value = c.dataset.w ?? '8'; run(); }));
  $$('[data-f]', root).forEach(el => { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
});

/* ================= Calculadora de ancho de banda de las llamadas ================= */
$$('[data-calc-bw]').forEach(root => {
  const f = (k: string) => $(`[data-f=${k}]`, root);
  const o = (k: string) => $(`[data-o=${k}]`, root)!;
  const n0 = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
  const n2 = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const run = () => {
    const n = clamp(Math.round(num(f('n'), 10)), 1, 500), kbps = num(f('cod'), 87.2);
    const tot = n * kbps;
    o('uno').textContent = `${nf.format(kbps)} kbps`;
    o('tot').textContent = `${n0.format(Math.round(tot))} kbps`;
    o('mb').textContent = `${n2.format(tot / 1000)} Mbps`;
  };
  $$('[data-f]', root).forEach(el => { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
});

/* ================= ¿Cuál grabador me conviene? ================= */
$$('[data-choose]').forEach(root => {
  const btns = $$('[data-r]', root);
  const ct = $('[data-ct]', root), cm = $('[data-cm]', root), cb = $('[data-cb]', root);
  const send = $<HTMLAnchorElement>('[data-send]', root);
  if (!btns.length || !ct || !cm || !cb || !send) return;
  radios(btns, b => {
    const r = (b.dataset.r ?? 'nvr').toUpperCase();
    ct.textContent = `Te conviene un ${r}`;
    cm.textContent = b.dataset.m ?? '';
    cb.textContent = `Cotizar con ${r}`;
    send.href = wa(`Hola, quiero cotizar un sistema de cámaras con ${r}. Mi caso: ${b.dataset.caso ?? ''}.`);
  });
});

/* ================= Armador de solución ================= */
$$('[data-builder]').forEach(root => {
  const cases = $$('[data-case]', root);
  const checks = $$<HTMLInputElement>('input[data-item]', root);
  const brand = $('[data-brand]', root)!;
  const marca = $<HTMLSelectElement>('[data-f=marca]', root)!;
  const muni = $<HTMLSelectElement>('[data-f=muni]', root)!;
  const nota = $<HTMLTextAreaElement>('[data-f=nota]', root)!;
  const out = $('[data-msg]', root)!;
  const send = $<HTMLAnchorElement>('[data-send]', root)!;
  let lugar = cases[0]?.dataset.t ?? '';
  const build = () => {
    const lista = checks.filter(c => c.checked).map(c => c.dataset.item ?? '');
    brand.hidden = !checks.some(c => c.value === 'camaras' && c.checked);
    const lines = [`Hola, quiero cotizar en ${muni.value}.`, `Lugar: ${lugar}.`];
    lines.push(lista.length ? `Necesito: ${lista.join(', ')}.` : 'Necesito asesoría para elegir qué instalar.');
    if (!brand.hidden && marca.value) lines.push(`Marca de cámaras: ${marca.value}.`);
    if (nota.value.trim()) lines.push(nota.value.trim());
    const text = lines.join('\n');
    out.textContent = text;
    send.href = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(text)}`;
  };
  radios(cases, b => {
    lugar = b.dataset.t ?? '';
    const sug = (b.dataset.sug ?? '').split(',');
    checks.forEach(c => { c.checked = sug.includes(c.value); });
    build();
  });
  checks.forEach(c => c.addEventListener('change', build));
  [marca, muni, nota].forEach(el => { el.addEventListener('input', build); el.addEventListener('change', build); });
  document.addEventListener('sg-muni', e => {
    const m = (e as CustomEvent<string>).detail;
    if (Array.from(muni.options).some(op => op.value === m || op.textContent === m)) muni.value = m;
    build();
  });
  build();
});

/* ================= Cobertura ================= */
$$('[data-muni]').forEach(root => {
  const q = $<HTMLInputElement>('[data-q]', root);
  const none = $('[data-none]', root);
  const items = $$('li', root);
  q?.addEventListener('input', () => {
    const v = norm(q.value.trim());
    let shown = 0;
    items.forEach(li => {
      const m = li.querySelector<HTMLElement>('[data-m]')?.dataset.m ?? '';
      const ok = !v || norm(m).includes(v);
      li.hidden = !ok;
      if (ok) shown++;
    });
    if (none) none.hidden = shown > 0;
  });
  $$('[data-m]', root).forEach(a => a.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('sg-muni', { detail: a.dataset.m ?? '' }));
  }));
});

/* ================= Menú de la página: resalta la sección actual ================= */
const spy = $('[data-spy]');
if (spy) {
  const inner = $('.sg-nav-in', spy)!;
  const links = $$<HTMLAnchorElement>('a', spy);
  const secs = links.map(a => document.getElementById(a.hash.slice(1)));
  let on = -1, queued = false;
  const update = () => {
    queued = false;
    let k = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= 190) k = i; });
    if (k === on) return;
    on = k;
    links.forEach((a, i) => { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (k >= 0) inner.scrollTo({ left: links[k].offsetLeft - (inner.clientWidth - links[k].offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}
