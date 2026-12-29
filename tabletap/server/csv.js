// Order record as a spreadsheet file.
const store = require('./store');
const { TAX, TIMEZONE } = require('./config');
const { subtotal } = require('./util');

const HEAD = ['Order', 'Placed', 'Table', 'Customer name', 'Mobile', 'Date of birth', 'Items', 'Subtotal', 'Tax', 'Total', 'Status', 'Paid', 'Paid at', 'Payment'];

const when = t => (t ? new Date(t).toLocaleString('en-IN', { timeZone: TIMEZONE }) : '');
const cell = value => {
  let s = String(value == null ? '' : value);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // keep spreadsheets from running typed text as a formula
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

function ordersCsv() {
  const rows = store.state.orders.map(o => {
    const sub = subtotal([o]);
    const tax = Math.round(sub * TAX);
    const c = o.customer || {};
    const items = o.items.map(i => i.qty + 'x ' + i.name).join('; ');
    return [o.id, when(o.t), o.table, c.name, c.phone, c.dob, items, sub, tax, sub + tax, o.status, o.paid ? 'Yes' : 'No', when(o.paidAt), o.payMethod];
  });
  return '\ufeff' + [HEAD, ...rows].map(r => r.map(cell).join(',')).join('\r\n');
}

module.exports = ordersCsv;
