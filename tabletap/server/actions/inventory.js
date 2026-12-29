// Staff actions on kitchen stock (raw materials).
const store = require('../store');
const { uid, str, round3, fail } = require('../util');

const MAX = 999999;
const find = id => store.state.inventory.find(i => i.id === id);
const valid = (raw, n) => raw !== '' && n >= 0 && n <= MAX;

function invAdd(body) {
  const name = str(body.name, 40).trim();
  const qty = Number(body.qty);
  const low = Number(body.low || 0);
  if (name.length < 2) fail(400, 'Enter the item name');
  if (!valid(body.qty, qty) || !valid(low, low)) fail(400, 'Quantity and alert level must be 0 or more');
  store.state.inventory.push({ id: uid(), name, unit: str(body.unit, 12).trim() || 'pcs', qty: round3(qty), low: round3(low), t: Date.now() });
}

function invSet({ id, qty }) {
  const item = find(id);
  if (!item) return;
  const n = Number(qty);
  if (!valid(qty, n)) fail(400, 'Quantity must be 0 or more');
  item.qty = round3(n);
}

function invAdjust({ id, delta }) {
  const item = find(id);
  if (item) item.qty = round3(Math.max(0, item.qty + (Number(delta) || 0)));
}

function invLow({ id, low }) {
  const item = find(id);
  const n = Number(low);
  if (item && valid(low, n)) item.low = round3(n);
}

const invDel = ({ id }) => { store.state.inventory = store.state.inventory.filter(i => i.id !== id); };

module.exports = { invAdd, invSet, invAdjust, invLow, invDel };
