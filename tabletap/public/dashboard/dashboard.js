// Dashboard page: tabs, drawing and events. The tabs themselves live in sections/.
(function () {
  const current = () => Dashboard.sections.find(s => '#' + s.id === location.hash) || Dashboard.sections[0];

  function draw() {
    const S = TT.S;
    const signedIn = S && S.role === 'staff';
    const section = current();
    $('#tabs').innerHTML = !signedIn ? '' : Dashboard.sections.map(s =>
      `<a href="#${s.id}" ${s === section ? 'aria-current="page"' : ''}>${s.label}</a>`).join('')
      + '<a href="/kitchen" target="_blank">Kitchen ↗</a>';
    if (!signedIn) { paint(TT.err && !S ? `<div class="empty">${esc(TT.err)}</div>` : pinView()); return; }
    $('#brandName').textContent = S.settings.name;
    paint(section.render(S));
    section.mounted?.();
  }

  Dashboard.redraw = draw;
  TT.onState = () => {
    if (TT.S?.role === 'staff') Dashboard.sections.forEach(s => s.onData?.(TT.S));
    softDraw(draw);
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (el && !el.disabled) Dashboard.clicks[el.dataset.act]?.(el);
  });
  document.addEventListener('change', e => Dashboard.changes[e.target.dataset.change]?.(e.target));
  document.addEventListener('submit', e => {
    const handler = Dashboard.submits[e.target.id];
    if (!handler) return;
    e.preventDefault();
    handler();
  });
  window.addEventListener('hashchange', () => { document.activeElement?.blur(); draw(); });

  navigator.serviceWorker?.register('/sw.js').catch(() => {});
  startStaffPage(draw);
})();
