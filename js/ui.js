/* Zorvaris interaction kit */
(function () {
  const ZV = (window.ZV = window.ZV || {});
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  ZV.reduced = () => rm.matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  ZV.$ = $; ZV.$$ = $$;

  /* ---------- 1. Toggle squash ---------- */
  ZV.setToggle = function (el, on, animate) {
    el.setAttribute('aria-checked', on ? 'true' : 'false');
    if (animate && !rm.matches) {
      el.classList.remove('squash-on', 'squash-off');
      void el.offsetWidth;
      el.classList.add(on ? 'squash-on' : 'squash-off');
    }
  };
  document.addEventListener('click', (e) => {
    const row = e.target.closest('.tgl-row, .inline-tgl');
    const el = e.target.closest('.tgl') || (row && row.querySelector('.tgl'));
    if (!el || el.disabled) return;
    const on = el.getAttribute('aria-checked') !== 'true';
    ZV.setToggle(el, on, true);
    el.dispatchEvent(new CustomEvent('toggle:change', { bubbles: true, detail: { on, id: el.dataset.id } }));
  });
  document.addEventListener('animationend', (e) => {
    if (e.target.classList && e.target.classList.contains('tgl-knob')) e.target.parentElement.classList.remove('squash-on', 'squash-off');
  });

  /* ---------- 2. Hold to confirm ---------- */
  ZV.hold = function (btn) {
    if (btn._hold) return btn._hold;
    const dur = +btn.dataset.hold || 1100;
    const label = $('.hold-label', btn);
    const idle = label ? label.textContent : '';
    let p = 0, dir = 0, raf = 0, last = 0, done = false;
    const paint = () => btn.style.setProperty('--hold', p.toFixed(4));
    function frame(t) {
      const dt = Math.min(48, t - last); last = t;
      p = clamp(p + (dir > 0 ? dt / dur : (-dt / dur) * 2.4), 0, 1);
      paint();
      if (p >= 1 && !done) {
        done = true; dir = 0; raf = 0;
        btn.classList.remove('is-holding'); btn.classList.add('is-done');
        if (label && btn.dataset.done) label.textContent = btn.dataset.done;
        btn.dispatchEvent(new CustomEvent('hold:confirm', { bubbles: true }));
        return;
      }
      if (p <= 0 && dir < 0) { raf = 0; return; }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (done || btn.disabled) return;
      dir = 1; btn.classList.add('is-holding');
      if (label && btn.dataset.holding) label.textContent = btn.dataset.holding;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    function stop() {
      if (done || dir <= 0) return;
      dir = -1; btn.classList.remove('is-holding');
      if (label) label.textContent = idle;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    btn.addEventListener('pointerdown', (e) => { if (e.button === 0) { try { btn.setPointerCapture(e.pointerId); } catch (_) {} start(); } });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((ev) => btn.addEventListener(ev, stop));
    btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
    btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stop(); });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('click', (e) => e.preventDefault());
    btn._hold = {
      reset() { done = false; dir = 0; p = 0; paint(); btn.classList.remove('is-done', 'is-holding'); if (label) label.textContent = idle; },
    };
    return btn._hold;
  };

  /* ---------- 3. Magnetic button ---------- */
  ZV.magnetic = function (el) {
    if (el._mag) return; el._mag = true;
    const reach = 46, pull = 0.32;
    const inner = $('.btn-label', el);
    let tx = 0, ty = 0, queued = false, ev = null;
    function apply() {
      queued = false;
      if (!fine.matches || rm.matches) return;
      const r = el.getBoundingClientRect();
      const cx = r.left - tx + r.width / 2, cy = r.top - ty + r.height / 2;
      const dx = ev.clientX - cx, dy = ev.clientY - cy;
      // do not drift toward the pointer while it is busy with a neighbouring control
      const over = ev.target && ev.target.closest ? ev.target.closest('a, button, input, select, textarea, label, .search') : null;
      const busy = over && over !== el && !el.contains(over);
      const inside = !busy && Math.abs(dx) < r.width / 2 + reach && Math.abs(dy) < r.height / 2 + reach;
      if (inside) {
        tx = clamp(dx * pull, -14, 14); ty = clamp(dy * pull, -10, 10);
        el.classList.add('is-pulled');
        el.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`;
        if (inner) inner.style.transform = `translate(${(tx * 0.35).toFixed(1)}px, ${(ty * 0.35).toFixed(1)}px)`;
      } else if (tx || ty) release();
    }
    function release() {
      tx = ty = 0; el.classList.remove('is-pulled'); el.style.transform = '';
      if (inner) inner.style.transform = '';
    }
    document.addEventListener('pointermove', (e) => { ev = e; if (!queued) { queued = true; requestAnimationFrame(apply); } }, { passive: true });
    document.addEventListener('pointerleave', release);
    window.addEventListener('blur', release);
  };

  /* ---------- 4. Tap pill glide ---------- */
  ZV.pills = function (root, onChange) {
    const glider = document.createElement('span');
    glider.className = 'pills-glider'; glider.setAttribute('aria-hidden', 'true');
    root.prepend(glider);
    root.classList.add('no-anim');
    if (!root.hasAttribute('role')) root.setAttribute('role', 'radiogroup');
    const items = () => $$('.pill', root);
    const current = () => items().find((b) => b.getAttribute('aria-checked') === 'true');
    function place() {
      const a = current();
      if (!a || !a.offsetWidth) { glider.style.width = '0px'; return; }
      glider.style.width = a.offsetWidth + 'px';
      glider.style.height = a.offsetHeight + 'px';
      glider.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
    }
    function set(value, silent) {
      let hit = null;
      items().forEach((b) => {
        const on = b.dataset.value === value;
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        if (on) hit = b;
      });
      place();
      if (hit && root.parentElement && root.parentElement.classList.contains('pills-scroll')) {
        const sc = root.parentElement;
        const left = hit.offsetLeft - (sc.clientWidth - hit.offsetWidth) / 2;
        sc.scrollTo({ left, behavior: rm.matches ? 'auto' : 'smooth' });
      }
      if (!silent && onChange) onChange(value);
    }
    items().forEach((b) => { b.setAttribute('role', 'radio'); b.type = 'button'; b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; });
    root.addEventListener('click', (e) => {
      const b = e.target.closest('.pill');
      if (b && root.contains(b) && b.getAttribute('aria-checked') !== 'true') set(b.dataset.value);
    });
    root.addEventListener('keydown', (e) => {
      const list = items(), i = list.indexOf(document.activeElement);
      if (i < 0) return;
      let n = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % list.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + list.length) % list.length;
      if (n >= 0) { e.preventDefault(); list[n].focus(); set(list[n].dataset.value); }
    });
    place();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-anim')));
    if ('ResizeObserver' in window) new ResizeObserver(() => { root.classList.add('no-anim'); place(); requestAnimationFrame(() => root.classList.remove('no-anim')); }).observe(root);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    return { set, place, get value() { const c = current(); return c ? c.dataset.value : null; } };
  };

  /* ---------- 5. Skeleton handoff ---------- */
  ZV.handoff = function (host, opt) {
    opt = Object.assign({ selector: '[data-sk]', hold: 420, stagger: 26, max: 48 }, opt || {});
    if (host._sk) { host._sk.timers.forEach(clearTimeout); host._sk.layer.remove(); host._sk.els.forEach((el) => el.classList.remove('sk-wait', 'sk-in')); host._sk = null; }
    if (rm.matches) return;
    host.classList.add('sk-host');
    const hr = host.getBoundingClientRect();
    const layer = document.createElement('div');
    layer.className = 'sk-layer'; layer.setAttribute('aria-hidden', 'true');
    const pairs = [];
    $$(opt.selector, host).slice(0, opt.max).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || r.bottom < hr.top || r.top > hr.bottom || r.right < hr.left || r.left > hr.right) return;
      const b = document.createElement('div');
      b.className = 'sk-block';
      const l = Math.max(r.left, hr.left), t = Math.max(r.top, hr.top);
      b.style.cssText = `left:${l - hr.left + host.scrollLeft}px;top:${t - hr.top + host.scrollTop}px;width:${Math.min(r.right, hr.right) - l}px;height:${Math.min(r.bottom, hr.bottom) - t}px`;
      layer.appendChild(b);
      el.classList.add('sk-wait');
      pairs.push([el, b]);
    });
    if (!pairs.length) return;
    host.appendChild(layer);
    const state = { layer, timers: [], els: pairs.map((p) => p[0]) };
    host._sk = state;
    state.timers.push(setTimeout(() => {
      pairs.forEach(([el, b], i) => state.timers.push(setTimeout(() => { b.classList.add('sk-out'); el.classList.remove('sk-wait'); el.classList.add('sk-in'); }, i * opt.stagger)));
      state.timers.push(setTimeout(() => { layer.remove(); state.els.forEach((el) => el.classList.remove('sk-in')); if (host._sk === state) host._sk = null; }, pairs.length * opt.stagger + 460));
    }, opt.hold));
  };

  /* ---------- 6. Button to progress ---------- */
  ZV.progressButton = function (btn) {
    if (btn._btp) return btn._btp;
    btn.classList.add('btp');
    const shape = document.createElement('span'); shape.className = 'btp-shape'; shape.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('span'); fill.className = 'btp-fill'; shape.appendChild(fill);
    const label = document.createElement('span'); label.className = 'btp-label';
    while (btn.firstChild) label.appendChild(btn.firstChild);
    const done = document.createElement('span'); done.className = 'btp-done'; done.setAttribute('aria-hidden', 'true');
    done.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span></span>';
    btn.append(shape, label, done);
    const live = document.createElement('span'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite'); btn.appendChild(live);
    let busy = false;
    btn._btp = {
      run(o) {
        o = Object.assign({ duration: 1000, doneLabel: 'Done', stay: 520 }, o || {});
        if (busy) return Promise.resolve(false);
        busy = true;
        if (rm.matches) { o.duration = 0; o.stay = 150; }
        done.lastChild.textContent = o.doneLabel;
        btn.style.setProperty('--btp-dur', o.duration + 'ms');
        btn.setAttribute('aria-busy', 'true');
        btn.classList.add('is-loading');
        live.textContent = 'Working';
        return new Promise((res) => {
          setTimeout(() => {
            btn.classList.remove('is-loading'); btn.classList.add('is-done'); live.textContent = o.doneLabel;
            setTimeout(() => { res(true); }, o.stay);
          }, o.duration + (rm.matches ? 0 : 420));
        });
      },
      reset() { busy = false; btn.classList.remove('is-loading', 'is-done'); btn.removeAttribute('aria-busy'); live.textContent = ''; },
    };
    return btn._btp;
  };

  /* ---------- 7. Origin-aware menu ---------- */
  let openMenu = null;
  ZV.menu = function (trigger, panel, opt) {
    opt = opt || {};
    if (panel.parentElement !== document.body) document.body.appendChild(panel);
    panel.classList.add('menu'); panel.setAttribute('role', 'menu'); panel.hidden = false;
    if (!panel.id) panel.id = 'menu-' + Math.random().toString(36).slice(2, 8);
    trigger.setAttribute('aria-haspopup', 'menu'); trigger.setAttribute('aria-expanded', 'false'); trigger.setAttribute('aria-controls', panel.id);
    const items = () => $$('[role="menuitem"]', panel);
    function place() {
      const t = trigger.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight, gap = 8, m = 12;
      const pw = panel.offsetWidth, ph = panel.offsetHeight;
      const below = vh - t.bottom - gap, above = t.top - gap;
      const top = below >= ph + m || below >= above ? t.bottom + gap : t.top - gap - ph;
      let left = t.left + pw <= vw - m ? t.left : t.right - pw;
      left = clamp(left, m, Math.max(m, vw - pw - m));
      const y = clamp(top, m, Math.max(m, vh - ph - m));
      panel.style.left = left + 'px'; panel.style.top = y + 'px';
      const ox = clamp(t.left + t.width / 2 - left, 0, pw), oy = top >= t.bottom ? 0 : ph;
      panel.style.transformOrigin = `${ox}px ${oy}px`;
    }
    function open(focusFirst) {
      if (openMenu && openMenu !== api) openMenu.close();
      place();
      panel.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); openMenu = api;
      if (opt.onOpen) opt.onOpen();
      if (focusFirst) { const f = items()[0]; if (f) setTimeout(() => f.focus(), 30); }
    }
    function close(refocus) {
      if (!panel.classList.contains('is-open')) return;
      panel.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false');
      if (openMenu === api) openMenu = null;
      if (refocus) trigger.focus();
    }
    function follow() {
      const t = trigger.getBoundingClientRect();
      if (t.bottom < 0 || t.top > window.innerHeight) close(); else place();
    }
    const api = { open, close, follow, toggle: () => (panel.classList.contains('is-open') ? close() : open()) };
    trigger.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); panel.classList.contains('is-open') ? close() : open(e.detail === 0); });
    panel.addEventListener('click', (e) => {
      const it = e.target.closest('[role="menuitem"]');
      if (!it) return;
      if (opt.onSelect) opt.onSelect(it.dataset.action, it, e);
      close(it.tagName !== 'A');
    });
    panel.addEventListener('keydown', (e) => {
      const list = items(), i = list.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
      else if (e.key === 'Tab') close();
    });
    trigger.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); open(true); } });
    return api;
  };
  document.addEventListener('pointerdown', (e) => { if (openMenu && !e.target.closest('.menu.is-open') && !e.target.closest('[aria-haspopup="menu"][aria-expanded="true"]')) openMenu.close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openMenu) openMenu.close(true); });
  window.addEventListener('resize', () => openMenu && openMenu.close());
  // follow the trigger while the page scrolls; close once it leaves the screen
  window.addEventListener('scroll', () => openMenu && openMenu.follow(), { passive: true });

  /* ---------- 8. Search expand ---------- */
  ZV.searchExpand = function (root, opt) {
    opt = opt || {};
    const btn = $('.search-btn', root), input = $('.search-input', root), results = $('.search-results', root);
    let active = -1;
    function width() {
      if (!opt.measure) return;
      root.style.setProperty('--search-w', opt.measure() + 'px');
    }
    function open() {
      width(); root.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); input.tabIndex = 0;
      input.focus({ preventScroll: true });
      if (opt.onOpen) opt.onOpen();
    }
    function close(force) {
      if (!force && input.value.trim()) return;
      root.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); input.tabIndex = -1;
      if (results) results.hidden = true;
      if (force && input.value) { input.value = ''; if (opt.onInput) opt.onInput(''); }
      if (opt.onClose) opt.onClose();
    }
    function draw() {
      if (!results || !opt.find) return;
      const q = input.value.trim();
      if (!q) { results.hidden = true; return; }
      const hits = opt.find(q).slice(0, 6);
      active = hits.length ? 0 : -1;
      results.innerHTML = hits.length
        ? hits.map((h, i) => `<a href="${h.url}" role="option" class="${i === 0 ? 'is-active' : ''}"><span>${ZV.esc ? ZV.esc(h.title) : h.title}</span><span>${h.kind}</span></a>`).join('')
        : `<div class="empty">Nothing matches “${(ZV.esc ? ZV.esc(q) : q)}”. Try “email” or a theme name.</div>`;
      results.hidden = false;
    }
    input.tabIndex = -1;
    btn.addEventListener('click', () => { if (root.classList.contains('is-open')) { input.value.trim() ? input.focus() : close(true); } else open(); });
    input.addEventListener('input', () => { draw(); if (opt.onInput) opt.onInput(input.value.trim()); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(true); btn.focus(); return; }
      if (!results || results.hidden) return;
      const links = $$('a', results);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!links.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach((a, i) => a.classList.toggle('is-active', i === active));
      } else if (e.key === 'Enter' && links[active]) { e.preventDefault(); links[active].click(); }
    });
    root.addEventListener('focusout', () => setTimeout(() => { if (!root.contains(document.activeElement)) { if (results) results.hidden = true; close(false); } }, 0));
    window.addEventListener('resize', width);
    return { open, close, input };
  };

  /* ---------- 9. Velocity tilt ---------- */
  /* a) horizontal scroller: cards lean with scroll or drag speed */
  ZV.tiltScroller = function (sc) {
    let last = sc.scrollLeft, rot = 0, vel = 0, raf = 0, idle = 0;
    function loop() {
      const x = sc.scrollLeft, d = x - last; last = x;
      vel += (d - vel) * 0.35;
      const target = rm.matches ? 0 : clamp(-vel * 0.42, -12, 12);
      rot += (target - rot) * 0.16;
      sc.style.setProperty('--ty', rot.toFixed(2));
      sc.style.setProperty('--tz', (rot * 0.12).toFixed(2));
      idle = Math.abs(rot) < 0.03 && Math.abs(d) < 0.2 ? idle + 1 : 0;
      if (idle > 12) { sc.style.setProperty('--ty', 0); sc.style.setProperty('--tz', 0); raf = 0; return; }
      raf = requestAnimationFrame(loop);
    }
    const kick = () => { if (!raf) { idle = 0; last = sc.scrollLeft; raf = requestAnimationFrame(loop); } };
    sc.addEventListener('scroll', kick, { passive: true });
    // drag to scroll with a mouse, with a little momentum on release
    let down = false, sx = 0, sl = 0, moved = 0, lx = 0, lt = 0, v = 0, mom = 0;
    sc.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button')) return;
      down = true; sx = lx = e.clientX; sl = sc.scrollLeft; moved = 0; v = 0; lt = performance.now(); cancelAnimationFrame(mom);
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 4) { sc.classList.add('is-dragging'); sc.scrollLeft = sl - dx; }
      const now = performance.now(); v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return; down = false;
      setTimeout(() => sc.classList.remove('is-dragging'), 0);
      if (rm.matches) return;
      let speed = clamp(-v * 16, -60, 60);
      (function glide() { if (Math.abs(speed) < 0.4) return; sc.scrollLeft += speed; speed *= 0.94; mom = requestAnimationFrame(glide); })();
    });
    sc.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    sc.addEventListener('dragstart', (e) => e.preventDefault());
  };
  /* b) grid cards: lean with pointer speed, or with page scroll speed on touch */
  ZV.tiltCards = function (container, selector) {
    const cards = new Map();
    let raf = 0, sy = window.scrollY, sv = 0;
    function loop() {
      let alive = false;
      const y = window.scrollY, dy = y - sy; sy = y; sv += (dy - sv) * 0.3;
      const scrollTilt = rm.matches || fine.matches ? 0 : clamp(sv * 0.35, -7, 7);
      $$(selector, container).forEach((el) => {
        let s = cards.get(el);
        if (!s) { s = { x: 0, y: 0, tx: 0, ty: 0 }; cards.set(el, s); }
        const gx = s.tx + scrollTilt;
        s.x += (gx - s.x) * 0.14; s.y += (s.ty - s.y) * 0.14;
        s.tx *= 0.86; s.ty *= 0.86;
        if (Math.abs(s.x) > 0.02 || Math.abs(s.y) > 0.02 || Math.abs(gx) > 0.02 || Math.abs(s.ty) > 0.02) alive = true;
        el.style.setProperty('--tx', s.x.toFixed(2)); el.style.setProperty('--ty', s.y.toFixed(2));
      });
      if (alive || Math.abs(sv) > 0.1) raf = requestAnimationFrame(loop);
      else { raf = 0; cards.forEach((s, el) => { el.style.setProperty('--tx', 0); el.style.setProperty('--ty', 0); }); }
    }
    const kick = () => { if (!raf) { sy = window.scrollY; raf = requestAnimationFrame(loop); } };
    let px = 0, py = 0, pt = 0;
    container.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || rm.matches) return;
      const el = e.target.closest(selector); const now = performance.now();
      if (el && pt && now - pt < 80) {
        const dt = Math.max(1, now - pt), vx = (e.clientX - px) / dt, vy = (e.clientY - py) / dt;
        let s = cards.get(el); if (!s) { s = { x: 0, y: 0, tx: 0, ty: 0 }; cards.set(el, s); }
        s.ty = clamp(s.ty + vx * 3.2, -11, 11); s.tx = clamp(s.tx - vy * 3.2, -9, 9);
        kick();
      }
      px = e.clientX; py = e.clientY; pt = now;
    }, { passive: true });
    window.addEventListener('scroll', () => { if (!fine.matches) kick(); }, { passive: true });
  };

  /* ---------- 10. Liquid heart ---------- */
  let heartN = 0;
  const HEART = 'M12 20.6s-7.6-4.5-9.3-9.3C1.5 7.8 3.6 4.4 7 4.4c2 0 3.6 1 5 2.9 1.4-1.9 3-2.9 5-2.9 3.4 0 5.5 3.4 4.3 6.9-1.7 4.8-9.3 9.3-9.3 9.3z';
  const WAVE = 'M-24 3 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V32 H-24 Z';
  ZV.heartHTML = function (id, name, liked) {
    const n = ++heartN;
    return `<button type="button" class="heart" data-heart="${id}" aria-pressed="${liked ? 'true' : 'false'}" aria-label="Save ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="lh${n}"><path d="${HEART}"/></clipPath></defs><g clip-path="url(#lh${n})"><g class="lh-level"><path class="lh-wave lh-wave-2" d="${WAVE}"/><path class="lh-wave" d="${WAVE}" transform="translate(0 1.5)"/></g></g><path class="lh-outline" d="${HEART}"/></svg></button>`;
  };
  document.addEventListener('click', (e) => {
    const h = e.target.closest('.heart');
    if (!h) return;
    e.preventDefault(); e.stopPropagation();
    const on = h.getAttribute('aria-pressed') !== 'true';
    h.setAttribute('aria-pressed', on ? 'true' : 'false');
    h.classList.add('is-moving');
    clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove('is-moving'), 1000);
    h.dispatchEvent(new CustomEvent('heart:change', { bubbles: true, detail: { id: h.dataset.heart, on } }));
  });

  /* ---------- helpers ---------- */
  let toastEl, toastT;
  ZV.toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2400);
  };
  ZV.copy = async function (text, okMsg) {
    try { await navigator.clipboard.writeText(text); ZV.toast(okMsg || 'Copied'); return true; } catch (_) {}
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove();
      ZV.toast(ok ? okMsg || 'Copied' : 'Could not copy. Select the text and copy it by hand.'); return ok;
    } catch (_) { ZV.toast('Could not copy. Select the text and copy it by hand.'); return false; }
  };
  ZV.setRange = function (input) {
    const min = +input.min || 0, max = +input.max || 100;
    input.style.setProperty('--pct', ((input.value - min) / (max - min)) * 100 + '%');
  };
  ZV.saved = new Set();
  ZV.readSaved = function () {
    const m = /(?:^|[#&])saved=([^&]*)/.exec(location.hash || '');
    if (m) decodeURIComponent(m[1]).split('.').forEach((id) => id && ZV.saved.add(id));
  };

  /* ---------- header ---------- */
  function initHeader() {
    const header = $('.header'); if (!header) return;
    const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 8);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

    // nav glider follows hover and rests on the current page
    const nav = $('.nav', header);
    if (nav) {
      const glider = $('.nav-glider', nav), links = $$('a', nav), cur = links.find((a) => a.getAttribute('aria-current') === 'page');
      const move = (a) => {
        if (!a) { glider.classList.remove('is-on'); return; }
        const ar = a.getBoundingClientRect(), nr = nav.getBoundingClientRect();
        glider.style.width = ar.width + 'px';
        glider.style.transform = `translate(${ar.left - nr.left}px, ${ar.top - nr.top}px)`;
        glider.classList.add('is-on');
      };
      links.forEach((a) => { a.addEventListener('pointerenter', () => move(a)); a.addEventListener('focus', () => move(a)); });
      nav.addEventListener('pointerleave', () => move(cur)); nav.addEventListener('focusout', () => move(cur));
      move(cur); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => move(cur));
      window.addEventListener('resize', () => move(cur));
    }
    const burger = $('.burger', header), navMenu = $('#nav-menu');
    if (burger && navMenu) ZV.menu(burger, navMenu);

    const search = $('.search[data-site-search]', header);
    if (search) {
      const index = [
        { title: 'Home', kind: 'Page', url: 'index.html', k: 'home zorvaris websites' },
        { title: 'Themes', kind: 'Page', url: 'themes.html', k: 'themes designs templates looks gallery' },
        { title: 'Studio', kind: 'Page', url: 'studio.html', k: 'studio simulator preview try design builder demo' },
        { title: 'Features', kind: 'Page', url: 'features.html', k: 'features included hosting security support' },
        { title: 'Email and domain', kind: 'Page', url: 'email.html', k: 'email domain microsoft 365 outlook mailbox mailboxes teams onedrive' },
        { title: 'Get a quote', kind: 'Page', url: 'quote.html', k: 'start project contact quote brief price cost hire' },
        { title: 'Microsoft 365 email', kind: 'Email', url: 'email.html', k: 'microsoft 365 office outlook 300' },
        { title: 'Your own domain', kind: 'Email', url: 'email.html#builder', k: 'domain name address .ca .com' },
        { title: 'Up to 300 mailboxes', kind: 'Email', url: 'email.html#builder', k: 'mailboxes users staff team 300' },
        { title: 'Online booking', kind: 'Feature', url: 'features.html#g-design', k: 'booking appointments calendar schedule' },
        { title: 'Online store', kind: 'Feature', url: 'features.html#g-design', k: 'store shop ecommerce products cart' },
        { title: 'Mobile layout', kind: 'Feature', url: 'features.html#g-design', k: 'mobile phone responsive tablet' },
        { title: 'Search basics', kind: 'Feature', url: 'features.html#g-speed', k: 'seo search google ranking' },
        { title: 'Security certificate', kind: 'Feature', url: 'features.html#g-speed', k: 'ssl https security certificate padlock hosting' },
        { title: 'Questions and answers', kind: 'Help', url: 'features.html#faq', k: 'faq questions help how long' },
        { title: 'Which site do I need?', kind: 'Help', url: 'features.html#picker', k: 'one page multi page type size' },
      ].concat((ZV.themes || []).map((t) => ({ title: t.name + ' theme', kind: 'Theme', url: 'studio.html#t=' + t.id, k: t.name + ' ' + t.tags.join(' ') + ' ' + t.blurb + ' ' + (t.dark ? 'dark' : 'light') })));
      ZV.searchExpand(search, {
        measure: () => { const r = search.getBoundingClientRect(), w = $('.header-in', header).getBoundingClientRect(); return Math.min(340, r.right - w.left); },
        find: (q) => { const t = q.toLowerCase().split(/\s+/); return index.filter((it) => t.every((w) => (it.title + ' ' + it.k).toLowerCase().includes(w))); },
      });
    }
  }

  ZV.init = function (root) {
    root = root || document;
    $$('[data-magnetic]', root).forEach(ZV.magnetic);
    $$('.hold', root).forEach(ZV.hold);
    $$('input.range', root).forEach((r) => { ZV.setRange(r); r.addEventListener('input', () => ZV.setRange(r)); });
  };
  document.addEventListener('DOMContentLoaded', () => { initHeader(); ZV.init(); });
})();
