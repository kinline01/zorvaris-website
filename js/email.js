(function () {
  const ZV = window.ZV, $ = ZV.$;
  document.addEventListener('DOMContentLoaded', () => {
    const dom = $('#e-domain'), team = $('#e-team'), range = $('#e-boxes'), out = $('#e-out'), shared = $('#e-shared');
    const list = $('#e-list'), frame = $('#e-frame'), pvf = $('#e-pvf'), inner = $('#e-in'), note = $('#e-note'), stage = $('#e-stage'), go = $('#e-go');
    let format = 'first', view = 'list';
    const names = () => team.value.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean).slice(0, 300);
    const domain = () => { let d = dom.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[^a-z0-9.-]/g, ''); if (d && !d.includes('.')) d += '.ca'; return d || 'yourbusiness.ca'; };
    function local(name) {
      const parts = name.toLowerCase().split(/\s+/).map((p) => p.replace(/[^a-z0-9]/g, '')).filter(Boolean);
      if (!parts.length) return '';
      const first = parts[0], last = parts.length > 1 ? parts[parts.length - 1] : '';
      if (format === 'firstlast' && last) return first + '.' + last;
      if (format === 'flast' && last) return first.charAt(0) + last;
      return first;
    }
    function state() {
      const s = ZV.defaultState();
      s.domain = domain(); s.industry = 'trades';
      const label = domain().split('.')[0];
      s.name = label === 'northsideplumbing' ? 'Northside Plumbing' : label.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      s.team = names(); s.mailboxes = +range.value; s.palette = 'volt'; s.accent = '#101413';
      return s;
    }
    let inbox;
    function draw(handoff) {
      const d = domain(), people = names(), n = +range.value, useShared = shared.getAttribute('aria-checked') === 'true';
      out.textContent = n;
      const rows = people.map((p) => [local(p), p]).filter((r) => r[0]);
      if (useShared) rows.push(['info', 'Shared address'], ['sales', 'Shared address']);
      const visible = rows.slice(0, 8);
      const spare = n - people.length;
      list.innerHTML = visible.map(([a, who]) => `<li class="addr" data-sk><span class="av">${a.charAt(0).toUpperCase()}</span><span><b>${ZV.esc(a)}</b>@${ZV.esc(d)}</span><span class="role">${ZV.esc(who)}</span></li>`).join('') || '<li class="addr">Add a name to see an address.</li>';
      list.hidden = view !== 'list'; frame.hidden = view === 'list';
      if (view === 'inbox') { if (!inbox) inbox = ZV.mountInbox(inner, state, pvf); else inbox.draw(false); }
      if (view === 'sig') inner.innerHTML = ZV.renderSignature(state());
      if (view !== 'list') ZV.fit(pvf, 1100);
      note.textContent = view === 'list'
        ? (rows.length > 8 ? `Showing 8 of ${rows.length} addresses. ` : '') + (spare > 0 ? `${people.length} named, ${spare} spare ${spare === 1 ? 'mailbox' : 'mailboxes'} for people you add later.` : spare < 0 ? `You listed ${people.length} people, so we would set up at least ${people.length} mailboxes.` : 'One mailbox for each person listed.')
        : view === 'sig' ? 'A sample signature and card using your domain. Names and numbers are placeholders.' : 'Sample messages for illustration. Your mail runs in Outlook through Microsoft 365.';
      go.href = 'start.html#m=' + Math.max(n, people.length) + '&w=' + encodeURIComponent(d);
      if (handoff) ZV.handoff(stage, { hold: 320 });
    }
    [dom, team].forEach((el) => el.addEventListener('input', () => draw(false)));
    range.addEventListener('input', () => draw(false));
    shared.addEventListener('toggle:change', () => draw(view === 'list'));
    ZV.pills($('#e-format'), (v) => { format = v; draw(view === 'list'); });
    ZV.pills($('#e-view'), (v) => { view = v; if (v === 'inbox' && inbox) inbox.reset(); draw(true); });
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (view !== 'list') ZV.fit(pvf, 1100); }).observe(pvf);
    draw(true);
  });
})();
