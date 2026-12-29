const store = require('../store');
const { fail, subtotal, withTax } = require('../util');

const clampTable = value => {
  const t = parseInt(value, 10);
  return t >= 1 && t <= store.state.settings.tables ? t : null;
};
const requireTable = value => clampTable(value) || fail(400, 'Bad table');
const openOrders = table =>
  store.state.orders.filter(o => o.table === table && !o.paid && o.status !== 'cancelled');
const billFor = table => withTax(subtotal(openOrders(table)));
const findItem = id => store.state.menu.find(i => i.id === id);

module.exports = { clampTable, requireTable, openOrders, billFor, findItem };
