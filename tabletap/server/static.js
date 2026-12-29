// Serves the files in public/.
const fs = require('fs');
const path = require('path');
const { PUBLIC_DIR } = require('./config');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon',
};
const PAGES = {
  '/': '/customer/customer.html',
  '/kitchen': '/kitchen/kitchen.html',
  '/dashboard': '/dashboard/dashboard.html',
  '/admin': '/dashboard/dashboard.html', // old address still works
};

function serveStatic(pathname, res) {
  const clean = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  const target = PAGES[clean] || (path.extname(clean) ? clean : PAGES['/']);
  const file = path.join(PUBLIC_DIR, path.normalize(target));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

module.exports = serveStatic;
