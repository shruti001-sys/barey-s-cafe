// What each kind of visitor is allowed to see.
const store = require('./store');
const { stampInfo } = require('./stamps');

function viewFor(isStaff, table, phone) {
  const state = store.state;
  if (isStaff) return { role: 'staff', ...state };
  const { name, wifiName, wifiPass, googleUrl, tables, upi, upiName, qrImage } = state.settings;
  return {
    role: 'guest',
    menu: state.menu,
    settings: { name, wifiName, wifiPass, googleUrl, tables, upi, upiName, qrImage },
    orders: state.orders.filter(o => o.table === table).map(({ customer, ...rest }) => rest),
    calls: state.calls.filter(c => c.table === table),
    pays: state.pays.filter(p => p.table === table).map(({ customer, orderIds, ...rest }) => rest),
    stamps: stampInfo(phone),
    reviews: [],
  };
}

module.exports = viewFor;
