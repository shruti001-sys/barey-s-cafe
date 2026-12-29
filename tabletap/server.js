// TableTap server: zero dependencies (Node 18+). Run: STAFF_PIN=4821 node server.js
const http = require('http');
const { PORT, PIN } = require('./server/config');
const act = require('./server/actions');
const { clampTable } = require('./server/actions/shared');
const viewFor = require('./server/views');
const ordersCsv = require('./server/csv');
const serveStatic = require('./server/static');

const isStaff = pin => pin === PIN;

// ---------- live updates (server-sent events) ----------
const clients = new Set();
const send = c => c.res.write('data: ' + JSON.stringify(viewFor(c.staff, c.table, c.phone)) + '\n\n');
const broadcast = () => clients.forEach(send);
setInterval(() => clients.forEach(c => c.res.write(': ping\n\n')), 25000);

// ---------- rate limit ----------
const hits = new Map();
setInterval(() => hits.clear(), 60000);
const limited = ip => {
  const n = (hits.get(ip) || 0) + 1;
  hits.set(ip, n);
  return n > 60;
};

function json(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

// ---------- routes ----------
function getState(req, res, query) {
  const pin = query.get('pin');
  if (pin && !isStaff(pin)) return json(res, 401, { error: 'Wrong PIN' });
  json(res, 200, viewFor(isStaff(pin), clampTable(query.get('table')), query.get('phone') || ''));
}

function getEvents(req, res, query) {
  const pin = query.get('pin');
  if (pin && !isStaff(pin)) { res.writeHead(401); return res.end(); }
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  const client = { res, staff: isStaff(pin), table: clampTable(query.get('table')), phone: query.get('phone') || '' };
  clients.add(client);
  send(client);
  req.on('close', () => clients.delete(client));
}

function postAction(req, res) {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  let raw = '';
  req.on('data', chunk => { raw += chunk; if (raw.length > 900000) req.destroy(); });
  req.on('end', () => {
    try {
      const body = JSON.parse(raw || '{}');
      const staff = isStaff(body.pin);
      // staff screens are busy during a rush, so only guests are limited
      if (!staff && limited(ip)) return json(res, 429, { error: 'Too many requests, slow down' });
      act(body, staff);
      broadcast();
      json(res, 200, viewFor(staff, clampTable(body.table), body.phone || ''));
    } catch (e) {
      if (e.status) return json(res, e.status, { error: e.message });
      console.error(e);
      json(res, 400, { error: 'Bad request' });
    }
  });
}

function getCsv(req, res, query) {
  if (!isStaff(query.get('pin'))) return json(res, 401, { error: 'Staff PIN required' });
  res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="orders.csv"', 'Cache-Control': 'no-store' });
  res.end(ordersCsv());
}

const ROUTES = {
  'GET /api/state': getState,
  'GET /api/events': getEvents,
  'POST /api/act': postAction,
  'GET /api/orders.csv': getCsv,
};

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const route = ROUTES[`${req.method} ${url.pathname}`];
  if (route) return route(req, res, url.searchParams);
  serveStatic(url.pathname, res);
}).listen(PORT, () => {
  console.log('TableTap running on port ' + PORT);
  if (PIN === '1234') console.log('WARNING: using the default staff PIN 1234. Set STAFF_PIN before going live.');
});
