const { TAX } = require('./config');

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const str = (value, max) => String(value == null ? '' : value).slice(0, max);
const round3 = n => Math.round(n * 1000) / 1000;
const phoneKey = phone => String(phone || '').replace(/\D/g, '').slice(-10);

// Stops an action with an HTTP status and a message the user can read.
function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

const subtotal = orders =>
  orders.reduce((sum, o) => sum + o.items.reduce((x, i) => x + i.qty * i.price, 0), 0);
const withTax = sub => sub + Math.round(sub * TAX);

module.exports = { uid, str, round3, phoneKey, fail, subtotal, withTax };
