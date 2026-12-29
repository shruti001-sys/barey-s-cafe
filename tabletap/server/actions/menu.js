// Staff actions on the menu.
const store = require('../store');
const { uid, str, fail } = require('../util');
const { findItem } = require('./shared');

function readItem(body) {
  const name = str(body.name, 60).trim();
  const price = Number(body.price);
  if (!name || body.price === '' || !(price >= 0 && price <= 100000)) fail(400, 'Name and price needed');
  const img = str(body.img, 300).trim();
  if (img && !/^(https?:\/\/|\/)[^\s"'<>\\]+$/.test(img)) fail(400, 'Photo must be a web link or a path starting with /');
  return {
    name,
    price,
    desc: str(body.desc, 80).trim(),
    cat: str(body.cat, 30).trim() || 'Mains',
    emoji: str(body.emoji, 8).trim() || '🍽️',
    img,
  };
}

const addItem = body => { store.state.menu.push({ id: uid(), ...readItem(body), on: true, stock: null }); };
const editItem = body => {
  const item = findItem(body.id) || fail(404, 'Item not found');
  Object.assign(item, readItem(body));
};
const del = ({ id }) => { store.state.menu = store.state.menu.filter(i => i.id !== id); };
const toggle = ({ id }) => {
  const item = findItem(id);
  if (item) item.on = !item.on;
};

// Stock of a menu item. Empty means "do not track".
function setStock({ id, stock }) {
  const item = findItem(id);
  if (!item) return;
  if (stock === null || stock === '') { item.stock = null; return; }
  const n = parseInt(stock, 10);
  if (!(n >= 0)) fail(400, 'Stock must be 0 or more');
  item.stock = Math.min(9999, n);
}

function restock({ id, delta }) {
  const item = findItem(id);
  if (item) item.stock = Math.max(0, (item.stock ?? 0) + (parseInt(delta, 10) || 0));
}

module.exports = { addItem, editItem, del, toggle, setStock, restock };
