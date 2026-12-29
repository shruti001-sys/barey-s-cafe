// Kitchen page: live order board and waiter calls.
(function () {
  const COLUMNS = [['new', 'New'], ['cooking', 'Cooking'], ['ready', 'Ready']];
  const NEXT_LABEL = { new: 'Start cooking', cooking: 'Mark ready', ready: 'Served' };
  const LATE_AFTER = 15 * 60000;

  const elapsed = ms => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  };

  const callsStrip = calls => (calls.length ? `<div class="card row wrap calls">${calls.map(c =>
    `<span class="pill warn">🛎️ Table ${pad(c.table)} needs a waiter</span><button class="btn small ghost" data-act="callDone" data-v="${esc(c.id)}">Done</button>`).join('')}</div>` : '');

  const ticket = (order, status) => `
    <article class="ticket ${Date.now() - order.t > LATE_AFTER && status !== 'ready' ? 'late' : ''}">
      <div class="h"><span>#${esc(order.id)}</span><span>T${pad(order.table)}</span></div>
      <ul>${order.items.map(i => `<li>${i.qty}× ${esc(i.name)}</li>`).join('')}</ul>
      <div class="tm" data-since="${order.t}">${elapsed(Date.now() - order.t)}</div>
      ${status !== 'ready' ? `<button class="cancel" data-act="cancel" data-v="${esc(order.id)}">Cancel order</button>` : ''}
      <button class="btn" data-act="advance" data-v="${esc(order.id)}">${NEXT_LABEL[status]}</button>
    </article>`;

  function column(orders, [status, label]) {
    const list = orders.filter(o => o.status === status).sort((a, b) => a.t - b.t);
    const empty = `<div class="empty">${status === 'new' ? 'Waiting for next order' : 'Nothing here'}</div>`;
    return `<section class="col" aria-label="${label}">
      <div class="hd ${status}"><span>${label}</span><span>${list.length}</span></div>
      ${list.length ? list.map(o => ticket(o, status)).join('') : empty}
    </section>`;
  }

  function draw() {
    const S = TT.S;
    if (!S || S.role !== 'staff') { paint(TT.err && !S ? `<div class="empty">${esc(TT.err)}</div>` : pinView()); return; }
    $('#brandName').textContent = S.settings.name;
    paint(`${callsStrip(S.calls.filter(c => !c.done))}
      <div class="row between wrap head"><h1>${esc(S.settings.name)} · Kitchen display</h1><span class="pill">● Live</span></div>
      <div class="board">${COLUMNS.map(c => column(S.orders, c)).join('')}</div>`);
  }

  TT.onState = () => softDraw(draw);
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-act]');
    if (!button) return;
    const { act: type, v: id } = button.dataset;
    act(type, { id }).then(() => { if (type === 'cancel') toast('Order cancelled, stock returned'); }, () => {});
  });
  setInterval(() => document.querySelectorAll('[data-since]').forEach(el => {
    el.textContent = elapsed(Date.now() - el.dataset.since);
  }), 1000);

  startStaffPage(draw);
})();
