// Restaurant settings.
(function () {
  const FIELDS = [
    ['name', 'Restaurant name'], ['wifiName', 'Wi-Fi name'], ['wifiPass', 'Wi-Fi password'],
    ['googleUrl', 'Google review link'], ['upi', 'UPI ID'], ['upiName', 'Name on UPI'],
    ['ownerPhone', 'Your WhatsApp number (low-stock alerts)'],
  ];

  const render = S => `${pageHead('Settings')}
    <section class="card narrow"><div class="stack">
      ${FIELDS.map(([key, label]) => `<label>${label}<input data-change="setting" data-v="${key}" value="${esc(S.settings[key])}"></label>`).join('')}
      <div class="row wrap"><button class="btn small ghost" data-act="logout">Lock dashboard</button>
        <button class="btn small ghost" data-act="reset">Reset all data</button></div>
    </div></section>`;

  Dashboard.add({
    id: 'settings',
    label: 'Settings',
    render,
    clicks: {
      logout: () => { storage.remove('tabletap.pin', sessionStorage); location.reload(); },
      reset: () => { if (confirm('Delete every order, bill, review and menu change and start over?')) run('reset', {}, 'Data reset'); },
    },
    changes: { setting: el => run('setting', { key: el.dataset.v, value: el.value }, 'Saved') },
  });
})();
