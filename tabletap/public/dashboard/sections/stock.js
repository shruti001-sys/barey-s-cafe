// Kitchen stock: raw materials, low-stock warnings and alerts.
(function () {
  const UNITS = ['pcs', 'kg', 'g', 'L', 'ml', 'packet', 'box', 'dozen'];
  let seen = [];
  try { seen = JSON.parse(storage.get('tabletap.lowSeen') || '[]'); } catch { /* start empty */ }

  const lowText = list => list.map(i => `${i.name} (${i.qty} ${i.unit} left)`).join(', ');

  function whatsappLink(S) {
    let digits = String(S.settings.ownerPhone || '').replace(/\D/g, '');
    if (digits.length === 10) digits = '91' + digits;
    const list = S.inventory.filter(isLow).map(i => `- ${i.name}: ${i.qty} ${i.unit} left (alert at ${i.low})`).join('\n');
    return `https://wa.me/${digits}?text=${encodeURIComponent(`Low stock at ${S.settings.name}:\n${list}\n\nPlease reorder.`)}`;
  }

  // Warns once each time an item newly becomes low.
  function checkLow(S) {
    const low = S.inventory.filter(isLow);
    const fresh = low.filter(i => !seen.includes(i.id));
    seen = low.map(i => i.id);
    storage.set('tabletap.lowSeen', JSON.stringify(seen));
    if (!fresh.length) return;
    const message = 'Low stock: ' + lowText(fresh);
    toast(message);
    if (window.Notification?.permission === 'granted') {
      navigator.serviceWorker?.ready.then(r => r.showNotification(S.settings.name + ' · Low stock', { body: message, tag: 'low-stock' }));
    }
  }

  function row(i) {
    const id = esc(i.id);
    const badge = i.qty <= 0 ? '<span class="pill bad">Out</span>' : isLow(i) ? '<span class="pill warn">Low</span>' : '';
    return `<div class="line">
      <div class="grow"><b>${esc(i.name)}</b> ${badge}
        <div class="mute small">Alert at <input class="tiny" type="number" min="0" step="any" data-change="invLow" data-v="${id}" value="${i.low}" aria-label="Alert level"> ${esc(i.unit)}</div></div>
      <div class="row stepper">
        <button class="btn small ghost" data-act="invAdj" data-v="${id}" data-d="-1" aria-label="Use one">−</button>
        <input type="number" min="0" step="any" data-change="invQty" data-v="${id}" value="${i.qty}" aria-label="Quantity of ${esc(i.name)}">
        <span class="mute small unit">${esc(i.unit)}</span>
        <button class="btn small ghost" data-act="invAdj" data-v="${id}" data-d="1" aria-label="Add one">+</button>
      </div>
      <button class="btn small ghost" data-act="invDel" data-v="${id}" aria-label="Remove ${esc(i.name)}">✕</button></div>`;
  }

  function render(S) {
    const low = S.inventory.filter(isLow);
    const askAlerts = window.Notification?.permission === 'default' ? '<button class="btn small ghost" data-act="notifyOn">Turn on phone alerts</button>' : '';
    return `${pageHead('Kitchen stock')}
      ${low.length ? `<div class="card row wrap warning"><span class="pill warn">⚠️ ${low.length} low</span><span class="grow">${esc(lowText(low))}</span><a class="btn small" href="${esc(whatsappLink(S))}" target="_blank" rel="noopener">Send to my WhatsApp</a></div>` : ''}
      <div class="cols wide-left">
        <section class="card"><div class="row between wrap"><h2>In stock</h2>${askAlerts}</div>
          ${S.inventory.length ? S.inventory.map(row).join('') : emptyNote('No raw materials yet.')}</section>
        <section class="card"><h2>Add raw material</h2>
          <form id="invForm" class="stack">
            <label>Item name<input id="iName" data-keep required placeholder="Milk, flour, coffee beans"></label>
            <label>Quantity now<input id="iQty" data-keep type="number" min="0" step="any" required placeholder="10"></label>
            <label>Unit<select id="iUnit" data-keep>${UNITS.map(u => `<option>${u}</option>`).join('')}</select></label>
            <label>Alert me when it falls to<input id="iLow" data-keep type="number" min="0" step="any" placeholder="2"></label>
            <button class="btn" type="submit">Add to stock</button>
          </form></section>
      </div>`;
  }

  async function add() {
    const data = { name: $('#iName').value.trim(), qty: $('#iQty').value, unit: $('#iUnit').value, low: $('#iLow').value || '0' };
    if (!(await run('invAdd', data, 'Added ' + data.name))) return;
    ['#iName', '#iQty', '#iLow'].forEach(s => { $(s).value = ''; });
    document.activeElement.blur();
  }

  Dashboard.add({
    id: 'stock',
    label: 'Kitchen stock',
    render,
    onData: checkLow,
    clicks: {
      invAdj: el => run('invAdjust', { id: el.dataset.v, delta: +el.dataset.d }),
      invDel: el => { if (confirm('Remove this item from stock?')) run('invDel', { id: el.dataset.v }, 'Removed'); },
      notifyOn: () => Notification.requestPermission().then(p => { toast(p === 'granted' ? 'Phone alerts are on' : 'Alerts were blocked'); Dashboard.redraw(); }),
    },
    changes: {
      invQty: el => run('invSet', { id: el.dataset.v, qty: el.value }),
      invLow: el => run('invLow', { id: el.dataset.v, low: el.value }),
    },
    submits: { invForm: add },
  });
})();
