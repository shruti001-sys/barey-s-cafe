// Actions a customer may do without the staff PIN.
const store = require('../store');
const { uid, str, fail } = require('../util');
const { requireTable, billFor, findItem } = require('./shared');

function readCustomer(input = {}) {
  const name = str(input.name, 60).trim();
  const phone = str(input.phone, 20).trim();
  const dob = str(input.dob, 10).trim();
  if (name.length < 2) fail(400, 'Please enter your name');
  if (!/^\d{10,13}$/.test(phone.replace(/[\s()+-]/g, ''))) fail(400, 'Please enter a valid mobile number');
  if (dob && !/^\d{4}-\d{2}-\d{2}$/.test(dob)) fail(400, 'Date of birth must be a date');
  return { name, phone, dob };
}

function place(body) {
  const table = requireTable(body.table);
  if (!Array.isArray(body.items)) fail(400, 'No items');
  const lines = [];
  for (const wanted of body.items.slice(0, 40)) {
    const item = findItem(wanted.id);
    const qty = Math.min(20, parseInt(wanted.qty, 10) || 0);
    if (item && item.on && qty > 0) lines.push({ item, qty });
  }
  if (!lines.length) fail(400, 'Nothing available to order');
  const customer = readCustomer(body.customer);
  // check stock for every line first, so an order is never half taken
  for (const { item, qty } of lines) {
    if (item.stock != null && qty > item.stock) {
      fail(409, item.stock > 0 ? `Only ${item.stock} ${item.name} left` : `${item.name} is sold out`);
    }
  }
  for (const { item, qty } of lines) if (item.stock != null) item.stock -= qty;
  store.state.orders.push({
    id: store.state.nextOrder++,
    table,
    items: lines.map(({ item, qty }) => ({ id: item.id, name: item.name, price: item.price, qty })),
    status: 'new', t: Date.now(), paid: false, paidAt: null, payMethod: null,
    customer,
  });
}

function call(body) {
  const table = requireTable(body.table);
  const { calls } = store.state;
  if (!calls.some(c => c.table === table && !c.done)) calls.push({ id: uid(), table, type: 'waiter', t: Date.now(), done: false });
}

function pay(body) {
  const table = requireTable(body.table);
  const amount = billFor(table);
  if (!amount) fail(400, 'Nothing to pay');
  const method = ['upi', 'online', 'cash', 'counter'].includes(body.method) ? body.method : 'counter';
  const { pays } = store.state;
  if (!pays.some(p => p.table === table && p.status === 'pending')) pays.push({ id: uid(), table, method, amount, status: 'pending', t: Date.now() });
}

function review(body) {
  const table = requireTable(body.table);
  const stars = parseInt(body.stars, 10);
  if (!(stars >= 1 && stars <= 5)) fail(400, 'Bad review');
  const tags = (Array.isArray(body.tags) ? body.tags : []).slice(0, 4).map(t => str(t, 30));
  store.state.reviews.push({ id: uid(), table, stars, tags, text: str(body.text, 400), t: Date.now() });
}

module.exports = { place, call, pay, review };
