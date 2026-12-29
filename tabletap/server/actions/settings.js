// Staff actions on restaurant settings and QR codes.
const store = require('../store');
const { MAX_TABLES } = require('../config');
const { str, fail } = require('../util');

const TEXT_KEYS = ['name', 'wifiName', 'wifiPass', 'googleUrl', 'upi', 'upiName', 'ownerPhone'];

function setting({ key, value }) {
  const { settings } = store.state;
  if (key === 'tables') settings.tables = Math.max(1, Math.min(MAX_TABLES, parseInt(value, 10) || 1));
  else if (key === 'siteUrl') {
    const url = str(value, 200).trim().replace(/\/+$/, '');
    if (url && !/^https?:\/\/[^\s"'<>]+$/.test(url)) fail(400, 'Website address must start with http:// or https://');
    settings.siteUrl = url;
  } else if (TEXT_KEYS.includes(key)) settings[key] = str(value, 200);
}

function setTableLabel({ number, label }) {
  const n = parseInt(number, 10);
  if (!(n >= 1 && n <= MAX_TABLES)) fail(400, 'Bad table');
  const text = str(label, 30).trim();
  if (text) store.state.settings.tableLabels[n] = text;
  else delete store.state.settings.tableLabels[n];
}

function staff({ delta }) {
  const { settings } = store.state;
  settings.staff = Math.max(0, settings.staff + (parseInt(delta, 10) || 0));
}

function setQR({ image }) {
  const img = String(image || '');
  if (!/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 700000) {
    fail(400, 'Please use a PNG or JPEG image under 400 KB');
  }
  store.state.settings.qrImage = img;
}

const qrRemove = () => { store.state.settings.qrImage = ''; };
const reset = () => store.reset();

module.exports = { setting, setTableLabel, staff, setQR, qrRemove, reset };
