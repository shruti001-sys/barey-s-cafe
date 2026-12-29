// Staff actions on orders, waiter calls and payments.
const store = require('../store');
const { redeem, addStamp } = require('../stamps');
const { openOrders, billFor, findItem } = require('./shared');

const NEXT_STATUS = { new: 'cooking', cooking: 'ready', ready: 'served' };
const findOrder = id => store.state.orders.find(o => o.id == id);
const findPay = id => store.state.pays.find(p => p.id === id);

function advance({ id }) {
  const order = findOrder(id);
  if (order) order.status = NEXT_STATUS[order.status] || order.status;
}

// Orders are never deleted: a cancelled one stays in the record and its stock goes back.
function cancel({ id }) {
  const order = findOrder(id);
  if (!order || order.paid || order.status === 'cancelled' || order.status === 'served') return;
  order.status = 'cancelled';
  for (const line of order.items) {
    const item = findItem(line.id);
    if (item && item.stock != null) item.stock += line.qty;
  }
}

function callDone({ id }) {
  const found = store.state.calls.find(c => c.id === id);
  if (found) found.done = true;
  store.state.calls = store.state.calls.filter(c => !c.done || Date.now() - c.t < 3600e3);
}

function markpaid({ id }) {
  const payment = findPay(id);
  if (!payment || payment.status === 'paid') return;
  const open = openOrders(payment.table);
  const customer = open.find(o => o.customer?.phone)?.customer;
  // the bill may have grown since the guest asked to pay
  payment.amount = billFor(payment.table) || payment.amount;
  Object.assign(payment, {
    status: 'paid',
    paidAt: Date.now(),
    orderIds: open.map(o => o.id),
    customer: customer ? { name: customer.name, phone: customer.phone } : null,
  });
  for (const o of open) Object.assign(o, { paid: true, paidAt: payment.paidAt, payMethod: payment.method });
  if (customer) addStamp(customer);
}

function billSent({ id }) {
  const payment = findPay(id);
  if (payment) payment.billSent = true;
}

module.exports = { advance, cancel, callDone, markpaid, billSent, redeem };
