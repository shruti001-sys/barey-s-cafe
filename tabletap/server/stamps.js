// Stamp card: stamps, free items and redeeming them.
const { GOAL, REWARD_MAX, REWARD_DAYS } = require('./config');
const store = require('./store');
const { uid, phoneKey, fail } = require('./util');

function addStamp(customer) {
  const key = phoneKey(customer.phone);
  if (key.length !== 10) return;
  const all = store.state.customers;
  const c = all[key] || (all[key] = { phone: key, name: '', stamps: 0, rewards: [] });
  c.name = customer.name || c.name;
  c.lastVisit = Date.now();
  c.stamps += 1;
  if (c.stamps < GOAL) return;
  c.stamps -= GOAL;
  c.rewards.push({ id: uid(), earnedAt: Date.now(), expiresAt: Date.now() + REWARD_DAYS * 864e5, status: 'available', usedAt: null });
}

function stampInfo(phone) {
  const c = store.state.customers[phoneKey(phone)];
  const available = c ? c.rewards.filter(r => r.status === 'available' && r.expiresAt > Date.now()).length : 0;
  return { stamps: c ? c.stamps : 0, goal: GOAL, available };
}

function redeem({ phone, rewardId, itemId }) {
  const { customers, menu, orders } = store.state;
  const key = phoneKey(phone);
  const reward = customers[key]?.rewards.find(r => r.id === rewardId && r.status === 'available');
  if (!reward) fail(404, 'Reward not found');
  if (reward.expiresAt < Date.now()) fail(400, 'This free item has expired');
  const item = menu.find(i => i.id === itemId);
  if (!item) fail(400, 'Choose a menu item');
  if (item.price > REWARD_MAX) fail(400, `Choose an item of Rs ${REWARD_MAX} or less`);
  const order = orders.filter(o => !o.paid && o.status !== 'cancelled' && phoneKey(o.customer?.phone) === key).pop();
  if (!order) fail(400, 'No open bill for this customer. Ask them to order first.');
  if (item.stock != null) {
    if (item.stock < 1) fail(409, `${item.name} is sold out`);
    item.stock -= 1;
  }
  order.items.push({ id: item.id, name: 'FREE: ' + item.name, price: 0, qty: 1 });
  Object.assign(reward, { status: 'used', usedAt: Date.now(), usedOn: order.id });
}

module.exports = { addStamp, stampInfo, redeem };
