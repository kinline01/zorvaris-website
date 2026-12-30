(function () {
  const ZV = window.ZV, $ = ZV.$, $$ = ZV.$$;
  document.addEventListener('DOMContentLoaded', () => {
    ZV.readSaved();
    const grid = $('#grid'), empty = $('#empty'), count = $('#count'), filters = $('#filters');
    let filter = 'all', query = '', flip = false;
    const phone = new Set();
    const cats = [['all', 'All'], ['store', 'Online stores'], ['booking', 'Booking'], ['trades', 'Trades'], ['food', 'Food'], ['beauty', 'Beauty'], ['retail', 'Retail'], ['professional', 'Professional'], ['wellness', 'Wellness'], ['saved', 'Saved']];
    const n = (k) => (k === 'all' ? ZV.themes.length : k === 'saved' ? ZV.saved.size : ZV.themes.filter((t) => t.tags.includes(k)).length);
    filters.innerHTML = cats.map(([k, l]) => `<button class="pill" data-value="${k}" aria-checked="${k === 'all'}">${l} <span class="count" data-n="${k}">${n(k)}</span></button>`).join('');
    const pills = ZV.pills(filters, (v) => { filter = v; draw(true); });

    const menus = new Map();
    function menuFor(btn) {
      const id = btn.dataset.more;
      let m = menus.get(id);
      if (m) m.panel.remove();
      const panel = document.createElement('div');
      panel.innerHTML = `<a role="menuitem" href="studio.html#t=${id}">Open in the Studio</a><button type="button" role="menuitem" data-action="phone">${phone.has(id) ? 'See it on a desktop' : 'See it on a phone'}</button><button type="button" role="menuitem" data-action="copy">Copy a link to this theme</button>`;
      const api = ZV.menu(btn, panel, {
        onSelect(action) {
          if (action === 'phone') { phone.has(id) ? phone.delete(id) : phone.add(id); redrawCard(id); }
          if (action === 'copy') ZV.copy(new URL('studio.html#t=' + id, location.href).href, 'Link copied');
        },
      });
      menus.set(id, { panel, api });
    }
    function cardHTML(t) { return ZV.themeCard(t, { menu: true, flip, phone: phone.has(t.id) }); }
    function redrawCard(id) {
      const old = $(`.tcard[data-theme="${id}"]`, grid); if (!old) return;
      const tmp = document.createElement('div'); tmp.innerHTML = cardHTML(ZV.themes.find((t) => t.id === id));
      const card = tmp.firstElementChild; old.replaceWith(card);
      ZV.fitCards(card); menuFor($('[data-more]', card));
      ZV.handoff(card, { selector: '[data-skc]', hold: 300 });
    }
    function draw(handoff) {
      const q = query.toLowerCase();
      const list = ZV.themes.filter((t) => {
        if (filter === 'saved' && !ZV.saved.has(t.id)) return false;
        if (filter !== 'all' && filter !== 'saved' && !t.tags.includes(filter)) return false;
        if (q) { const hay = (t.name + ' ' + t.blurb + ' ' + t.tags.join(' ') + ' ' + (t.on || []).join(' ') + ' ' + ZV.industries[t.industry].label + ' ' + ZV.layouts[t.layout].name + ' ' + ZV.palettes[t.palette].name + ' ' + (t.dark !== flip ? 'dark' : 'light')).toLowerCase(); if (!q.split(/\s+/).every((w) => hay.includes(w))) return false; }
        return true;
      });
      grid.innerHTML = list.map(cardHTML).join('');
      grid.hidden = !list.length; empty.hidden = !!list.length;
      if (!list.length) {
        const saved = filter === 'saved' && !q;
        $('#empty-h').textContent = saved ? 'Nothing saved yet.' : 'No themes match that.';
        $('#empty-p').textContent = saved ? 'Tap the heart on any theme and it will show up here.' : 'Try a different word, or clear the filter to see them all.';
      }
      count.textContent = list.length + (list.length === 1 ? ' theme shown' : ' themes shown');
      ZV.fitCards(grid);
      $$('[data-more]', grid).forEach(menuFor);
      if (handoff) ZV.handoff(grid, { selector: '[data-skc]', hold: 380, stagger: 14, max: 60 });
    }
    $('#empty-reset').addEventListener('click', () => { query = ''; search.close(true); pills.set('all'); });

    document.addEventListener('heart:change', (e) => {
      e.detail.on ? ZV.saved.add(e.detail.id) : ZV.saved.delete(e.detail.id);
      $('[data-n="saved"]').textContent = ZV.saved.size;
      pills.place();
      if (filter === 'saved' && !e.detail.on) setTimeout(() => draw(false), 700);
    });
    $('#flip').addEventListener('toggle:change', (e) => { flip = e.detail.on; draw(true); });
    const search = ZV.searchExpand($('#theme-search'), { onInput: (v) => { query = v; draw(false); } });

    ZV.tiltCards(grid, '.tcard');
    if (/(?:^|[#&])saved=/.test(location.hash) && ZV.saved.size) { filter = 'saved'; pills.set('saved', true); }
    draw(true);
  });
})();
