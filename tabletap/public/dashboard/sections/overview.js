// Overview: money made per day, week and month, and what needs attention now.
(function () {
  const PERIODS = {
    day: { label: 'Daily', count: 14 },
    week: { label: 'Weekly', count: 8 },
    month: { label: 'Monthly', count: 12 },
  };
  let period = 'day';

  const short = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  // Start of the day, week (Monday) or month that is `back` periods before now.
  function periodStart(kind, back = 0) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    if (kind === 'day') d.setDate(d.getDate() - back);
    if (kind === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - back * 7);
    if (kind === 'month') { d.setDate(1); d.setMonth(d.getMonth() - back); }
    return d;
  }

  function history(bills, kind) {
    return Array.from({ length: PERIODS[kind].count }, (_, back) => {
      const from = periodStart(kind, back);
      const to = back ? periodStart(kind, back - 1) : new Date(8.64e15);
      const inside = bills.filter(b => b.paidAt >= from && b.paidAt < to);
      const label = kind === 'day' ? short(from)
        : kind === 'week' ? 'Week of ' + short(from)
          : from.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      return { label, bills: inside.length, total: inside.reduce((sum, b) => sum + b.total, 0) };
    });
  }

  const totalCard = (title, data) => `<div class="card total">
    <span class="eyebrow">${title}</span>
    <b class="num">${money(data.total)}</b>
    <span class="mute">${data.bills} paid bill${data.bills === 1 ? '' : 's'}</span></div>`;

  function salesCard(bills) {
    const rows = history(bills, period);
    const max = Math.max(1, ...rows.map(r => r.total));
    return `<section class="card">
      <div class="row between wrap"><h2>Sales history</h2><div class="row">${Object.entries(PERIODS).map(([k, p]) =>
    `<button class="chip ${k === period ? 'on' : ''}" data-act="period" data-v="${k}">${p.label}</button>`).join('')}</div></div>
      <table class="sales"><thead><tr><th>Period</th><th></th><th>Bills</th><th>Amount</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${r.label}</td><td class="barcell"><span style="width:${(r.total / max) * 100}%"></span></td><td class="num">${r.bills}</td><td class="num">${money(r.total)}</td></tr>`).join('')}
      </tbody></table></section>`;
  }

  function attention(S) {
    const calls = S.calls.filter(c => !c.done);
    const low = S.inventory.filter(isLow);
    const pays = S.pays.filter(p => p.status === 'pending');
    return `<section class="card">
      <h2>Payments waiting</h2>
      ${pays.length ? pays.map(p => `<div class="line"><div class="grow"><b>Table ${pad(p.table)}</b> <span class="mute">· ${esc(p.method)}</span></div><b class="num">${money(p.amount)}</b><button class="btn small" data-act="markpaid" data-v="${esc(p.id)}">Mark paid</button></div>`).join('') : emptyNote('No one is waiting to pay.')}
      <h2>Waiter calls</h2>
      ${calls.length ? calls.map(c => `<div class="line"><div class="grow">🛎️ Table ${pad(c.table)}</div><button class="btn small ghost" data-act="callDone" data-v="${esc(c.id)}">Done</button></div>`).join('') : emptyNote('No calls.')}
      <h2>Kitchen stock running low</h2>
      ${low.length ? low.map(i => `<div class="line"><div class="grow">${esc(i.name)}</div><span class="pill ${i.qty <= 0 ? 'bad' : 'warn'}">${i.qty} ${esc(i.unit)} left</span></div>`).join('') : emptyNote('Nothing is low.')}
    </section>`;
  }

  function render(S) {
    const bills = paidBills(S);
    const open = S.orders.filter(o => !o.paid && o.status !== 'cancelled');
    const count = status => S.orders.filter(o => o.status === status).length;
    const today = S.orders.filter(o => o.t >= periodStart('day') && o.status !== 'cancelled').length;
    const rating = S.reviews.length ? (S.reviews.reduce((sum, r) => sum + r.stars, 0) / S.reviews.length).toFixed(1) : '–';
    const stat = (value, label) => `<div class="card stat"><b class="num">${value}</b><span class="mute">${label}</span></div>`;
    return `${pageHead('Overview')}
      <div class="totals">
        ${totalCard('Today', history(bills, 'day')[0])}
        ${totalCard('This week', history(bills, 'week')[0])}
        ${totalCard('This month', history(bills, 'month')[0])}
      </div>
      <div class="stats">
        ${stat(today, 'Orders today')}
        ${stat(new Set(open.map(o => o.table)).size + ' / ' + S.settings.tables, 'Tables busy')}
        ${stat(money(withTax(open.reduce((sum, o) => sum + orderSubtotal(o), 0))), 'Not yet paid')}
        ${stat(`${count('new')} · ${count('cooking')} · ${count('ready')}`, 'New · cooking · ready')}
        ${stat(rating + ' ★', S.reviews.length + ' reviews')}
        <div class="card stat"><div class="row"><b class="num">${S.settings.staff}</b>
          <button class="btn small ghost" data-act="staff" data-v="-1" aria-label="One fewer on shift">−</button>
          <button class="btn small ghost" data-act="staff" data-v="1" aria-label="One more on shift">+</button></div>
          <span class="mute">Staff on shift</span></div>
      </div>
      <div class="cols">${salesCard(bills)}${attention(S)}</div>`;
  }

  Dashboard.add({
    id: 'overview',
    label: 'Overview',
    render,
    clicks: {
      period: el => { period = el.dataset.v; Dashboard.redraw(); },
      markpaid: el => run('markpaid', { id: el.dataset.v }, 'Marked as paid'),
      callDone: el => run('callDone', { id: el.dataset.v }),
      staff: el => run('staff', { delta: +el.dataset.v }),
    },
  });
})();
