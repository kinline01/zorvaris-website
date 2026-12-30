(function () {
  const ZV = window.ZV, $ = ZV.$, $$ = ZV.$$;
  document.addEventListener('DOMContentLoaded', () => {
    const hash = location.hash || '';
    const hasDesign = /(?:^|[#&])t=/.test(hash);
    const d = ZV.decode(hash);
    const q = new URLSearchParams(hash.replace(/^#/, ''));
    const data = { industry: hasDesign || q.get('i') ? d.industry : '', type: '', sections: new Set(), boxes: d.mailboxes || 5 };

    /* ---------- design summary ---------- */
    if (hasDesign) {
      $('#s-has').hidden = false; $('#s-none').hidden = true;
      $('#s-in').innerHTML = ZV.renderSite(d, { mini: true });
      ZV.autoFit($('#s-pvf'), 1200);
      const t = ZV.themes.find((x) => x.id === d.theme);
      const rows = [['Theme', t ? t.name : 'Custom'], ['Layout', ZV.layouts[d.layout].name], ['Colours', (d.accent ? 'Own colour ' + d.accent : ZV.palettes[d.palette].name) + (d.dark ? ', dark' : ', light')], ['Type', ZV.fonts[d.font].name], ['Corners', { sharp: 'Square', soft: 'Soft', round: 'Round' }[d.radius]]];
      $('#s-dl').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${ZV.esc(v)}</dd>`).join('');
      $('#s-edit').href = 'studio.html#' + ZV.encode(d);
      ZV.sections.forEach((x) => d.sections[x.id] && data.sections.add(x.id));
    }
    if (d.name) $('#b-biz').value = d.name;
    if (d.domain) $('#b-domain').value = d.domain;

    /* ---------- option groups ---------- */
    function radios(box, items, get, set) {
      box.innerHTML = items.map(([k, l]) => `<button type="button" class="opt" role="radio" data-value="${k}" aria-checked="${get() === k}">${l}</button>`).join('');
      box.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; set(b.dataset.value); $$('.opt', box).forEach((o) => o.setAttribute('aria-checked', o === b ? 'true' : 'false')); });
    }
    radios($('#b-industry'), Object.entries(ZV.industries).map(([k, v]) => [k, v.label]).concat([['other', 'Something else']]), () => data.industry, (v) => (data.industry = v));
    const TYPES = [['one', 'One page'], ['multi', 'Several pages'], ['store', 'Online store'], ['unsure', 'Not sure yet']];
    radios($('#b-type'), TYPES, () => data.type, (v) => (data.type = v));
    const secBox = $('#b-sections');
    secBox.innerHTML = ZV.sections.map((x) => `<button type="button" class="opt" role="checkbox" data-value="${x.id}" aria-checked="${data.sections.has(x.id)}">${x.name}</button>`).join('');
    secBox.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on ? 'true' : 'false'); on ? data.sections.add(b.dataset.value) : data.sections.delete(b.dataset.value); });

    const range = $('#b-boxes'), out = $('#b-out');
    range.value = data.boxes; ZV.setRange(range); out.textContent = data.boxes;
    range.addEventListener('input', () => { data.boxes = +range.value; out.textContent = data.boxes; });
    const tg = (id) => $(id).getAttribute('aria-checked') === 'true';
    $('#b-has-domain').addEventListener('toggle:change', (e) => { $('#b-domain-label').textContent = e.detail.on ? 'Your domain' : 'Domain you would like'; });

    /* ---------- the brief ---------- */
    const val = (id) => $(id).value.trim();
    function brief() {
      const L = [];
      L.push('WEBSITE BRIEF FOR ZORVARIS', '');
      L.push('Name: ' + val('#b-person'), 'Business: ' + val('#b-biz'), 'Email: ' + val('#b-email'));
      if (val('#b-phone')) L.push('Phone: ' + val('#b-phone'));
      if (data.industry) L.push('Kind of business: ' + (data.industry === 'other' ? 'Something else' : ZV.industries[data.industry].label));
      L.push('', 'THE SITE');
      L.push('Size: ' + ((TYPES.find((t) => t[0] === data.type) || [])[1] || 'Not chosen'));
      L.push('Sections: ' + (ZV.sections.filter((x) => data.sections.has(x.id)).map((x) => x.name).join(', ') || 'Not chosen'));
      if (val('#b-notes')) L.push('Notes: ' + val('#b-notes'));
      L.push('', 'EMAIL AND DOMAIN');
      L.push((tg('#b-has-domain') ? 'Domain I own: ' : 'Domain I would like: ') + (val('#b-domain') || 'Not sure yet'));
      L.push('Mailboxes: ' + data.boxes);
      L.push('Already on Microsoft 365: ' + (tg('#b-has-365') ? 'Yes' : 'No'));
      L.push('Move existing email: ' + (tg('#b-move') ? 'Yes' : 'No'));
      if (hasDesign) {
        const t = ZV.themes.find((x) => x.id === d.theme);
        L.push('', 'DESIGN FROM THE STUDIO');
        L.push(`Theme: ${t ? t.name : 'Custom'} | Layout: ${ZV.layouts[d.layout].name} | Colours: ${d.accent ? d.accent : ZV.palettes[d.palette].name}${d.dark ? ' (dark)' : ''} | Type: ${ZV.fonts[d.font].name} | Corners: ${d.radius}`);
        L.push('Design code: ' + ZV.encode(d));
      }
      return L.join('\n');
    }

    /* ---------- steps ---------- */
    const steps = $$('.brief-step'), back = $('#b-back'), next = $('#b-next'), send = $('#b-send');
    const nextCtl = ZV.progressButton(next);
    let step = 0;
    function valid(show) {
      let ok = true, first = null;
      [['#b-person', (v) => v.length > 1], ['#b-biz', (v) => v.length > 1], ['#b-email', (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)]].forEach(([id, test]) => {
        const el = $(id), good = test(el.value.trim()), err = el.parentElement.querySelector('.error');
        if (show) { err.hidden = good; el.setAttribute('aria-invalid', good ? 'false' : 'true'); }
        if (!good) { ok = false; first = first || el; }
      });
      if (show && first) first.focus();
      return ok;
    }
    function go(n, focus) {
      step = n;
      steps.forEach((el, i) => (el.hidden = i !== n));
      back.hidden = n === 0; next.hidden = n === 3; send.hidden = n !== 3;
      stepPills.set(String(n), true);
      if (n === 3) { $('#b-text').textContent = brief(); $('#b-sent').hidden = true; send._hold.reset(); }
      if (focus) { const h = $('h2', steps[n]); h.tabIndex = -1; h.focus({ preventScroll: true }); $('.brief-card').scrollIntoView({ behavior: ZV.reduced() ? 'auto' : 'smooth', block: 'start' }); }
    }
    const stepPills = ZV.pills($('#b-steps'), (v) => {
      const n = +v;
      if (n > 0 && !valid(true)) { stepPills.set('0', true); go(0); return; }
      go(n, true);
    });
    next.addEventListener('click', () => {
      if (step === 0 && !valid(true)) return;
      nextCtl.run({ duration: 520, doneLabel: 'Saved', stay: 380 }).then(() => { go(step + 1, true); nextCtl.reset(); });
    });
    back.addEventListener('click', () => go(step - 1, true));
    $$('#b-form input').forEach((el) => el.addEventListener('input', () => { const err = el.parentElement.querySelector('.error'); if (err && !err.hidden) valid(true); }));
    $('#b-form').addEventListener('submit', (e) => e.preventDefault());

    send.addEventListener('hold:confirm', () => {
      const text = brief();
      const href = 'mailto:support@zorvaris.ca?subject=' + encodeURIComponent('Website brief: ' + val('#b-biz')) + '&body=' + encodeURIComponent(text);
      const a = $('#b-mailto'); a.href = href;
      $('#b-sent').hidden = false;
      try { a.click(); } catch (_) {}
      $('#b-sent').scrollIntoView({ behavior: ZV.reduced() ? 'auto' : 'smooth', block: 'nearest' });
    });
    $('#b-copy').addEventListener('click', () => ZV.copy(brief(), 'Brief copied'));
    go(0);
  });
})();
