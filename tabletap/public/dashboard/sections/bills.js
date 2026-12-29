// Bills and orders: send bill photos, see every order, download the record.
(function () {
  let showAllBills = false;
  let showAllOrders = false;

  // Lines and totals of one bill, from the orders it paid.
  function billDetail(orders) {
    const map = {};
    orders.forEach(o => o.items.forEach(i => {
      const line = map[i.name + '|' + i.price] || (map[i.name + '|' + i.price] = { name: i.name, qty: 0, amt: 0 });
      line.qty += i.qty;
      line.amt += i.qty * i.price;
    }));
    const lines = Object.values(map);
    const sub = lines.reduce((sum, l) => sum + l.amt, 0);
    return { lines, sub, tax: Math.round(sub * TAX), total: withTax(sub) };
  }

  // Finds the payment record that goes with a paid bill (for the customer's number).
  const paymentOf = (S, bill) => S.pays.find(p => p.status === 'paid' && p.table === bill.table && p.paidAt === bill.paidAt);
  const whatsappNumber = phone => {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length === 10 ? '91' + digits : digits;
  };

  function billImage(S, bill) {
    const b = billDetail(bill.orders);
    const W = 560, ROW = 28, H = 420 + b.lines.length * ROW;
    const canvas = document.createElement('canvas');
    canvas.width = W * 2;
    canvas.height = H * 2;
    const g = canvas.getContext('2d');
    g.scale(2, 2);
    g.fillStyle = '#fbf8f1';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#272b24';
    const font = (weight, size) => { g.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`; };
    const center = (y, text) => { g.textAlign = 'center'; g.fillText(text, W / 2, y); };
    const row = (y, left, right, weight = 400, size = 15) => {
      font(weight, size);
      g.textAlign = 'left';
      g.fillText(left, 36, y);
      g.textAlign = 'right';
      g.fillText(right, W - 36, y);
    };
    const dash = y => {
      g.save();
      g.setLineDash([5, 5]);
      g.strokeStyle = 'rgba(39,43,36,.35)';
      g.beginPath();
      g.moveTo(36, y);
      g.lineTo(W - 36, y);
      g.stroke();
      g.restore();
    };
    font(700, 24);
    center(56, S.settings.name);
    font(400, 14);
    center(80, `Table ${pad(bill.table)} · ${dateTime(bill.paidAt)}`);
    const customer = paymentOf(S, bill)?.customer;
    if (customer) center(100, customer.name);
    let y = 140;
    dash(y - 18);
    b.lines.forEach(l => { row(y, l.qty + '× ' + l.name, l.amt.toLocaleString('en-IN')); y += ROW; });
    y += 6; dash(y); y += 28;
    row(y, 'Subtotal', b.sub.toLocaleString('en-IN'), 400, 14); y += 24;
    row(y, 'Tax (5%)', b.tax.toLocaleString('en-IN'), 400, 14); y += 18; dash(y); y += 28;
    row(y, 'TOTAL', money(b.total), 800, 20); y += 44;
    font(400, 13);
    center(y, `Paid by ${bill.method || ''} · Thank you for dining with us!`);
    return canvas;
  }

  function billText(S, bill) {
    const b = billDetail(bill.orders);
    return `${S.settings.name} - Bill, Table ${pad(bill.table)}\n\n${b.lines.map(l => `${l.qty} x ${l.name} - ${money(l.amt)}`).join('\n')}\n\nSubtotal: ${money(b.sub)}\nTax (5%): ${money(b.tax)}\nTotal: ${money(b.total)}\n\nPaid. Thank you for dining with us!`;
  }

  async function sendBill(key) {
    const S = TT.S;
    const bill = paidBills(S).find(b => b.table + '-' + b.paidAt === key);
    if (!bill) return;
    const payment = paymentOf(S, bill);
    const blob = await new Promise(resolve => billImage(S, bill).toBlob(resolve, 'image/png'));
    const file = new File([blob], `bill-table-${pad(bill.table)}.png`, { type: 'image/png' });
    const markSent = () => payment && run('billSent', { id: payment.id });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Bill' });
        markSent();
      } catch (e) {
        if (e?.name !== 'AbortError') toast('Could not open the share menu');
      }
      return;
    }
    // computer: save the photo and open WhatsApp with the bill as text
    download(blob, file.name);
    const phone = payment?.customer?.phone;
    if (phone) window.open(`https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(billText(S, bill))}`, '_blank', 'noopener');
    markSent();
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  const moreButton = (total, showing, type) => (total > 10
    ? `<button class="btn small ghost more" data-act="${type}">${showing ? 'Show recent 10 only' : `Show all ${total}`}</button>` : '');

  function billRow(S, bill) {
    const payment = paymentOf(S, bill);
    const customer = payment?.customer;
    return `<div class="line"><div class="grow"><b>Table ${pad(bill.table)}</b> <span class="mute">· ${dateTime(bill.paidAt)} · ${esc(bill.method)}</span>
      <div class="mute small">${itemList(billDetail(bill.orders).lines)}</div>
      <div class="mute small">${customer ? esc(customer.name) + ' · ' + esc(customer.phone) : 'No mobile number'}</div></div>
      <div class="right"><b class="num">${money(bill.total)}</b>
      <button class="btn small ${payment?.billSent ? 'ghost' : ''}" data-act="sendBill" data-v="${bill.table}-${bill.paidAt}">${payment?.billSent ? 'Send again' : 'Send bill photo'}</button></div></div>`;
  }

  function orderRow(o) {
    const status = o.status === 'cancelled' ? 'Cancelled' : o.paid ? 'Paid' : 'Unpaid';
    const tone = { Paid: '', Cancelled: 'bad', Unpaid: 'warn' }[status];
    const c = o.customer;
    return `<div class="line"><div class="grow"><b>#${o.id}</b> <span class="mute">· T${pad(o.table)} · ${dateTime(o.t)} · ${esc(o.status)}</span>
      <div class="mute small">${itemList(o.items)}</div>
      ${c ? `<div class="mute small">${esc(c.name)} · ${esc(c.phone)}${c.dob ? ' · DOB ' + esc(c.dob) : ''}</div>` : ''}</div>
      <div class="right"><b class="num">${money(withTax(orderSubtotal(o)))}</b><span class="pill ${tone}">${status}</span></div></div>`;
  }

  function render(S) {
    const bills = paidBills(S);
    const orders = [...S.orders].reverse();
    return `${pageHead('Bills &amp; orders', '<button class="btn small" data-act="csv">Download CSV</button>')}
      <div class="cols">
        <section class="card"><h2>Paid bills</h2>
          ${bills.length ? (showAllBills ? bills : bills.slice(0, 10)).map(b => billRow(S, b)).join('') : emptyNote('Paid bills appear here.')}
          ${moreButton(bills.length, showAllBills, 'toggleBills')}</section>
        <section class="card"><h2>All orders</h2>
          ${orders.length ? (showAllOrders ? orders : orders.slice(0, 10)).map(orderRow).join('') : emptyNote('No orders yet.')}
          ${moreButton(orders.length, showAllOrders, 'toggleOrders')}</section>
      </div>`;
  }

  async function downloadCsv() {
    const response = await fetch('/api/orders.csv?pin=' + encodeURIComponent(TT.pin));
    if (!response.ok) throw new Error('download failed');
    download(await response.blob(), 'orders.csv');
  }

  Dashboard.add({
    id: 'bills',
    label: 'Bills',
    render,
    clicks: {
      sendBill: el => sendBill(el.dataset.v).catch(() => toast('Could not send the bill')),
      csv: () => downloadCsv().catch(() => toast('Could not download orders')),
      toggleBills: () => { showAllBills = !showAllBills; Dashboard.redraw(); },
      toggleOrders: () => { showAllOrders = !showAllOrders; Dashboard.redraw(); },
    },
  });
})();
