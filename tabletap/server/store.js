// Restaurant data: loading, saving and the default values.
const fs = require('fs');
const path = require('path');
const { DATA_DIR } = require('./config');
const seedMenu = require('./menu-seed');

const DATA_FILE = path.join(DATA_DIR, 'state.json');
const CAFE_NAME = 'Beary’s Cafe';

const defaultSettings = () => ({
  name: CAFE_NAME, wifiName: 'Guest_Dining', wifiPass: 'welcome2table', googleUrl: '',
  staff: 5, tables: 10, tableLabels: {}, siteUrl: '',
  upi: '', upiName: '', qrImage: '', ownerPhone: '',
});

const seed = () => ({
  menu: seedMenu(),
  orders: [], calls: [], pays: [], reviews: [], inventory: [], customers: {},
  settings: defaultSettings(),
  nextOrder: 1,
});

// Fills in anything an older data file does not have yet.
function upgrade(data) {
  const state = { ...seed(), ...data };
  state.settings = { ...defaultSettings(), ...data.settings };
  if (state.settings.name === 'My Restaurant') state.settings.name = CAFE_NAME;
  return state;
}

function load() {
  let text;
  try { text = fs.readFileSync(DATA_FILE, 'utf8'); } catch { return seed(); }
  if (!text.trim()) return seed();
  // A damaged file stops the server, so that real records are never overwritten.
  return upgrade(JSON.parse(text));
}

const store = { state: load() };
let timer = null;

store.save = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(store.state));
      fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
    } catch (e) { console.error('save failed', e.message); }
  }, 150);
};
store.reset = () => { store.state = seed(); };

module.exports = store;
