/* Zorvaris preview engine: draws the simulated client site and the other views */
(function () {
  const ZV = (window.ZV = window.ZV || {});
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
  ZV.contrast = contrast;

  /* Everything the views need, worked out from the design state */
  ZV.resolve = function (s) {
    const ind = ZV.industries[s.industry] || ZV.industries.trades;
    const p = ZV.palettes[s.palette] || ZV.palettes.cobalt;
    const f = ZV.fonts[s.font] || ZV.fonts.modern;
    const dark = !!s.dark;
    const bg = dark ? p.dbg : p.bg, ink = dark ? p.dink : p.ink, sf = dark ? p.dsf : p.sf;
    const a = s.accent || (dark ? p.da : p.a);
    const onA = contrast(a, '#ffffff') >= contrast(a, '#111111') ? '#ffffff' : '#111111';
    const aText = contrast(a, bg) >= 4.5 && contrast(a, sf) >= 4.5 ? a : ink;
    const custom = (s.name || '').trim();
    const name = custom || ind.name;
    const short = custom || ind.short;
    let domain = (s.domain || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[^a-z0-9.-]/g, '');
    if (domain && !domain.includes('.')) domain += '.ca';
    if (!domain) domain = custom ? (ZV.slug(custom) || 'yourbusiness') + '.ca' : ind.domain;
    return { ind, p, f, dark, bg, ink, sf, a, onA, aText, name, short, domain, custom: !!custom };
  };

  function vars(r) {
    return `--pv-a:${r.a};--pv-on-a:${r.onA};--pv-a-text:${r.aText};--pv-bg:${r.bg};--pv-ink:${r.ink};--pv-sf:${r.sf};--pv-fd:${r.f.d};--pv-fb:${r.f.b};--pv-fw:${r.f.w};--pv-ls:${r.f.ls}`;
  }
  const img = (ind, n, alt, pos, eager) =>
    `<img src="assets/img/${ind}-${n}.webp" alt="${esc(alt)}" width="1152" height="864" ${eager ? '' : 'loading="lazy"'} draggable="false"${pos ? ` style="object-position:${pos}"` : ''}>`;

  const NAV = [['services', 'Services'], ['about', 'About'], ['store', 'Shop'], ['booking', 'Book'], ['pricing', 'Prices'], ['gallery', 'Gallery'], ['blog', 'News'], ['contact', 'Contact']];

  ZV.renderSite = function (s, opt) {
    opt = opt || {};
    const r = ZV.resolve(s), ind = r.ind, key = s.industry, on = s.sections, ex = s.extras || {};
    const nav = NAV.filter(([k]) => on[k]).slice(0, 5);
    const cls = ['pv', 'pv-l-' + s.layout, 'pv-r-' + s.radius, r.dark ? 'pv-dark' : '', opt.mini ? 'pv-mini' : ''].join(' ');
    let h = `<div class="${cls}" style="${vars(r)}">`;
    if (ex.announce && !opt.mini) h += `<div class="pv-announce">Now booking for next month. Call ${esc(ind.phone)}</div>`;
    h += `<div class="pv-nav pv-in" data-sk><div class="pv-logo"><i></i>${esc(r.short)}</div><div class="pv-links">${nav.map(([k, l]) => `<button type="button" data-go="${k}">${l}</button>`).join('')}</div>${on.store ? '<span class="pv-cart">Cart (<span data-cart>0</span>)</span>' : ''}<button type="button" class="pv-btn sm" data-go="${on.booking ? 'booking' : 'contact'}">${on.booking ? 'Book now' : esc(ind.phone)}</button><span class="pv-burger"></span></div>`;

    const text = `<div class="pv-hero-text"><div class="pv-eyebrow" data-sk>${esc(ind.eyebrow)}</div><div class="pv-h1" role="heading" aria-level="2" data-sk>${esc(ind.h1)}</div><p class="pv-sub" data-sk>${esc(ind.sub)}</p><div class="pv-cta" data-sk><button type="button" class="pv-btn" data-go="${on.booking ? 'booking' : 'contact'}">${esc(ind.cta)}</button><button type="button" class="pv-btn ghost" data-go="services">${esc(ind.cta2)}</button></div></div>`;
    const photo = `<div class="pv-ph" data-sk>${img(key, 1, 'Sample photo for a ' + ind.label.toLowerCase() + ' website', '', true)}</div>`;
    const inWrap = ['split', 'editorial', 'minimal', 'stack'].includes(s.layout);
    h += `<div class="pv-hero${inWrap ? ' pv-in' : ''}">${s.layout === 'cover' ? photo + text : text + photo}</div>`;

    const sec = {
      services: () => `<div class="pv-sec pv-in" data-sec="services"><div class="pv-sec-h" data-sk><h2>What we do</h2><p>${esc(ind.hours)}</p></div><div class="pv-svc" data-sk>${ind.services.map((x, i) => `<div><span class="n">0${i + 1}</span><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></div>`).join('')}</div></div>`,
      about: () => `<div class="pv-sec alt" data-sec="about"><div class="pv-in pv-about"><div class="pv-ph" data-sk>${img(key, 2, 'Sample detail photo')}</div><div data-sk><div class="pv-eyebrow">About</div><h2>${esc(r.short)}</h2><p>${esc(ind.about)}</p><div class="pv-stats"><div><b>12</b><span>years in business</span></div><div><b>4.9</b><span>average rating</span></div><div><b>850+</b><span>happy customers</span></div></div></div></div></div>`,
      gallery: () => `<div class="pv-sec pv-in" data-sec="gallery"><div class="pv-sec-h"><h2>Recent photos</h2></div><div class="pv-gal"><div class="pv-ph">${img(key, 1, 'Gallery photo')}</div><div class="pv-ph">${img(key, 2, 'Gallery photo')}</div><div class="pv-ph">${img(key, 1, 'Gallery photo', '85% 30%')}</div><div class="pv-ph">${img(key, 2, 'Gallery photo', '15% 80%')}</div></div></div>`,
      reviews: () => `<div class="pv-sec alt" data-sec="reviews"><div class="pv-in"><div class="pv-sec-h"><h2>What customers say</h2><p>Sample reviews. Yours go here.</p></div><div class="pv-rev">${ind.reviews.map((q) => `<figure><blockquote>${esc(q)}</blockquote><figcaption><span class="pv-stars">★★★★★</span> Sample review</figcaption></figure>`).join('')}</div></div></div>`,
      pricing: () => `<div class="pv-sec pv-in" data-sec="pricing"><div class="pv-sec-h"><h2>Prices</h2><p>Sample prices for illustration.</p></div><div class="pv-price">${ind.services.map((x) => `<div><span>${esc(x.t)}</span><b>${esc(x.p)}</b></div>`).join('')}</div></div>`,
      booking: () => `<div class="pv-sec alt" data-sec="booking"><div class="pv-in pv-book"><div><div class="pv-eyebrow">Online booking</div><h2>Pick a time that suits you</h2><p>Customers choose a day and time, and the request lands in your inbox at ${esc('hello@' + r.domain)}.</p></div><div class="pv-book-card"><div class="lbl">Day</div><div class="pv-days" data-pick>${['Mon 12', 'Tue 13', 'Wed 14', 'Thu 15', 'Fri 16'].map((d, i) => `<button type="button"${i === 1 ? ' class="on"' : ''}>${d.replace(' ', '<br>')}</button>`).join('')}</div><div class="lbl">Time</div><div class="pv-slots" data-pick>${['9:00', '10:30', '1:00', '2:30'].map((d, i) => `<button type="button"${i === 2 ? ' class="on"' : ''}>${d}</button>`).join('')}</div><button type="button" class="pv-btn" data-book>Request this time</button></div></div></div>`,
      store: () => `<div class="pv-sec pv-in" data-sec="store"><div class="pv-sec-h"><h2>Shop online</h2><p>Sample products and prices.</p></div><div class="pv-shop">${ind.products.map((x, i) => `<div><div class="pv-ph">${img(key, (i % 2) + 1, 'Sample product photo', ['30% 60%', '70% 40%', '75% 75%', '25% 25%'][i])}</div><h3>${esc(x)}</h3><div class="row"><span>$${[28, 18, 32, 45][i]}</span><button type="button" class="pv-btn sm" data-add>Add</button></div></div>`).join('')}</div></div>`,
      blog: () => `<div class="pv-sec alt" data-sec="blog"><div class="pv-in"><div class="pv-sec-h"><h2>News</h2></div><div class="pv-blog"><div><span>March 3</span><h3>What to expect on your first visit</h3><u>Read</u></div><div><span>February 18</span><h3>Three questions worth asking before you book</h3><u>Read</u></div><div><span>January 27</span><h3>Behind the scenes at ${esc(r.short)}</h3><u>Read</u></div></div></div></div>`,
      faq: () => `<div class="pv-sec pv-in" data-sec="faq"><div class="pv-sec-h"><h2>Common questions</h2></div><div class="pv-faq"><details open><summary>When are you open?</summary><p>${esc(ind.hours)}. Holiday hours are posted here a week ahead.</p></details><details><summary>How do I get in touch?</summary><p>Call ${esc(ind.phone)} or write to hello@${esc(r.domain)}. We reply within one business day.</p></details><details><summary>How do I pay?</summary><p>Debit, credit and e-transfer are all accepted.</p></details></div></div>`,
      contact: () => `<div class="pv-sec alt" data-sec="contact"><div class="pv-in pv-contact"><div><h2>Get in touch</h2><dl><dt>Phone</dt><dd>${esc(ind.phone)}</dd><dt>Email</dt><dd>hello@${esc(r.domain)}</dd><dt>Hours</dt><dd>${esc(ind.hours)}</dd><dt>Address</dt><dd>123 Sample Street</dd></dl>${ex.social ? '<div class="pv-social"><i>f</i><i>ig</i><i>in</i></div>' : ''}</div><div class="pv-form"><div>Your name</div><div>Email or phone</div><div class="ta">How can we help?</div><button type="button" class="pv-btn" data-send>Send message</button></div></div></div>`,
    };
    const order = ['services', 'about', 'gallery', 'reviews', 'pricing', 'booking', 'store', 'blog', 'faq', 'contact'];
    const list = opt.mini ? order.filter((k) => on[k]).slice(0, 1) : order.filter((k) => on[k]);
    h += list.map((k) => sec[k]()).join('');
    if (!opt.mini) {
      h += `<div class="pv-foot"><div class="pv-in"><div class="pv-logo"><i></i>${esc(r.short)}</div><span>${esc(r.domain)} · Sample content for preview</span></div></div>`;
      if (ex.chat) h += '<div class="pv-chat"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg></i></div>';
      if (ex.callbar) h += `<div class="pv-callbar">Tap to call ${esc(ind.phone)}</div>`;
    }
    return h + '</div>';
  };

  ZV.renderSearch = function (s) {
    const r = ZV.resolve(s), ind = r.ind;
    return `<div class="vw"><div class="vs"><div class="vs-bar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>${esc(r.name.toLowerCase())}</span></div><div class="vs-tabs"><b>All</b><span>Maps</span><span>Images</span><span>News</span></div>
    <div class="vs-res" data-sk><div class="vs-site"><span class="vs-fav" style="background:${r.a};color:${r.onA}">${esc(r.short.charAt(0).toUpperCase())}</span><div><b>${esc(r.name)}</b><span>https://www.${esc(r.domain)}</span></div></div><div class="vs-title">${esc(r.name)} | ${esc(ind.eyebrow)}</div><p class="vs-desc">${esc(ind.sub)}</p><div class="vs-links"><div><b>Services</b><span>${esc(ind.services[0].t)}, ${esc(ind.services[1].t.toLowerCase())} and more</span></div><div><b>Contact</b><span>${esc(ind.phone)} · ${esc(ind.hours)}</span></div></div></div>
    <div class="vs-ghost" data-sk><i></i><i></i><i></i><i></i></div><div class="vs-ghost"><i></i><i></i><i></i><i></i></div>
    <p class="vw-note">Sample search listing. It shows how your name, address and description can appear. Where a site ranks depends on the search engine.</p></div></div>`;
  };

  ZV.mailboxes = function (s, r) {
    const base = ['hello', 'info'];
    const extra = (s.team || []).map((n) => ZV.slug(n.split(/\s+/)[0] || '')).filter(Boolean);
    const filler = ['bookings', 'sales', 'accounts', 'support', 'careers', 'orders'];
    const all = [...new Set([...base, ...extra, ...filler])];
    return all.slice(0, Math.max(1, Math.min(s.mailboxes || 5, 8))).map((a) => a + '@' + r.domain);
  };

  ZV.renderInbox = function (s, folder, idx) {
    const r = ZV.resolve(s), ind = r.ind, me = 'hello@' + r.domain;
    folder = folder || 'Inbox';
    const msgs = {
      Inbox: [
        { f: 'Website contact form', t: '9:14', sub: 'New enquiry from your website', pre: 'Hi, I found you online and would like a quote for', body: ['Hi there,', `I found ${r.short} online and would like to know more about ${ind.services[0].t.toLowerCase()}. Could someone call me this week?`, 'Thanks, Dana'], un: true },
        { f: 'Online booking', t: '8:40', sub: 'Booking request: Tuesday 1:00', pre: 'A customer requested a time through your site', body: ['A customer requested Tuesday at 1:00 through your website.', 'Reply to this message to confirm, or suggest another time.'], un: true },
        { f: 'Priya (team)', t: 'Mon', sub: 'Updated price list attached', pre: 'Here is the new list for next month', body: ['Here is the new price list for next month.', 'Let me know if anything needs changing before it goes on the site.'] },
        { f: 'Calendar', t: 'Mon', sub: 'Reminder: supplier call at 2:30', pre: 'Starts in 30 minutes on Teams', body: ['Your supplier call starts at 2:30.', 'Join from your calendar or the Teams app.'] },
        { f: 'Sam Okafor', t: 'Fri', sub: 'Thank you', pre: 'Just wanted to say the whole thing went smoothly', body: ['Just wanted to say the whole thing went smoothly from start to finish.', 'I have already passed your name on to a neighbour.'] },
      ],
      Sent: [
        { f: 'To: Dana', t: '9:31', sub: 'Re: New enquiry from your website', pre: 'Thanks for getting in touch. I can call you', body: ['Hi Dana,', 'Thanks for getting in touch. I can call you tomorrow morning between 9 and 11 if that works.', `${r.short}`] },
        { f: 'To: Priya', t: 'Mon', sub: 'Re: Updated price list attached', pre: 'Looks good, go ahead', body: ['Looks good, go ahead and publish it.'] },
      ],
      Drafts: [{ f: 'Draft', t: 'Tue', sub: 'Spring newsletter', pre: 'A quick note on what is new this season', body: ['A quick note on what is new this season at ' + r.short + '.'] }],
    }[folder];
    idx = Math.min(idx || 0, msgs.length - 1);
    const m = msgs[idx];
    const boxes = ZV.mailboxes(s, r);
    const more = (s.mailboxes || 5) - boxes.length;
    return `<div class="vw"><div class="vm" style="--vm-a:${r.a}">
      <div class="vm-side"><div class="vm-acct"><span class="vm-av">${esc(r.short.charAt(0).toUpperCase())}</span><div><b>${esc(r.short)}</b><span>${esc(me)}</span></div></div>
      ${['Inbox', 'Sent', 'Drafts'].map((f) => `<button type="button" class="vm-folder${f === folder ? ' on' : ''}" data-folder="${f}">${f}${f === 'Inbox' ? '<em>2</em>' : ''}</button>`).join('')}
      <div class="vm-boxes"><b>${s.mailboxes || 5} of 300 mailboxes</b>${boxes.map((b) => `<div>${esc(b)}</div>`).join('')}${more > 0 ? `<div>and ${more} more</div>` : ''}</div></div>
      <div class="vm-list"><h4>${folder}</h4>${msgs.map((x, i) => `<button type="button" class="vm-msg${i === idx ? ' on' : ''}${x.un && i !== idx ? ' unread' : ''}" data-msg="${i}" data-sk><b>${esc(x.f)}<span>${x.t}</span></b><strong>${esc(x.sub)}</strong><p>${esc(x.pre)}</p></button>`).join('')}</div>
      <div class="vm-read" data-read>${readPane(m, me)}</div></div></div>`;
    function readPane(x, to) {
      return `<h3 data-sk>${esc(x.sub)}</h3><div class="vm-from" data-sk><span class="vm-av">${esc(x.f.replace(/^To: /, '').charAt(0))}</span><div><b>${esc(x.f)}</b><span>${folder === 'Inbox' ? 'To' : 'From'}: <mark>${esc(to)}</mark></span></div></div><div class="vm-body" data-sk>${x.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div><div class="vm-reply"><i>Reply</i><i>Forward</i></div><p class="vw-note" style="margin-top:22px">Sample inbox for illustration. Your mail runs in Outlook through Microsoft 365.</p>`;
    }
  };

  /* Mount an inbox that responds to folder and message clicks */
  ZV.mountInbox = function (inner, getState, host) {
    let folder = 'Inbox', idx = 0;
    const draw = (handoff) => {
      inner.innerHTML = ZV.renderInbox(getState(), folder, idx);
      if (handoff && ZV.handoff) ZV.handoff(host || inner.parentElement, { hold: 320 });
    };
    inner.addEventListener('click', (e) => {
      const f = e.target.closest('[data-folder]');
      if (f) { folder = f.dataset.folder; idx = 0; draw(true); return; }
      const m = e.target.closest('[data-msg]');
      if (m) { idx = +m.dataset.msg; draw(false); }
    });
    draw(false);
    return { draw, reset() { folder = 'Inbox'; idx = 0; } };
  };

  ZV.renderSignature = function (s) {
    const r = ZV.resolve(s), ind = r.ind;
    const person = (s.team && s.team[0]) || 'Alex Morgan';
    const first = ZV.slug(person.split(/\s+/)[0]) || 'alex';
    return `<div class="vw"><div class="vg" style="--vg-a:${r.a}"><div><h4>Email signature</h4><div class="vg-mail" data-sk><p>Hi Dana,</p><p>Thanks for your message. Tuesday at 1:00 works on our end, see you then.</p><div class="vg-sig"><span class="vg-logo" style="background:${r.a};color:${r.onA};border-radius:${s.radius === 'round' ? '50%' : s.radius === 'soft' ? '10px' : '0'}">${esc(r.short.charAt(0).toUpperCase())}</span><div><b>${esc(person)}</b><span>${esc(r.name)}</span><span class="e">${esc(first)}@${esc(r.domain)}</span><span>${esc(ind.phone)} · www.${esc(r.domain)}</span></div></div></div></div>
    <div><h4>Business card</h4><div class="vg-card" data-sk style="background:${r.dark ? r.bg : r.a};color:${r.dark ? r.ink : r.onA};font-family:${r.f.d}"><div class="nm">${esc(r.name)}</div><div class="ln" style="font-family:'Satoshi',sans-serif">${esc(person)}<br>${esc(first)}@${esc(r.domain)}<br>${esc(ind.phone)}</div></div><div class="vg-card" data-sk><div class="nm" style="font-family:${r.f.d}">www.${esc(r.domain)}</div><div class="ln">One name on your website, your email and your card.</div></div></div></div></div>`;
  };

  /* Wire up the small interactions inside a rendered site */
  ZV.bindSite = function (root) {
    root.addEventListener('click', (e) => {
      const go = e.target.closest('[data-go]');
      if (go) {
        const scroller = go.closest('.pvf-in');
        const target = root.querySelector(`[data-sec="${go.dataset.go}"]`) || root.querySelector('[data-sec="contact"]');
        if (scroller && target) {
          const scale = scroller.getBoundingClientRect().width / scroller.offsetWidth || 1;
          const y = (target.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / scale + scroller.scrollTop - 60;
          scroller.scrollTo({ top: Math.max(0, y), behavior: ZV.reduced && ZV.reduced() ? 'auto' : 'smooth' });
        }
        return;
      }
      const pick = e.target.closest('[data-pick] button');
      if (pick) { pick.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === pick)); return; }
      const add = e.target.closest('[data-add]');
      if (add) { const c = root.querySelector('[data-cart]'); if (c) c.textContent = String(+c.textContent + 1); add.textContent = 'Added'; return; }
      const done = e.target.closest('[data-book], [data-send]');
      if (done) { done.textContent = done.hasAttribute('data-book') ? 'Request sent' : 'Message sent'; }
    });
  };

  /* Fit a fixed-width design into whatever box it sits in */
  ZV.fit = function (pvf, designW) {
    const inner = pvf.querySelector('.pvf-in');
    if (!inner) return 1;
    const w = pvf.clientWidth, h = pvf.clientHeight;
    if (!w) return 1;
    const dw = Math.max((typeof designW === 'function' ? designW() : designW) || +pvf.dataset.w || 1200, 1);
    const scale = Math.min(1, w / dw);
    const iw = scale < 1 ? dw : w;
    inner.style.width = iw + 'px';
    inner.style.height = Math.ceil(h / scale) + 'px';
    inner.style.transform = scale < 1 ? `scale(${scale})` : 'none';
    return scale;
  };
  ZV.autoFit = function (pvf, designW) {
    ZV.fit(pvf, designW);
    if ('ResizeObserver' in window) new ResizeObserver(() => ZV.fit(pvf, designW)).observe(pvf);
  };
  ZV.esc = esc;
})();
