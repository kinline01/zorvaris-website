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

  const money = (n) => (n ? '$' + n : 'Free');
  const productPic = (ind, key, i) => ind.pics
    ? `<img src="assets/img/${key}-p${i + 1}.webp" alt="${esc(ind.products[i].t)}" width="560" height="560" loading="lazy" draggable="false">`
    : `<span class="pv-tile t${i}"><b>${esc(ind.products[i].t)}</b></span>`;

  /* Sample week used by every calendar: 11 to 16 January 2027 */
  const DAYS = [['Mon', 11], ['Tue', 12], ['Wed', 13], ['Thu', 14], ['Fri', 15], ['Sat', 16]];
  const TIMES = ['9:00', '10:30', '12:00', '1:30', '3:00', '4:30'];
  const taken = (d, t) => (d * 5 + t * 3) % 7 < 2;
  const firstFree = (d) => TIMES.findIndex((_, t) => !taken(d, t));
  const blankBooking = () => ({ svc: 0, day: 1, time: firstFree(1), done: false });
  function bookCard(ind, b) {
    b = b || blankBooking();
    const x = ind.book[b.svc];
    if (b.done) return `<div class="pv-book-card is-done" data-book-card><div class="pv-tick">✓</div><h3>You're booked.</h3><p>${esc(x.t)}, ${DAYS[b.day][0]} January ${DAYS[b.day][1]} at ${TIMES[b.time]}.</p><p>A confirmation goes to the customer, and the appointment lands in your calendar.</p><button type="button" class="pv-btn ghost" data-b="again">Pick another time</button></div>`;
    return `<div class="pv-book-card" data-book-card><div class="lbl">What do you need?</div><div class="pv-svcs">${ind.book.map((y, i) => `<button type="button" data-b="svc" data-i="${i}"${i === b.svc ? ' class="on"' : ''}><b>${esc(y.t)}</b><span>${y.m}</span><em>${y.p}</em></button>`).join('')}</div>
      <div class="lbl">January 2027</div><div class="pv-days">${DAYS.map((d, i) => `<button type="button" data-b="day" data-i="${i}"${i === b.day ? ' class="on"' : ''}><span>${d[0]}</span>${d[1]}</button>`).join('')}</div>
      <div class="pv-slots">${TIMES.map((t, i) => `<button type="button" data-b="time" data-i="${i}"${taken(b.day, i) ? ' disabled' : i === b.time ? ' class="on"' : ''}>${t}</button>`).join('')}</div>
      <button type="button" class="pv-btn" data-b="ok">Book ${DAYS[b.day][0]} ${DAYS[b.day][1]} at ${TIMES[b.time]}</button></div>`;
  }
  const COACH = ['Maya', 'Jonah', 'Priya', 'Sam'];
  function classTable(ind, day, held) {
    day = day == null ? 1 : day; held = held || {};
    const rows = ['6:30', '9:00', '12:15', '5:30'].map((t, i) => ({ t, c: ind.book[(i + day) % ind.book.length], w: COACH[(i + day) % 4], left: [2, 5, 0, 1][(i + day) % 4], id: day + '-' + i }));
    return `<div class="pv-tt" data-tt="${day}" data-sk><div class="pv-tt-days">${DAYS.map((d, i) => `<button type="button" data-tday="${i}"${i === day ? ' class="on"' : ''}>${d[0]} <b>${d[1]}</b></button>`).join('')}</div>${rows.map((x) => { const h = held[x.id]; const n = x.left - (h ? 1 : 0); return `<div class="pv-tt-row"><b class="t">${x.t}</b><span class="c">${esc(x.c.t)}<small>${x.c.m} with ${x.w}</small></span><span class="n">${x.left ? (n ? n + ' left' : 'Last one is yours') : 'Full'}</span><button type="button" class="pv-btn sm${h ? ' ghost' : ''}" data-hold-spot="${x.id}"${x.left ? '' : ' disabled'}>${h ? 'Reserved' : x.left ? 'Reserve' : 'Full'}</button></div>`; }).join('')}</div>`;
  }
  function tableBar(ind, key) {
    const step = (l, k, opts, i) => `<div class="pv-tb-f"><span>${l}</span><button type="button" data-cycle="${esc(JSON.stringify(opts))}" data-i="${i}" data-k="${k}">${esc(opts[i])}</button></div>`;
    return `<div class="pv-tb" data-sk>${key === 'restaurant' ? step('Guests', 'who', ['2 people', '3 people', '4 people', '6 people'], 0) : step('For', 'who', ind.book.map((x) => x.t), 0)}${step('Day', 'day', DAYS.map((d) => d[0] + ', Jan ' + d[1]), 4)}${step('Time', 'time', key === 'restaurant' ? ['5:30', '6:15', '7:00', '8:30'] : TIMES, key === 'restaurant' ? 2 : 1)}<button type="button" class="pv-btn" data-tb-ok>${key === 'restaurant' ? 'Reserve a table' : 'Reserve this time'}</button></div>`;
  }
  function cartPanel(ind, key, st) {
    const ids = Object.keys(st.cart), total = ids.reduce((n, i) => n + ind.products[i].p * st.cart[i], 0);
    const head = (t) => `<div class="pv-p-h"><h3>${t}</h3><button type="button" data-close aria-label="Close">×</button></div>`;
    if (st.view === 'paid') return head('Order placed') + `<div class="pv-p-b"><div class="pv-tick">✓</div><p>The customer gets a receipt, you get the order, and the payment goes to your account.</p><p class="mut">This is a preview, so nothing was charged.</p></div><div class="pv-p-f"><button type="button" class="pv-btn" data-close>Keep browsing</button></div>`;
    if (st.view === 'pay') return head('Checkout') + `<div class="pv-p-b"><div class="pv-form"><div>dana@example.com</div><div>123 Sample Street</div><div>4242 4242 4242 4242</div></div><div class="pv-sum"><span>Subtotal</span><b>$${total}</b><span>Shipping</span><b>$8</b><span class="tt">Total</span><b class="tt">$${total + 8}</b></div></div><div class="pv-p-f"><button type="button" class="pv-btn" data-pay>Pay $${total + 8}</button><button type="button" class="pv-btn ghost" data-open-cart>Back to cart</button></div>`;
    if (!ids.length) return head('Your cart') + '<div class="pv-p-b"><p>Nothing in here yet.</p></div><div class="pv-p-f"><button type="button" class="pv-btn" data-close>Keep browsing</button></div>';
    return head('Your cart') + `<div class="pv-p-b">${ids.map((i) => `<div class="pv-line"><span class="th">${productPic(ind, key, +i)}</span><div><b>${esc(ind.products[i].t)}</b><div class="q"><button type="button" data-q="-1" data-i="${i}" aria-label="One less">−</button><span>${st.cart[i]}</span><button type="button" data-q="1" data-i="${i}" aria-label="One more">+</button></div></div><em>${money(ind.products[i].p * st.cart[i])}</em></div>`).join('')}</div><div class="pv-p-f"><div class="pv-sum"><span>Subtotal</span><b>$${total}</b></div><button type="button" class="pv-btn" data-checkout>Check out</button></div>`;
  }

  const NAV = [['services', 'Services'], ['about', 'About'], ['store', 'Shop'], ['booking', 'Book'], ['pricing', 'Prices'], ['gallery', 'Gallery'], ['blog', 'News'], ['contact', 'Contact']];

  ZV.renderSite = function (s, opt) {
    opt = opt || {};
    const r = ZV.resolve(s), ind = r.ind, key = s.industry, on = s.sections, ex = s.extras || {};
    const nav = NAV.filter(([k]) => on[k]).slice(0, 5);
    const cls = ['pv', 'pv-l-' + s.layout, 'pv-r-' + s.radius, r.dark ? 'pv-dark' : '', opt.mini ? 'pv-mini' : ''].join(' ');
    let h = `<div class="${cls}" data-ind="${key}" style="${vars(r)}">`;
    if (ex.announce && !opt.mini) h += `<div class="pv-announce">Now booking for next month. Call ${esc(ind.phone)}</div>`;
    const kind = (ZV.layouts[s.layout] || {}).kind, shop = on.store || kind === 'store', bookable = on.booking || kind === 'booking';
    const bookBtn = kind === 'booking' ? 'data-go="booking"' : 'data-bk="0"';
    const mainAct = kind === 'store' ? ['data-go="store"', /shop/i.test(ind.cta) ? ind.cta : 'Shop now'] : bookable ? [bookBtn, /book/i.test(ind.cta) ? ind.cta : 'Book online'] : ['data-go="contact"', ind.cta];
    h += '<div class="pv-ov" hidden><div class="pv-scrim" data-close></div><div class="pv-panel" role="dialog" aria-label="Preview panel" tabindex="-1"></div></div>';
    h += `<div class="pv-nav pv-in" data-sk><div class="pv-logo"><i></i>${esc(r.short)}</div><div class="pv-links">${nav.map(([k, l]) => `<button type="button" data-go="${k}">${l}</button>`).join('')}</div>${kind === 'store' ? '' : `<button type="button" class="pv-btn sm" ${bookable ? bookBtn : 'data-go="contact"'}>${bookable ? 'Book now' : esc(ind.phone)}</button>`}${shop ? '<button type="button" class="pv-cart" data-open-cart><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2"/></svg><span>Cart</span><b data-cart>0</b></button>' : ''}<span class="pv-burger"></span></div>`;

    const btns = (extra) => `<div class="pv-cta" data-sk><button type="button" class="pv-btn" ${mainAct[0]}>${esc(mainAct[1])}</button>${extra === false ? '' : `<button type="button" class="pv-btn ghost" data-go="services">${esc(ind.cta2)}</button>`}</div>`;
    const eyebrow = `<div class="pv-eyebrow" data-sk>${esc(ind.eyebrow)}</div>`;
    const h1 = `<div class="pv-h1" role="heading" aria-level="2" data-sk>${esc(ind.h1)}</div>`;
    const big = `<div class="pv-h1" role="heading" aria-level="2" data-sk>${ind.big.map((x) => `<span>${esc(x)}</span>`).join(' ')}</div>`;
    const sub = `<p class="pv-sub" data-sk>${esc(ind.sub)}</p>`;
    const ph = (n, c) => `<div class="pv-ph ${c || ''}" data-sk>${img(key, n, 'Sample photo for a ' + ind.label.toLowerCase() + ' website', '', true)}</div>`;
    const text = `<div class="pv-hero-text">${eyebrow}${h1}${sub}${btns()}</div>`;
    const pic = (i) => productPic(ind, key, i);
    const tag = (i) => `<button type="button" class="pv-tag" data-add="${i}"><span class="th">${pic(i)}</span><span class="tx"><b>${esc(ind.products[i].t)}</b><span>${money(ind.products[i].p)}</span></span><i aria-hidden="true">+</i></button>`;
    const heroes = {
      store: () => `${ph(1)}<div class="pv-hero-text">${eyebrow}${h1}${btns(false)}</div><div class="pv-tags">${tag(0)}${tag(2)}</div>`,
      lookbook: () => `${big}<div class="pv-lb"><div class="a">${ph(1)}<div class="cap">${sub}${btns(false)}</div></div><div class="b">${ph(2)}${tag(1)}</div></div>`,
      product: () => `<div class="pv-pd-photo">${ind.pics && key !== 'coffee' ? `<div class="pv-ph" data-sk>${pic(0)}</div>` : ph(1)}</div><div class="pv-pd">${eyebrow}<div class="pv-h1" role="heading" aria-level="2" data-sk>${esc(ind.products[0].t)}</div>${sub}<div class="pv-opts" data-sk>${ind.sizes ? `<div class="pv-seg" data-pick>${ind.sizes.map((x, i) => `<button type="button"${i ? '' : ' class="on"'}>${esc(x)}</button>`).join('')}</div>` : ''}<div class="pv-seg wide" data-pick><button type="button" class="on">One time</button><button type="button">Every 2 weeks</button></div></div><button type="button" class="pv-btn xl" data-add="0" data-sk><span>Add to cart</span><span>${money(ind.products[0].p)}</span></button></div>`,
      booker: () => `<div class="pv-bk-l"><div class="pv-hero-text">${h1}${sub}</div>${ph(1)}</div>${bookCard(ind)}`,
      classes: () => `<div class="pv-cl-top"><div class="pv-hero-text">${big}${sub}</div>${ph(1)}</div>${classTable(ind)}`,
      table: () => `${ph(key === 'restaurant' ? 3 : 1)}<div class="pv-hero-text">${h1}</div>${tableBar(ind, key)}`,
    };
    const inWrap = ['split', 'editorial', 'minimal', 'stack', 'lookbook', 'booker', 'classes'].includes(s.layout);
    h += `<div class="pv-hero${inWrap ? ' pv-in' : ''}"${kind === 'booking' ? ' data-sec="booking"' : ''}>${heroes[s.layout] ? heroes[s.layout]() : s.layout === 'cover' ? ph(1) + text : text + ph(1)}</div>`;
    if (kind === 'store') h += '<div class="pv-strip pv-in"><span>Ships across Canada and the USA</span><span>Free returns for 30 days</span><span>Visa, Mastercard, Apple Pay, Google Pay</span></div>';

    const sec = {
      services: () => `<div class="pv-sec pv-in" data-sec="services"><div class="pv-sec-h" data-sk><h2>${esc(ind.svc || 'What we do')}</h2><p>${esc(ind.hours)}</p></div><div class="pv-svc" data-sk>${ind.services.map((x, i) => `<div><span class="n">0${i + 1}</span><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></div>`).join('')}</div></div>`,
      about: () => `<div class="pv-sec alt" data-sec="about"><div class="pv-in pv-about"><div class="pv-ph" data-sk>${img(key, 2, 'Sample detail photo')}</div><div data-sk><div class="pv-eyebrow">About</div><h2>${esc(r.short)}</h2><p>${esc(ind.about)}</p><div class="pv-stats"><div><b>12</b><span>years in business</span></div><div><b>4.9</b><span>average rating</span></div><div><b>850+</b><span>happy customers</span></div></div></div></div></div>`,
      gallery: () => `<div class="pv-sec pv-in" data-sec="gallery"><div class="pv-sec-h"><h2>Recent photos</h2></div><div class="pv-gal"><div class="pv-ph">${img(key, 1, 'Gallery photo')}</div><div class="pv-ph">${img(key, 2, 'Gallery photo')}</div><div class="pv-ph">${img(key, 1, 'Gallery photo', '85% 30%')}</div><div class="pv-ph">${img(key, 2, 'Gallery photo', '15% 80%')}</div></div></div>`,
      reviews: () => `<div class="pv-sec alt" data-sec="reviews"><div class="pv-in"><div class="pv-sec-h"><h2>What customers say</h2><p>Sample reviews. Yours go here.</p></div><div class="pv-rev">${ind.reviews.map((q) => `<figure><blockquote>${esc(q)}</blockquote><figcaption><span class="pv-stars">★★★★★</span> Sample review</figcaption></figure>`).join('')}</div></div></div>`,
      pricing: () => `<div class="pv-sec pv-in" data-sec="pricing"><div class="pv-sec-h"><h2>Prices</h2><p>Sample prices for illustration.</p></div><div class="pv-price">${ind.services.map((x) => `<div><span>${esc(x.t)}</span><b>${esc(x.p)}</b></div>`).join('')}</div></div>`,
      booking: () => `<div class="pv-sec alt" data-sec="booking"><div class="pv-in pv-book"><div><h2>Book a time online</h2><p>Open day and night. Pick what you need, choose a time and get a confirmation by email.</p><div class="pv-ph" style="aspect-ratio:16/10;margin-top:28px">${img(key, 2, 'Sample photo')}</div></div>${bookCard(ind)}</div></div>`,
      store: () => `<div class="pv-sec pv-in" data-sec="store"><div class="pv-sec-h"><h2>${kind === 'store' ? 'New this week' : 'Shop online'}</h2><p>${ind.pics ? 'Add a few things and open the cart.' : 'Order online, pay by card.'}</p></div><div class="pv-shop">${ind.products.map((x, i) => `<div class="pv-prod"><div class="pv-ph">${pic(i)}<button type="button" class="pv-btn sm" data-add="${i}">Add to cart</button></div><h3>${esc(x.t)}</h3><span>${money(x.p)}</span></div>`).join('')}</div></div>`,
      blog: () => `<div class="pv-sec alt" data-sec="blog"><div class="pv-in"><div class="pv-sec-h"><h2>News</h2></div><div class="pv-blog"><div><span>March 3</span><h3>What to expect on your first visit</h3><u>Read</u></div><div><span>February 18</span><h3>Three questions worth asking before you book</h3><u>Read</u></div><div><span>January 27</span><h3>Behind the scenes at ${esc(r.short)}</h3><u>Read</u></div></div></div></div>`,
      faq: () => `<div class="pv-sec pv-in" data-sec="faq"><div class="pv-sec-h"><h2>Common questions</h2></div><div class="pv-faq"><details open><summary>When are you open?</summary><p>${esc(ind.hours)}. Holiday hours are posted here a week ahead.</p></details><details><summary>How do I get in touch?</summary><p>Call ${esc(ind.phone)} or write to hello@${esc(r.domain)}. We reply within one business day.</p></details><details><summary>How do I pay?</summary><p>Debit, credit and e-transfer are all accepted.</p></details></div></div>`,
      contact: () => `<div class="pv-sec alt" data-sec="contact"><div class="pv-in pv-contact"><div><h2>Get in touch</h2><dl><dt>Phone</dt><dd>${esc(ind.phone)}</dd><dt>Email</dt><dd>hello@${esc(r.domain)}</dd><dt>Hours</dt><dd>${esc(ind.hours)}</dd><dt>Address</dt><dd>123 Sample Street</dd></dl>${ex.social ? '<div class="pv-social"><i>f</i><i>ig</i><i>in</i></div>' : ''}</div><div class="pv-form"><div>Your name</div><div>Email or phone</div><div class="ta">How can we help?</div><button type="button" class="pv-btn" data-send>Send message</button></div></div></div>`,
    };
    const order = ['services', 'about', 'gallery', 'reviews', 'pricing', 'booking', 'store', 'blog', 'faq', 'contact'];
    if (kind === 'store') order.unshift(...order.splice(order.indexOf('store'), 1));
    const show = order.filter((k) => (k === 'store' && kind === 'store') || (on[k] && !(k === 'booking' && kind === 'booking')));
    const list = opt.mini ? show.slice(0, 1) : show;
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
    const st = (pv) => (pv._st = pv._st || { cart: {}, view: 'cart', held: {} });
    function panel(pv, html, side) {
      const ov = pv.querySelector('.pv-ov'), box = ov.querySelector('.pv-panel'), was = !ov.hidden;
      box.className = 'pv-panel' + (side ? ' side' : ' centre') + (was ? ' still' : '');
      box.innerHTML = html; ov.hidden = false;
      ov.style.setProperty('--ovh', (pv.parentElement.clientHeight || 600) + 'px');
      ov.style.setProperty('--ovt', '0px');
      if (!was) box.focus({ preventScroll: true });
    }
    const close = (pv) => { const ov = pv.querySelector('.pv-ov'); if (ov) ov.hidden = true; };
    const ok = (t, p) => `<div class="pv-p-h"><h3>${t}</h3><button type="button" data-close aria-label="Close">×</button></div><div class="pv-p-b"><div class="pv-tick">✓</div><p>${p}</p></div><div class="pv-p-f"><button type="button" class="pv-btn" data-close>Done</button></div>`;
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const pv = e.target.closest('.pv'); if (pv) close(pv); } });
    root.addEventListener('click', (e) => {
      const pv = e.target.closest('.pv'); if (!pv) return;
      const key = pv.dataset.ind, ind = ZV.industries[key], s = st(pv), hit = (q) => e.target.closest(q);
      const cart = () => { const c = pv.querySelector('[data-cart]'); if (c) c.textContent = Object.values(s.cart).reduce((a, b) => a + b, 0); panel(pv, cartPanel(ind, key, s), true); };
      let b;
      if (hit('[data-close]')) return close(pv);
      if ((b = hit('[data-add]'))) { const i = b.dataset.add; s.cart[i] = (s.cart[i] || 0) + 1; s.view = 'cart'; return cart(); }
      if ((b = hit('[data-q]'))) { const i = b.dataset.i; s.cart[i] += +b.dataset.q; if (s.cart[i] < 1) delete s.cart[i]; return cart(); }
      if (hit('[data-open-cart]')) { s.view = 'cart'; return cart(); }
      if (hit('[data-checkout]')) { s.view = 'pay'; return cart(); }
      if (hit('[data-pay]')) { s.view = 'paid'; cart(); s.cart = {}; pv.querySelectorAll('[data-cart]').forEach((c) => (c.textContent = '0')); return; }
      if ((b = hit('[data-bk]'))) return panel(pv, `<div class="pv-p-h"><h3>Book a time</h3><button type="button" data-close aria-label="Close">×</button></div><div class="pv-p-b">${bookCard(ind)}</div>`);
      if ((b = hit('[data-b]'))) {
        const card = b.closest('[data-book-card]'), bk = card._b || blankBooking(), i = +b.dataset.i, a = b.dataset.b;
        if (a === 'svc') bk.svc = i;
        if (a === 'day') { bk.day = i; if (taken(i, bk.time)) bk.time = firstFree(i); }
        if (a === 'time') bk.time = i;
        if (a === 'ok') bk.done = true;
        if (a === 'again') bk.done = false;
        const tmp = document.createElement('div'); tmp.innerHTML = bookCard(ind, bk);
        const next = tmp.firstElementChild; next._b = bk; card.replaceWith(next);
        const f = next.querySelector(b.dataset.i != null ? `[data-b="${a}"][data-i="${i}"]` : '[data-b]'); if (f) f.focus({ preventScroll: true });
        return;
      }
      if ((b = hit('[data-tday]')) || (b = hit('[data-hold-spot]'))) {
        const tt = b.closest('[data-tt]'); let day = +tt.dataset.tt;
        if (b.dataset.tday != null) day = +b.dataset.tday; else s.held[b.dataset.holdSpot] = !s.held[b.dataset.holdSpot];
        const tmp = document.createElement('div'); tmp.innerHTML = classTable(ind, day, s.held); tt.replaceWith(tmp.firstElementChild); return;
      }
      if ((b = hit('[data-cycle]'))) { const o = JSON.parse(b.dataset.cycle), i = (+b.dataset.i + 1) % o.length; b.dataset.i = i; b.textContent = o[i]; return; }
      if (hit('[data-tb-ok]')) { const v = (k) => esc(pv.querySelector(`[data-k="${k}"]`).textContent); return panel(pv, ok(key === 'restaurant' ? 'Table reserved' : 'Reserved', `${v('who')}, ${v('day')} at ${v('time')}. A confirmation goes to the customer and the reservation goes to you.`)); }
      if ((b = hit('[data-pick] button'))) { b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); return; }
      if ((b = hit('[data-go]'))) {
        const scroller = b.closest('.pvf-in');
        const target = pv.querySelector(`[data-sec="${b.dataset.go}"]`) || pv.querySelector('[data-sec="contact"]');
        if (scroller && target) {
          const scale = scroller.getBoundingClientRect().width / scroller.offsetWidth || 1;
          const y = (target.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / scale + scroller.scrollTop - 60;
          scroller.scrollTo({ top: Math.max(0, y), behavior: ZV.reduced && ZV.reduced() ? 'auto' : 'smooth' });
        }
        return;
      }
      if ((b = hit('[data-send]'))) b.textContent = 'Message sent';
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
