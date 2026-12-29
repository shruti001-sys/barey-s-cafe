// Shared pieces of the dashboard. Each file in sections/ adds one tab.
const Dashboard = {
  sections: [], // { id, label, render(state), mounted?(), onData?(state) }
  clicks: {},   // data-act name  -> handler(element)
  changes: {},  // data-change name -> handler(element)
  submits: {},  // form id -> handler()
  redraw: () => {},
  add(section) {
    this.sections.push(section);
    Object.assign(this.clicks, section.clicks);
    Object.assign(this.changes, section.changes);
    Object.assign(this.submits, section.submits);
  },
};

// Runs a server action and shows a message when it worked.
const run = (type, data, message) =>
  act(type, data).then(() => { if (message) toast(message); return true; }, () => false);

const orderSubtotal = order => order.items.reduce((sum, i) => sum + i.qty * i.price, 0);
const withTax = sub => sub + Math.round(sub * TAX);
const dateTime = t => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const itemList = items => items.map(i => i.qty + '× ' + esc(i.name)).join(', ');

// One entry per paid bill. Orders paid together share the same table and payment time.
function paidBills(state) {
  const bills = new Map();
  for (const o of state.orders) {
    if (!o.paid || o.status === 'cancelled') continue;
    const key = o.table + '-' + o.paidAt;
    if (!bills.has(key)) bills.set(key, { table: o.table, paidAt: o.paidAt, method: o.payMethod, orders: [] });
    bills.get(key).orders.push(o);
  }
  return [...bills.values()]
    .map(b => ({ ...b, total: withTax(b.orders.reduce((sum, o) => sum + orderSubtotal(o), 0)) }))
    .sort((a, b) => b.paidAt - a.paidAt);
}

const pageHead = (title, extra = '<span class="pill">● Live</span>') =>
  `<div class="row between wrap page-head"><h1>${title}</h1>${extra}</div>`;
const emptyNote = text => `<div class="mute note">${text}</div>`;
const isLow = i => i.qty <= i.low;
