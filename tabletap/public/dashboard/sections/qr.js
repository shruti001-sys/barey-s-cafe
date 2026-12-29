// QR codes: one per table, one for the menu, and the payment QR.
(function () {
  const baseUrl = S => S.settings.siteUrl || location.origin;

  const qrCard = (title, url, extra) => `<div class="card qr-card">
    <span class="eyebrow">${title}</span>
    <div class="qr-box" data-qr="${esc(url)}"></div>
    ${extra}
    <a class="btn small ghost no-print" href="${esc(url)}" target="_blank" rel="noopener">Open</a></div>`;

  function render(S) {
    const base = baseUrl(S);
    const { tables, tableLabels, qrImage } = S.settings;
    const local = /\/\/(localhost|127\.)/.test(base);
    const tableCards = Array.from({ length: tables }, (_, i) => {
      const n = i + 1;
      const label = tableLabels[n] || '';
      return qrCard('Table ' + pad(n), `${base}/#table-${n}`,
        `<div class="print-only">${esc(label)}</div>
         <input class="no-print" data-change="tableLabel" data-v="${n}" value="${esc(label)}" maxlength="30" placeholder="Name, e.g. Window seat" aria-label="Name of table ${n}">`);
    }).join('');
    return `${pageHead('QR codes', '<button class="btn small" data-act="print">Print QR codes</button>')}
      <section class="card no-print stack">
        <label>Website address inside the QR codes<input data-change="setting" data-v="siteUrl" value="${esc(S.settings.siteUrl)}" placeholder="${esc(location.origin)}"></label>
        ${local ? '<div class="pill warn">These codes point to this computer only. Enter your public or Wi-Fi address above before printing.</div>' : ''}
        <div class="row wrap"><span>Tables: <b>${tables}</b></span>
          <button class="btn small ghost" data-act="tables" data-v="${tables - 1}">Remove last table</button>
          <button class="btn small" data-act="tables" data-v="${tables + 1}">Add table</button></div>
      </section>
      <div class="qr-grid">${qrCard('Menu', base + '/', '<div class="mute small">Guest picks the table</div>')}${tableCards}</div>
      <section class="card no-print stack"><h2>Payment QR</h2>
        <p class="mute">Your UPI QR picture, shown to customers when they pay. Under 400 KB.</p>
        <div class="row wrap">${qrImage ? `<img class="pay-qr" src="${esc(qrImage)}" alt="Current payment QR"><button class="btn small ghost" data-act="qrRemove">Remove</button>` : ''}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-change="payQr" aria-label="Payment QR picture"></div>
      </section>`;
  }

  // Draws the codes after the page content is in place.
  function mounted() {
    document.querySelectorAll('[data-qr]').forEach(el => {
      if (window.QRCode) new QRCode(el, { text: el.dataset.qr, width: 140, height: 140, correctLevel: QRCode.CorrectLevel.M });
      else el.textContent = el.dataset.qr;
    });
  }

  function upload(input) {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 400000) { input.value = ''; toast('Please use an image under 400 KB'); return; }
    const reader = new FileReader();
    reader.onload = () => { input.blur(); run('setQR', { image: reader.result }, 'Payment QR saved'); };
    reader.readAsDataURL(file);
  }

  Dashboard.add({
    id: 'qr',
    label: 'QR codes',
    render,
    mounted,
    clicks: {
      print: () => window.print(),
      tables: el => run('setting', { key: 'tables', value: el.dataset.v }),
      qrRemove: () => run('qrRemove', {}, 'Payment QR removed'),
    },
    changes: {
      tableLabel: el => run('setTableLabel', { number: el.dataset.v, label: el.value }, 'Saved'),
      payQr: upload,
    },
  });
})();
