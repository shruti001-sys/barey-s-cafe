// Helpers used by every page: talks to the server and keeps the page live.
const $ = (selector, root = document) => root.querySelector(selector);
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ESCAPES[c]);
const money = n => 'Rs ' + Math.round(n).toLocaleString('en-IN');
const pad = n => String(n).padStart(2, '0');
const TAX = 0.05;

// Browser storage can be blocked (private mode), so every use is guarded.
const storage = {
  get(key, kind = localStorage) { try { return kind.getItem(key); } catch { return null; } },
  set(key, value, kind = localStorage) { try { kind.setItem(key, value); } catch { /* ignore */ } },
  remove(key, kind = localStorage) { try { kind.removeItem(key); } catch { /* ignore */ } },
};

const TT = { S: null, pin: '', table: 1, phone: '', err: '', es: null, onState() {} };
TT.pin = storage.get('tabletap.pin', sessionStorage) || '';

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  el.setAttribute('role', 'status');
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}

async function act(type, extra) {
  const response = await fetch('/api/act', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, table: TT.table, pin: TT.pin, phone: TT.phone, ...extra }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    toast(data.error || 'Something went wrong');
    throw new Error(data.error);
  }
  TT.S = data;
  TT.onState();
  return data;
}

function live() {
  if (TT.es) TT.es.close();
  const query = new URLSearchParams({ table: TT.table, phone: TT.phone });
  if (TT.pin) query.set('pin', TT.pin);
  TT.es = new EventSource('/api/events?' + query);
  TT.es.onmessage = e => { TT.err = ''; TT.S = JSON.parse(e.data); TT.onState(); };
  TT.es.onerror = () => {
    if (TT.S) return;
    TT.err = 'Cannot reach the restaurant right now. Check your connection and refresh.';
    TT.onState();
  };
}

// ---------- drawing without disturbing typing ----------
const typingIn = el => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && $('#app').contains(el);
let waiting = false;

// If a field is in use, redraw only after the user has left the fields.
function softDraw(draw) {
  if (!typingIn(document.activeElement)) return draw();
  if (waiting) return;
  waiting = true;
  const onLeave = () => setTimeout(() => {
    if (typingIn(document.activeElement)) return;
    document.removeEventListener('focusout', onLeave);
    waiting = false;
    draw();
  }, 150);
  document.addEventListener('focusout', onLeave);
}

// Replaces the page content but keeps half-filled fields marked with data-keep.
function paint(html) {
  const app = $('#app');
  const kept = [...app.querySelectorAll('[data-keep]')].map(el => [el.id, el.value]);
  app.innerHTML = html;
  kept.forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.value = value;
  });
}

// ---------- staff sign in ----------
const pinView = () => `<div class="card stack pin-card"><span class="eyebrow">Staff only</span><h1>Enter staff PIN</h1>
  <form id="pinForm" class="stack"><label>PIN<input id="pinIn" type="password" inputmode="numeric" autocomplete="current-password" required></label>
  <div id="pinErr" class="pin-error"></div><button class="btn" type="submit">Open</button></form></div>`;

async function signIn(pin) {
  const response = await fetch('/api/state?table=1&pin=' + encodeURIComponent(pin));
  if (!response.ok) return false;
  TT.pin = pin;
  storage.set('tabletap.pin', pin, sessionStorage);
  TT.S = await response.json();
  live();
  return true;
}

// Shared start-up of the two staff pages.
async function startStaffPage(draw) {
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'pinForm') return;
    e.preventDefault();
    if (await signIn($('#pinIn').value.trim())) { draw(); return; }
    $('#pinErr').textContent = 'That PIN is not right.';
    $('#pinIn').select();
  });
  if (TT.pin && !(await signIn(TT.pin))) TT.pin = '';
  draw();
}
