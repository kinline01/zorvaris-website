/* Theme cards shared by the home scroller and the themes page */
(function () {
  const ZV = window.ZV;
  const DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';

  ZV.themeState = function (t, flip) {
    const s = ZV.defaultState();
    ZV.applyTheme(s, t.id);
    s.industry = t.industry;
    if (flip) s.dark = !s.dark;
    return s;
  };

  ZV.themeCard = function (t, opt) {
    opt = opt || {};
    const s = ZV.themeState(t, opt.flip);
    const href = 'studio.html#t=' + t.id + (opt.flip ? '&d=' + (s.dark ? 1 : 0) : '') + '&i=' + t.industry;
    const tags = t.tags.map((g) => `<span class="chip">${ZV.tagLabels[g] || g}</span>`).join('') + `<span class="chip">${s.dark ? 'Dark' : 'Light'}</span>`;
    return `<article class="tcard tilt" data-theme="${t.id}">
      <a class="tcard-shot" href="${href}" aria-label="Open ${t.name} in the Studio" draggable="false" data-skc><div class="pvf" data-w="${opt.phone ? 390 : 1200}"><div class="pvf-in">${ZV.renderSite(s, { mini: true })}</div></div></a>
      <div class="tcard-body">
        <div class="tcard-top"><h3 data-skc>${t.name}</h3>${ZV.heartHTML(t.id, t.name + ' theme', ZV.saved.has(t.id))}</div>
        <p data-skc>${t.blurb}</p>
        <div class="tcard-tags" data-skc>${tags}</div>
        <div class="tcard-foot"><a class="btn btn-ink btn-sm" href="${href}" draggable="false" data-skc>Try in Studio</a>${opt.menu ? `<button type="button" class="btn-icon" data-more="${t.id}" aria-label="More options for ${t.name}">${DOTS}</button>` : ''}</div>
      </div>
    </article>`;
  };

  ZV.fitCards = function (root) {
    ZV.$$('.pvf', root).forEach((p) => ZV.autoFit(p, +p.dataset.w));
  };
})();
