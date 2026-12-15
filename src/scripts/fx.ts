// Efectos de la portada y de las páginas de producto: vitrina, dictado, puntos de interés y recorrido.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

/* ---- Dictado palabra por palabra ---- */
type Note = HTMLElement & { _t?: number };
function prepNote(card: Note) {
  card.querySelectorAll<HTMLElement>('[data-ty]').forEach(p => {
    const walk = (node: Node) => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          (n.textContent || '').split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) frag.appendChild(document.createTextNode(tok));
            else { const s = document.createElement('span'); s.className = 'w on'; s.textContent = tok; frag.appendChild(s); }
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(p);
  });
}
function playNote(card: Note) {
  const ws = Array.from(card.querySelectorAll<HTMLElement>('.w'));
  clearTimeout(card._t);
  ws.forEach(w => w.classList.remove('on'));
  let i = 0;
  const loop = !card.closest('.show');
  const step = () => {
    if (i < ws.length) { ws[i++].classList.add('on'); card._t = window.setTimeout(step, 90); }
    else if (loop) card._t = window.setTimeout(() => playNote(card), 6500);
  };
  card._t = window.setTimeout(step, 700);
}
const notes = Array.from(document.querySelectorAll<Note>('[data-note]'));
if (!reduce) {
  notes.forEach(prepNote);
  const io = new IntersectionObserver(es => es.forEach(e => {
    const sc = (e.target as HTMLElement).closest('[data-scene]');
    if (e.isIntersecting && (!sc || sc.classList.contains('on')) && !(e.target as Note)._t) playNote(e.target as Note);
  }), { threshold: .5 });
  notes.forEach(n => io.observe(n));
  document.addEventListener('scene-on', e => {
    const n = (e as CustomEvent<HTMLElement>).detail.querySelector<Note>('[data-note]');
    if (n) playNote(n);
  });
}

/* ---- Inclinación suave y puntos de interés ---- */
document.querySelectorAll<HTMLElement>('.show-stage').forEach(st => {
  let hover = false;
  if (!reduce && fine) {
    st.addEventListener('pointermove', e => {
      const r = st.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - .5) * 2, y = ((e.clientY - r.top) / r.height - .5) * 2;
      st.style.setProperty('--rx', (-y * 2).toFixed(2) + 'deg');
      st.style.setProperty('--ry', (x * 2.6).toFixed(2) + 'deg');
      st.style.setProperty('--mx', x.toFixed(2));
      st.style.setProperty('--my', y.toFixed(2));
    });
    st.addEventListener('pointerleave', () => ['--rx', '--ry', '--mx', '--my'].forEach(v => st.style.setProperty(v, '0')));
  }
  st.addEventListener('pointerenter', () => { hover = true; st.querySelectorAll('.hs.on').forEach(h => h.classList.remove('on')); });
  st.addEventListener('pointerleave', () => { hover = false; });
  let idx = -1;
  if (!reduce) window.setInterval(() => {
    if (hover || document.hidden) return;
    const sc = st.querySelector('.scene.on'); if (!sc) return;
    const hs = Array.from(sc.querySelectorAll('.hs')); if (!hs.length) return;
    hs.forEach(h => h.classList.remove('on'));
    idx = (idx + 1) % hs.length;
    hs[idx].classList.add('on');
  }, 3200);
});

/* ---- Vitrina de la portada ---- */
document.querySelectorAll<HTMLElement>('[data-show]').forEach(root => {
  const tabs = Array.from(root.querySelectorAll<HTMLElement>('[data-tab]'));
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-scene]'));
  const DUR = 9500;
  let cur = 0, elapsed = 0, hold = false, vis = true, last = performance.now();
  const go = (n: number) => {
    cur = n; elapsed = 0;
    tabs.forEach((t, k) => { t.classList.toggle('on', k === n); t.setAttribute('aria-selected', String(k === n)); t.style.setProperty('--p', '0'); });
    scenes.forEach((s, k) => s.classList.toggle('on', k === n));
    document.dispatchEvent(new CustomEvent('scene-on', { detail: scenes[n] }));
  };
  tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
  root.addEventListener('pointerenter', () => { hold = true; });
  root.addEventListener('pointerleave', () => { hold = false; });
  new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; })).observe(root);
  if (reduce) return;
  const tick = (t: number) => {
    const dt = t - last; last = t;
    if (vis && !hold && !document.hidden) {
      elapsed += dt;
      tabs[cur].style.setProperty('--p', String(Math.min(1, elapsed / DUR)));
      if (elapsed >= DUR) go((cur + 1) % tabs.length);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

/* ---- Recorrido guiado ---- */
document.querySelectorAll<HTMLElement>('[data-tour]').forEach(root => {
  const steps: { img: string; x?: number; y?: number; w?: number; h?: number }[] = JSON.parse(root.dataset.steps || '[]');
  const ratios: Record<string, number> = JSON.parse(root.dataset.ratios || '{}');
  const btns = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  const shots = Array.from(root.querySelectorAll<HTMLElement>('.shot'));
  const body = root.querySelector<HTMLElement>('.tv')!;
  const spot = root.querySelector<HTMLElement>('[data-spot]')!;
  const cap = root.querySelector<HTMLElement>('[data-cap]');
  const DUR = 7000;
  let cur = 0, elapsed = 0, hold = false, vis = false, last = performance.now(), auto = true;
  const fit = () => { body.style.height = body.clientWidth * (ratios[steps[cur].img] || .5) + 'px'; };
  const go = (n: number, user = false) => {
    cur = n; elapsed = 0; if (user) auto = false;
    const s = steps[n];
    btns.forEach((b, k) => { b.classList.toggle('on', k === n); b.style.setProperty('--p', '0'); });
    shots.forEach(sh => sh.classList.toggle('on', sh.dataset.img === s.img));
    fit();
    if (s.w !== undefined) {
      spot.style.opacity = '1';
      spot.style.left = s.x + '%'; spot.style.top = s.y + '%'; spot.style.width = s.w + '%'; spot.style.height = s.h + '%';
    } else spot.style.opacity = '0';
    if (cap) cap.textContent = btns[n].querySelector('small')?.textContent || '';
  };
  btns.forEach((b, k) => b.addEventListener('click', () => go(k, true)));
  addEventListener('resize', fit);
  go(0);
  new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; }), { threshold: .35 }).observe(root);
  root.addEventListener('pointerenter', () => { hold = true; });
  root.addEventListener('pointerleave', () => { hold = false; });
  if (reduce) return;
  const tick = (t: number) => {
    const dt = t - last; last = t;
    if (auto && vis && !hold && !document.hidden) {
      elapsed += dt;
      btns[cur].style.setProperty('--p', String(Math.min(1, elapsed / DUR)));
      if (elapsed >= DUR) go((cur + 1) % btns.length);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

/* ---- Explorador de módulos ---- */
document.querySelectorAll<HTMLElement>('[data-mods]').forEach(root => {
  const btns = Array.from(root.querySelectorAll<HTMLElement>('[data-m]'));
  const ps = Array.from(root.querySelectorAll<HTMLElement>('[data-p]'));
  const go = (n: number, focus = false) => {
    btns.forEach((b, k) => { b.classList.toggle('on', k === n); b.setAttribute('aria-selected', String(k === n)); b.tabIndex = k === n ? 0 : -1; });
    ps.forEach((p, k) => p.classList.toggle('on', k === n));
    if (focus) btns[n].focus();
  };
  btns.forEach((b, k) => {
    b.addEventListener('click', () => go(k));
    b.addEventListener('keydown', e => {
      const key = (e as KeyboardEvent).key;
      if (key === 'ArrowDown' || key === 'ArrowRight') { e.preventDefault(); go((k + 1) % btns.length, true); }
      if (key === 'ArrowUp' || key === 'ArrowLeft') { e.preventDefault(); go((k - 1 + btns.length) % btns.length, true); }
    });
  });
  go(0);
});

/* ---- Del celular del mesero a la impresora ---- */
document.querySelectorAll<HTMLElement>('[data-flow]').forEach(root => {
  const btn = root.querySelector<HTMLButtonElement>('[data-send]');
  if (!btn) return;
  let t = 0;
  const send = () => {
    clearTimeout(t);
    root.classList.remove('sent'); btn.classList.remove('done'); btn.textContent = 'Enviando…';
    void root.offsetWidth;
    t = window.setTimeout(() => {
      root.classList.add('sent'); btn.classList.add('done'); btn.textContent = 'Enviado a cocina';
      t = window.setTimeout(() => { btn.classList.remove('done'); btn.textContent = 'Enviar a cocina'; }, 6000);
    }, reduce ? 0 : 700);
  };
  btn.addEventListener('click', send);
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); send(); } }), { threshold: .5 }).observe(root);
});
