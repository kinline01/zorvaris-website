/* Quote request: three short steps, then an email to Zorvaris */
(function () {
  const ZV = window.ZV, $ = ZV.$, $$ = ZV.$$;
  const TO = 'support@zorvaris.ca';
  const KEY = '73c801c2-da22-4be2-b863-3aa6af315b00'; // public form key; delivers to support@zorvaris.ca
  document.addEventListener('DOMContentLoaded', () => {
    const NEEDS = [['site', 'New website', 'Starting fresh'], ['redo', 'Redo my website', 'I have one already'], ['store', 'Online store', 'Products, cart, card payments'], ['booking', 'Scheduling', 'Bookings and reservations'], ['email', 'Business email', 'you@yourbusiness.ca'], ['move', 'Move my old email', 'Bring messages with me'], ['domain', 'A domain name', 'New, or connect mine'], ['unsure', 'Not sure yet', 'Help me figure it out']];
    const TEAM = [['1', 'Just me'], ['2 to 5', '2 to 5'], ['6 to 20', '6 to 20'], ['More than 20', 'More than 20'], ['None', 'No email needed']];
    const WHEN = [['As soon as possible', 'As soon as possible'], ['Within a month', 'Within a month'], ['No rush', 'No rush']];
    const hash = location.hash, hasDesign = /(?:^|[#&])t=/.test(hash), d = ZV.decode(hash), q = new URLSearchParams(hash.replace(/^#/, ''));
    const v = { needs: new Set(), type: '', team: '', when: '' };
    if (hasDesign) {
      v.needs.add('site'); v.type = ZV.industries[d.industry].label;
      const g = ZV.goalOf(d); if (g === 'sell') v.needs.add('store'); if (g === 'book') v.needs.add('booking');
      const t = ZV.themes.find((x) => x.id === d.theme);
      $('#q-design').hidden = false;
      $('#q-design').innerHTML = `Your <b>${ZV.esc(t.name)}</b> design from the Studio is attached. <a class="link" href="studio.html#${ZV.esc(ZV.encode(d))}">Change it</a>`;
    }
    if (q.get('m')) { const n = d.mailboxes; if (!hasDesign) { v.needs.add('email'); v.team = n === 1 ? '1' : n <= 5 ? '2 to 5' : n <= 20 ? '6 to 20' : 'More than 20'; } }
    if (d.name) $('#q-biz').value = d.name;

    const box = $('#q-needs');
    box.innerHTML = NEEDS.map(([k, t, s]) => `<button type="button" class="opt" role="checkbox" aria-checked="${v.needs.has(k)}" data-value="${k}"><span><b>${t}</b><small>${s}</small></span></button>`).join('');
    box.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(on)); v.needs[on ? 'add' : 'delete'](b.dataset.value); $('#q-needs-err').hidden = true; });
    function chips(id, items, key) {
      const el = $(id);
      const draw = () => $$('.opt', el).forEach((o, i) => { const on = o.dataset.value === v[key]; o.setAttribute('aria-checked', String(on)); o.tabIndex = on || (!v[key] && !i) ? 0 : -1; });
      el.innerHTML = items.map(([k, l]) => `<button type="button" class="opt" role="radio" data-value="${k}">${l}</button>`).join('');
      el.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (b) { v[key] = b.dataset.value; draw(); } });
      el.addEventListener('keydown', (e) => { const l = $$('.opt', el), i = l.indexOf(document.activeElement), n = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0; if (n && i >= 0) { e.preventDefault(); const t = l[(i + n + l.length) % l.length]; v[key] = t.dataset.value; draw(); t.focus(); } });
      draw();
    }
    chips('#q-type', Object.values(ZV.industries).map((x) => [x.label, x.label]).concat([['Other', 'Something else']]), 'type');
    chips('#q-team', TEAM, 'team'); chips('#q-when', WHEN, 'when');

    const val = (id) => $(id).value.trim();
    function fields() {
      const o = { Name: val('#q-name'), Business: val('#q-biz'), Email: val('#q-email') };
      if (val('#q-phone')) o.Phone = val('#q-phone');
      o.Needs = NEEDS.filter((n) => v.needs.has(n[0])).map((n) => n[1]).join(', ');
      if (v.type) o['Type of business'] = v.type;
      if (v.team) o['People needing email'] = v.team;
      if (v.when) o.Timing = v.when;
      if (val('#q-note')) o.Notes = val('#q-note');
      if (!hasDesign && q.get('w')) o['Domain they tried'] = d.domain;
      if (hasDesign) o['Studio design'] = new URL('studio.html#' + ZV.encode(d), location.href).href;
      return o;
    }
    const asText = () => Object.entries(fields()).map(([k, x]) => k + ': ' + x).join('\n');

    let step = 0, busy = false;
    const steps = $$('.q-step'), next = $('#q-next'), back = $('#q-back');
    function go(n, focus) {
      step = n;
      steps.forEach((s, i) => (s.hidden = i !== n));
      $$('.quote-bar i').forEach((b, i) => b.classList.toggle('on', i <= n));
      back.hidden = n === 0; next.textContent = n === 2 ? 'Send my request' : 'Next'; $('#q-privacy').hidden = n !== 2;
      if (focus) { $('h2', steps[n]).focus({ preventScroll: true }); $('.quote-card').scrollIntoView({ block: 'start', behavior: ZV.reduced() ? 'auto' : 'smooth' }); }
    }
    const check = (id, test) => { const el = $(id), ok = test(el.value.trim()); el.setAttribute('aria-invalid', String(!ok)); $(id + '-err').hidden = ok; return ok ? null : el; };
    const isMail = (x) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x);
    function valid() {
      if (step === 0) { const ok = v.needs.size > 0; $('#q-needs-err').hidden = ok; return ok; }
      const bad = step === 1 ? [check('#q-biz', (x) => x.length > 1)] : [check('#q-name', (x) => x.length > 1), check('#q-email', isMail)];
      const first = bad.find(Boolean); if (first) first.focus();
      return !first;
    }
    ['#q-biz', '#q-name', '#q-email'].forEach((id) => $(id).addEventListener('input', () => { $(id + '-err').hidden = true; $(id).removeAttribute('aria-invalid'); }));
    back.addEventListener('click', () => go(step - 1, true));

    function done(sent, failed) {
      $('#q-form').hidden = true; $('.quote-bar').hidden = true;
      $('#q-done').hidden = false;
      $('#q-done-h').textContent = sent ? 'Got it, thank you.' : failed ? 'That did not go through.' : 'One last tap.';
      $('#q-done-p').textContent = sent ? `Your request is in. We will write back to ${val('#q-email')} with a price or a question or two.` : failed ? 'Nothing was lost. Send the same request from your own email instead.' : 'Your request is written out below. Send it from your email app and we will write back with a price.';
      $('#q-manual').hidden = sent;
      if (!sent) {
        $('#q-text').textContent = asText();
        $('#q-mail').href = 'mailto:' + TO + '?subject=' + encodeURIComponent('Quote request: ' + val('#q-biz')) + '&body=' + encodeURIComponent(asText());
      }
      $('#q-done').focus({ preventScroll: true }); $('.quote-card').scrollIntoView({ block: 'start' });
    }
    $('#q-copy').addEventListener('click', () => ZV.copy(asText(), 'Request copied'));
    $('#q-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy || !valid()) return;
      if (step < 2) return go(step + 1, true);
      if (!KEY) { done(false); $('#q-mail').click(); return; }
      busy = true; next.disabled = true; next.textContent = 'Sending';
      const f = fields(), body = Object.assign({ access_key: KEY, subject: 'Quote request: ' + f.Business, from_name: 'Zorvaris website', replyto: f.Email, botcheck: $('#q-hp').checked }, f);
      let ok = false;
      try {
        const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: c.signal });
        clearTimeout(t); ok = r.ok && (await r.json()).success === true;
      } catch (_) {}
      busy = false; next.disabled = false;
      done(ok, !ok);
    });
    go(0);
  });
})();
