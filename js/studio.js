(function () {
  const ZV = window.ZV, $ = ZV.$, $$ = ZV.$$;
  const LAYOUT_SVG = {
    store: '<rect x="2" y="2" width="56" height="24" rx="2" opacity=".3"/><rect x="6" y="12" width="22" height="5" rx="1"/><rect x="6" y="19" width="9" height="3" rx="1.5"/><rect x="38" y="16" width="17" height="7" rx="1.5"/><rect x="2" y="29" width="12" height="9" rx="1" opacity=".6"/><rect x="17" y="29" width="12" height="9" rx="1" opacity=".6"/><rect x="31" y="29" width="12" height="9" rx="1" opacity=".6"/><rect x="46" y="29" width="12" height="9" rx="1" opacity=".6"/>',
    lookbook: '<rect x="3" y="4" width="40" height="7" rx="1"/><rect x="3" y="13" width="30" height="7" rx="1"/><rect x="3" y="18" width="32" height="18" opacity=".3"/><rect x="39" y="12" width="18" height="25" opacity=".55"/>',
    product: '<rect x="2" y="2" width="27" height="36" rx="2" opacity=".55"/><rect x="31" y="2" width="27" height="36" rx="2" opacity=".2"/><rect x="34" y="9" width="20" height="6" rx="1"/><rect x="34" y="18" width="14" height="2" rx="1" opacity=".5"/><rect x="34" y="24" width="21" height="3" rx="1" opacity=".5"/><rect x="34" y="30" width="21" height="5" rx="2.5"/>',
    booker: '<rect x="3" y="5" width="25" height="5" rx="1"/><rect x="3" y="14" width="28" height="22" rx="2" opacity=".35"/><rect x="35" y="4" width="22" height="32" rx="3" opacity=".22"/><g><rect x="38" y="8" width="4" height="4"/><rect x="44" y="8" width="4" height="4" opacity=".5"/><rect x="50" y="8" width="4" height="4" opacity=".5"/><rect x="38" y="14" width="4" height="4" opacity=".5"/><rect x="44" y="14" width="4" height="4" opacity=".5"/><rect x="50" y="14" width="4" height="4"/></g><rect x="38" y="29" width="16" height="4" rx="2"/>',
    classes: '<rect x="3" y="4" width="28" height="9" rx="1"/><rect x="36" y="3" width="21" height="11" opacity=".35"/><rect x="3" y="18" width="54" height="4" opacity=".35"/><rect x="3" y="18" width="10" height="4"/><rect x="3" y="25" width="30" height="2"/><rect x="47" y="24" width="10" height="4" rx="1"/><rect x="3" y="32" width="24" height="2"/><rect x="47" y="31" width="10" height="4" rx="1"/>',
    table: '<rect x="2" y="2" width="56" height="36" rx="2" opacity=".35"/><rect x="14" y="11" width="32" height="5" rx="1"/><rect x="8" y="26" width="44" height="7" rx="1"/>',

    split: '<rect x="4" y="12" width="20" height="4" rx="1"/><rect x="4" y="19" width="14" height="2" rx="1" opacity=".5"/><rect x="4" y="25" width="9" height="4" rx="2"/><rect x="31" y="7" width="25" height="26" rx="2" opacity=".35"/>',
    cover: '<rect x="2" y="2" width="56" height="36" rx="2" opacity=".35"/><rect x="6" y="20" width="26" height="4" rx="1"/><rect x="6" y="27" width="16" height="2" rx="1" opacity=".6"/><rect x="6" y="31" width="9" height="3" rx="1.5"/>',
    editorial: '<rect x="14" y="5" width="32" height="4" rx="1"/><rect x="20" y="11" width="20" height="2" rx="1" opacity=".5"/><rect x="25" y="15" width="10" height="3" rx="1.5"/><rect x="4" y="22" width="52" height="15" rx="2" opacity=".35"/>',
    bold: '<rect x="2" y="2" width="56" height="27" opacity=".28"/><rect x="6" y="8" width="26" height="6" rx="1"/><rect x="6" y="16" width="19" height="6" rx="1"/><rect x="38" y="12" width="17" height="24" rx="2" opacity=".6"/>',
    minimal: '<rect x="4" y="6" width="42" height="6" rx="1"/><rect x="4" y="14" width="30" height="6" rx="1"/><rect x="4" y="25" width="52" height="1.5"/><rect x="4" y="30" width="52" height="7" rx="1" opacity=".35"/>',
    stack: '<rect x="3" y="7" width="34" height="26" rx="3" opacity=".25"/><rect x="7" y="13" width="17" height="4" rx="1"/><rect x="7" y="20" width="12" height="2" rx="1" opacity=".5"/><rect x="7" y="25" width="8" height="4" rx="2"/><rect x="31" y="10" width="24" height="24" rx="3" opacity=".6"/>',
  };

  document.addEventListener('DOMContentLoaded', () => {
    let s = ZV.decode(location.hash);
    s.team = [];
    const small = () => window.innerWidth < 700;
    if (small()) s.device = 'phone';
    const area = $('#area'), device = $('#device'), frame = $('#frame'), device2 = $('#device2'), frame2 = $('#frame2');
    const urlEl = $('#url'), designName = $('#design-name');
    let inboxCtl = null;
    let pickedInd = /[#&]i=/.test(location.hash), pickedLook = /[#&]t=/.test(location.hash);
    const kindOf = (l) => (ZV.layouts[l] || {}).kind;

    /* ---------- drawing ---------- */
    function fitFrame(box, inner, dw, w, h) {
      const scale = Math.min(1, w / dw);
      box.style.width = w + 'px'; box.style.height = h + 'px';
      inner.style.width = (scale < 1 ? dw : w) + 'px';
      inner.style.height = Math.ceil(h / scale) + 'px';
      inner.style.transform = scale < 1 ? `scale(${scale})` : 'none';
    }
    function layout() {
      const W = area.clientWidth, H = area.clientHeight;
      if (!W || !H) return;
      let d = s.view === 'site' ? s.device : 'desktop';
      device.classList.toggle('is-framed', d === 'tablet' || (d === 'phone' && W >= 480));
      device2.hidden = d !== 'both';
      if (d === 'desktop' || d === 'both') {
        device.style.borderRadius = '0px';
        fitFrame(device, frame, s.view === 'site' ? 1200 : 1100, W, H);
      } else if (d === 'tablet') {
        const k = Math.min(1, (W - 32) / 768, (H - 32) / 1024);
        device.style.borderRadius = '14px';
        fitFrame(device, frame, 768, Math.round(768 * k), Math.round(1024 * k));
      } else if (W < 480) {
        device.style.borderRadius = '0px';
        fitFrame(device, frame, 390, W, H);
      } else {
        const k = Math.min(1, (W - 32) / 390, (H - 32) / 800);
        device.style.borderRadius = '26px';
        fitFrame(device, frame, 390, Math.round(390 * k), Math.round(800 * k));
      }
      if (d === 'both') {
        const h2 = Math.round(H * 0.84), k2 = Math.min(h2 / 760, (W * 0.34) / 390);
        fitFrame(device2, frame2, 390, Math.round(390 * k2), h2);
      }
    }
    function render(o) {
      o = o || {};
      const keep = o.keepScroll ? frame.scrollTop : 0;
      const r = ZV.resolve(s);
      if (s.view === 'site') {
        frame.innerHTML = ZV.renderSite(s);
        if (s.device === 'both') frame2.innerHTML = ZV.renderSite(s);
        urlEl.textContent = 'www.' + r.domain;
      } else if (s.view === 'search') {
        frame.innerHTML = ZV.renderSearch(s); urlEl.textContent = 'Search results for ' + r.name;
      } else if (s.view === 'inbox') {
        if (!inboxCtl) inboxCtl = ZV.mountInbox(frame, () => s, area); else inboxCtl.draw(false);
        urlEl.textContent = 'Mail · hello@' + r.domain;
      } else {
        frame.innerHTML = ZV.renderSignature(s); urlEl.textContent = 'Mail · signature';
      }
      layout();
      frame.scrollTop = keep;
      if (o.focus) {
        const el = frame.querySelector(`[data-sec="${o.focus}"]`);
        if (el) { const k = frame.getBoundingClientRect().width / frame.offsetWidth || 1; frame.scrollTo({ top: Math.max(0, (el.getBoundingClientRect().top - frame.getBoundingClientRect().top) / k + frame.scrollTop - 70), behavior: ZV.reduced() ? 'auto' : 'smooth' }); }
      }
      if (o.handoff) ZV.handoff(area, { hold: 360 });
      const t = ZV.themes.find((x) => x.id === s.theme);
      const same = t && t.layout === s.layout && t.palette === s.palette && !s.accent && t.font === s.font && t.radius === s.radius && t.dark === s.dark;
      designName.textContent = `${t ? t.name : 'Custom'}${same ? '' : ', customised'} · ${ZV.layouts[s.layout].name} · ${s.accent ? 'Own colour' : ZV.palettes[s.palette].name} · ${ZV.fonts[s.font].name}`;
      try { history.replaceState(null, '', '#' + ZV.encode(s)); } catch (_) {}
    }
    ZV.bindSite(frame); ZV.bindSite(frame2);
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(area);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

    /* ---------- option groups ---------- */
    function radios(box, html, onPick) {
      box.innerHTML = html;
      box.addEventListener('click', (e) => { const b = e.target.closest('[role="radio"]'); if (b && box.contains(b)) onPick(b.dataset.value); });
      box.addEventListener('keydown', (e) => {
        const list = $$('[role="radio"]', box), i = list.indexOf(document.activeElement); if (i < 0) return;
        let n = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % list.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + list.length) % list.length;
        if (n >= 0) { e.preventDefault(); list[n].focus(); onPick(list[n].dataset.value); }
      });
    }
    const mark = (box, v) => $$('[role="radio"]', box).forEach((b) => { const on = b.dataset.value === v; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });

    const oInd = $('#o-industry'), oTheme = $('#o-theme'), oLayout = $('#o-layout'), oPal = $('#o-palette'), oFont = $('#o-font');
    let pickedGoal = null;
    radios(oInd, Object.entries(ZV.industries).map(([k, v]) => `<button type="button" class="opt" role="radio" data-value="${k}">${v.label}</button>`).join(''), (v) => { s.industry = v; pickedInd = true; if (!pickedLook) ZV.applyTheme(s, ZV.matchTheme(v, pickedGoal)); sync(); render({ handoff: true }); });
    const oGoal = $('#o-goal');
    radios(oGoal, Object.entries(ZV.goals).map(([k, l]) => `<button type="button" class="opt" role="radio" data-value="${k}">${l}</button>`).join(''), (v) => { pickedGoal = v; const id = ZV.matchTheme(s.industry, v); ZV.applyTheme(s, id); if (!pickedInd) s.industry = ZV.themes.find((t) => t.id === id).industry; sync(); render({ handoff: true }); });
    radios(oTheme, ZV.themes.map((t) => { const p = ZV.palettes[t.palette]; return `<button type="button" class="opt" role="radio" data-value="${t.id}"><span class="dot" style="--sw:${t.dark ? p.da : p.a}"></span>${t.name}</button>`; }).join(''), (v) => { ZV.applyTheme(s, v); pickedLook = true; if (!pickedInd) s.industry = ZV.themes.find((t) => t.id === v).industry; sync(); render({ handoff: true }); });
    radios(oLayout, Object.entries(ZV.layouts).map(([k, v]) => `<button type="button" class="opt opt-layout" role="radio" data-value="${k}" title="${v.note}"><svg viewBox="0 0 60 40" fill="currentColor" aria-hidden="true">${LAYOUT_SVG[k]}</svg><span>${v.name}</span></button>`).join(''), (v) => { s.layout = v; pickedLook = true; if (kindOf(v)) s.sections[kindOf(v)] = true; sync(); render({ handoff: true }); });
    radios(oPal, Object.entries(ZV.palettes).map(([k, p]) => `<button type="button" class="swatch two" role="radio" data-value="${k}" aria-label="${p.name}" title="${p.name}"></button>`).join(''), (v) => { s.palette = v; s.accent = null; sync(); render({ keepScroll: true }); });
    radios(oFont, Object.entries(ZV.fonts).map(([k, f]) => `<button type="button" class="opt opt-font" role="radio" data-value="${k}"><b style="font-family:${f.d.replace(/"/g, "'")};font-weight:${f.w}">Aa</b><span>${f.name}</span></button>`).join(''), (v) => { s.font = v; sync(); render({ keepScroll: true }); });
    const radius = ZV.pills($('#o-radius'), (v) => { s.radius = v; render({ keepScroll: true }); });

    const row = (x, on) => `<label class="tgl-row"><span class="t">${x.name}</span><button type="button" class="tgl" role="switch" aria-checked="${on}" data-id="${x.id}" aria-label="${x.name}"><span class="tgl-knob"></span></button></label>`;
    const oSec = $('#o-sections'), oExt = $('#o-extras');
    oSec.innerHTML = ZV.sections.map((x) => row(x, s.sections[x.id])).join('');
    oExt.innerHTML = ZV.extras.map((x) => row(x, s.extras[x.id])).join('');
    oSec.addEventListener('toggle:change', (e) => { s.sections[e.detail.id] = e.detail.on; if (s.view !== 'site') views.set('site', true), (s.view = 'site'), syncDevices(); sync(); render({ keepScroll: true, focus: e.detail.on ? e.detail.id : null }); });
    oExt.addEventListener('toggle:change', (e) => { s.extras[e.detail.id] = e.detail.on; if (s.view !== 'site') views.set('site', true), (s.view = 'site'), syncDevices(); render({ keepScroll: true }); });

    /* ---------- fields ---------- */
    const fName = $('#f-name'), fDomain = $('#f-domain'), fAccent = $('#f-accent'), tDark = $('#t-dark'), fBoxes = $('#f-boxes'), boxesOut = $('#boxes-out'), fTeam = $('#f-team'), addr = $('#addr');
    let typing;
    const soon = () => { clearTimeout(typing); typing = setTimeout(() => { render({ keepScroll: true }); addresses(); }, 70); };
    fName.addEventListener('input', () => { s.name = fName.value; soon(); });
    fDomain.addEventListener('input', () => { s.domain = fDomain.value; soon(); });
    fAccent.addEventListener('input', () => { s.accent = fAccent.value; sync(); render({ keepScroll: true }); });
    tDark.addEventListener('toggle:change', (e) => { s.dark = e.detail.on; sync(); render({ keepScroll: true }); });
    fBoxes.addEventListener('input', () => { s.mailboxes = +fBoxes.value; boxesOut.textContent = s.mailboxes; soon(); });
    fTeam.addEventListener('input', () => { s.team = fTeam.value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 12); soon(); });
    function addresses() {
      const r = ZV.resolve(s);
      const list = ['hello'].concat(s.team.map((n) => ZV.slug(n.split(/\s+/)[0])).filter(Boolean)).slice(0, 6);
      addr.innerHTML = list.map((a) => `<li class="addr"><span class="av">${a.charAt(0).toUpperCase()}</span><span><b>${ZV.esc(a)}</b>@${ZV.esc(r.domain)}</span></li>`).join('');
    }
    $('#show-inbox').addEventListener('click', () => { views.set('inbox'); });

    /* ---------- stage controls ---------- */
    const devicesEl = $('#devices');
    const views = ZV.pills($('#views'), (v) => { s.view = v; if (v === 'inbox' && inboxCtl) inboxCtl.reset(); syncDevices(); render({ handoff: true }); });
    const devices = ZV.pills(devicesEl, (v) => { s.device = v; render({ handoff: true }); });
    function syncDevices() { devicesEl.style.visibility = s.view === 'site' ? '' : 'hidden'; }
    const tabs = ZV.pills($('#tabs'), (v) => {
      $$('.panel-body').forEach((b) => (b.hidden = b.dataset.tab !== v));
      $$('.panel-body:not([hidden]) .pills').forEach((p) => p.dispatchEvent(new Event('zv:place')));
      radius.place();
    });

    function sync() {
      const r = ZV.resolve(s);
      if (document.activeElement !== fName) fName.value = s.name || '';
      if (document.activeElement !== fDomain) fDomain.value = s.domain || '';
      fName.placeholder = 'e.g. ' + r.ind.name; fDomain.placeholder = r.ind.domain;
      mark(oInd, s.industry); mark(oGoal, ZV.goalOf(s)); mark(oTheme, s.theme); mark(oLayout, s.layout); mark(oFont, s.font);
      mark(oPal, s.accent ? '' : s.palette);
      $$('.swatch', oPal).forEach((b) => { const p = ZV.palettes[b.dataset.value]; b.style.setProperty('--sw', s.dark ? p.da : p.a); b.style.setProperty('--sw2', s.dark ? p.dbg : p.bg); });
      $('#pal-name').textContent = s.accent ? 'Your own colour' : ZV.palettes[s.palette].name;
      fAccent.value = r.a;
      ZV.setToggle(tDark, s.dark, false);
      radius.set(s.radius, true);
      $$('.tgl', oSec).forEach((t) => ZV.setToggle(t, !!s.sections[t.dataset.id], false));
      $$('.tgl', oExt).forEach((t) => ZV.setToggle(t, !!s.extras[t.dataset.id], false));
      $('#sec-count').textContent = Object.values(s.sections).filter(Boolean).length + ' on';
      fBoxes.value = s.mailboxes; ZV.setRange(fBoxes); boxesOut.textContent = s.mailboxes;
      addresses();
    }

    /* ---------- actions ---------- */
    const rand = (a) => a[Math.floor(Math.random() * a.length)];
    $('#surprise').addEventListener('click', () => {
      let t; do { t = rand(ZV.themes); } while (t.id === s.theme);
      ZV.applyTheme(s, t.id);
      s.layout = rand(Object.keys(ZV.layouts)); s.palette = rand(Object.keys(ZV.palettes)); s.dark = Math.random() < 0.35;
      if (kindOf(s.layout)) s.sections[kindOf(s.layout)] = true;
      pickedLook = true;
      if (!s.name && !pickedInd) s.industry = rand(Object.keys(ZV.industries));
      if (s.view !== 'site') { s.view = 'site'; views.set('site', true); syncDevices(); }
      sync(); render({ handoff: true });
    });
    const send = $('#send'), sendCtl = ZV.progressButton(send);
    send.addEventListener('click', () => {
      sendCtl.run({ duration: 600, doneLabel: 'Design attached' }).then((ok) => { if (ok) window.location.href = 'quote.html#' + ZV.encode(s); });
    });
    window.addEventListener('pageshow', () => sendCtl.reset());
    const reset = $('#reset');
    reset.addEventListener('hold:confirm', () => {
      const keep = { device: s.device };
      s = Object.assign(ZV.defaultState(), keep, { team: [] });
      pickedInd = pickedLook = false;
      fName.value = ''; fDomain.value = ''; fTeam.value = '';
      views.set('site', true); syncDevices(); sync(); render({ handoff: true });
      ZV.toast('Back to the starting design');
      setTimeout(() => reset._hold.reset(), 1100);
    });
    ZV.menu($('#more'), $('#more-menu'), {
      onOpen() { const b = $('#more-menu [data-action="phone"]'); b.textContent = s.device === 'phone' ? 'See it on a desktop' : 'See it on a phone'; },
      onSelect(a) {
        if (a === 'copy') ZV.copy(new URL('studio.html#' + ZV.encode(s), location.href).href, 'Link to this design copied');
        if (a === 'dark') { s.dark = !s.dark; sync(); render({ keepScroll: true }); }
        if (a === 'phone') { s.device = s.device === 'phone' ? 'desktop' : 'phone'; s.view = 'site'; views.set('site', true); devices.set(s.device, true); syncDevices(); render({ handoff: true }); }
        if (a === 'all') { Object.keys(s.sections).forEach((k) => (s.sections[k] = true)); s.view = 'site'; views.set('site', true); syncDevices(); sync(); render({ keepScroll: true }); }
      },
    });

    devices.set(s.device, true);
    sync(); render({ handoff: true });
  });
})();
