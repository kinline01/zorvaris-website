(function () {
  const ZV = window.ZV, $ = ZV.$, $$ = ZV.$$;
  document.addEventListener('DOMContentLoaded', () => {
    /* group pills: jump on tap, follow on scroll */
    const groups = $$('.feat-group');
    let lock = 0;
    const pills = ZV.pills($('#feat-pills'), (id) => {
      lock = Date.now() + 900;
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: ZV.reduced() ? 'auto' : 'smooth', block: 'start' });
    });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (Date.now() < lock) return;
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit && pills.value !== hit.target.id) pills.set(hit.target.id, true);
      }, { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.2, 0.6] });
      groups.forEach((g) => io.observe(g));
    }

    /* which site do you need */
    const pick = { multi: false, book: false, store: false, blog: false };
    const out = $('#pick-result');
    function result() {
      let title = 'A one-page site', line = 'Everything on a single scrolling page. Quick to build, easy to keep current.';
      const pages = ['Intro and what you do', 'About', 'Contact and hours'];
      if (pick.multi || pick.blog) { title = 'A multi-page site'; line = 'Separate pages give each service room and help people find what they searched for.'; pages.splice(1, 0, 'A page for each service'); }
      if (pick.book) { pages.push('Online booking'); if (!pick.store) { title = pick.multi || pick.blog ? 'A multi-page site with booking' : 'A one-page site with booking'; line = 'Customers pick a time on the site and the request lands in your inbox.'; } }
      if (pick.blog) pages.push('News and articles');
      if (pick.store) { title = 'An online store'; line = 'Product pages, a cart and checkout, with the rest of your site around them.'; pages.push('Shop, cart and checkout'); }
      out.innerHTML = `<p class="small" style="font-weight:700">We would suggest</p><h3 data-sk>${title}</h3><p data-sk>${line}</p><ul role="list" data-sk>${pages.map((p) => `<li>${p}</li>`).join('')}</ul><p class="small" data-sk>Microsoft 365 email on your own domain comes with all of them.</p>`;
    }
    $('#pick-toggles').addEventListener('toggle:change', (e) => { pick[e.detail.id] = e.detail.on; result(); ZV.handoff(out, { hold: 260 }); });
    result();

    /* only one answer open at a time */
    const qs = $$('.faq details');
    qs.forEach((d) => d.addEventListener('toggle', () => { if (d.open) qs.forEach((o) => o !== d && (o.open = false)); }));
  });
})();
