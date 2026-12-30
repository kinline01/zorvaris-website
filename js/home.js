(function () {
  const ZV = window.ZV, $ = ZV.$, $$ = ZV.$$;
  document.addEventListener('DOMContentLoaded', () => {
    ZV.readSaved();

    /* ---- hero mini simulator ---- */
    const state = ZV.defaultState();
    let picked = false;
    const pvf = $('#mini-pvf'), inner = $('#mini-in'), url = $('#mini-url'), open = $('#mini-open');
    const picks = ['parade', 'atelier', 'kettle', 'stillwater', 'tempo', 'supper', 'ember', 'keystone'];
    function draw(handoff) {
      inner.innerHTML = ZV.renderSite(state);
      inner.scrollTop = 0;
      const r = ZV.resolve(state);
      url.textContent = 'www.' + r.domain;
      open.href = 'studio.html#' + ZV.encode(state);
      if (handoff) ZV.handoff(pvf, { hold: 380 });
    }
    ZV.bindSite(inner);
    // phones get the tablet layout so the preview stays readable
    const miniW = () => (window.innerWidth < 700 ? 760 : 1200);
    ZV.autoFit(pvf, miniW);

    const indBox = $('#mini-ind');
    indBox.innerHTML = Object.entries(ZV.industries).map(([k, v]) => `<button class="pill" data-value="${k}" aria-checked="${k === state.industry}">${v.label}</button>`).join('');
    const indPills = ZV.pills(indBox, (v) => { state.industry = v; picked = true; ZV.applyTheme(state, ZV.matchTheme(v)); markTheme(); draw(true); });

    const sw = $('#mini-themes');
    sw.innerHTML = picks.map((id) => {
      const t = ZV.themes.find((x) => x.id === id), p = ZV.palettes[t.palette];
      return `<button type="button" class="swatch two" role="radio" aria-checked="${id === state.theme}" aria-label="${t.name} theme" title="${t.name}" data-theme="${id}" style="--sw:${t.dark ? p.da : p.a};--sw2:${t.dark ? p.dbg : p.bg}"></button>`;
    }).join('');
    sw.addEventListener('click', (e) => {
      const b = e.target.closest('.swatch'); if (!b) return;
      ZV.applyTheme(state, b.dataset.theme); markTheme();
      if (!picked) { state.industry = ZV.themes.find((x) => x.id === state.theme).industry; indPills.set(state.industry, true); }
      draw(true);
    });
    const markTheme = () => $$('.swatch', sw).forEach((x) => x.setAttribute('aria-checked', x.dataset.theme === state.theme ? 'true' : 'false'));
    let nameT;
    $('#mini-name').addEventListener('input', (e) => { state.name = e.target.value; clearTimeout(nameT); nameT = setTimeout(() => draw(false), 60); });
    draw(false);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ZV.fit(pvf, miniW));

    /* ---- theme scroller: velocity tilt + liquid hearts ---- */
    const sc = $('#scroller');
    sc.innerHTML = ZV.themes.map((t) => ZV.themeCard(t)).join('');
    ZV.fitCards(sc);
    ZV.tiltScroller(sc);
    const all = $('#all-themes');
    document.addEventListener('heart:change', (e) => {
      e.detail.on ? ZV.saved.add(e.detail.id) : ZV.saved.delete(e.detail.id);
      all.href = 'themes.html' + (ZV.saved.size ? '#saved=' + [...ZV.saved].join('.') : '');
      all.textContent = ZV.saved.size ? `See all themes, with your ${ZV.saved.size} saved` : 'See all themes side by side';
    });

    /* ---- email band ---- */
    const nm = $('#ed-name'), range = $('#ed-range'), out = $('#ed-out'), list = $('#ed-list'), more = $('#ed-more'), shared = $('#ed-shared');
    function addresses() {
      const d = (ZV.slug(nm.value) || 'yourbusiness') + '.ca';
      const n = +range.value, useShared = shared.getAttribute('aria-checked') === 'true';
      const people = [['jordan', 'Owner'], ['priya', 'Office'], ['sam', 'Sales'], ['alex', 'Service'], ['morgan', 'Accounts'], ['casey', 'Team']];
      const rows = [['hello', 'Main address']];
      if (useShared) rows.push(['info', 'Shared'], ['sales', 'Shared']);
      const shown = Math.min(n, 6);
      const want = people.slice(0, Math.max(0, shown - 1));
      const final = [rows[0], ...want, ...rows.slice(1)];
      list.innerHTML = final.map(([a, role]) => `<li class="addr"><span class="av">${a.charAt(0).toUpperCase()}</span><span><b>${a}</b>@${ZV.esc(d)}</span><span class="role">${role}</span></li>`).join('');
      out.textContent = n;
      const rest = n - shown;
      more.textContent = rest > 0 ? `Plus ${rest} more ${rest === 1 ? 'mailbox' : 'mailboxes'} for the rest of the team.` : n === 1 ? 'One mailbox to start. Add more whenever you hire.' : '';
    }
    nm.addEventListener('input', addresses); range.addEventListener('input', addresses);
    shared.addEventListener('toggle:change', addresses);
    addresses();
  });
})();
