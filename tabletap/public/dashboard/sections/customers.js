// Customers: stamp cards, free items and reviews.
(function () {
  let showAll = false;

  function customerRow(c, freeItems) {
    const rewards = c.rewards.filter(r => r.status === 'available' && r.expiresAt > Date.now());
    return `<div class="line"><div class="grow"><b>${esc(c.name || 'Customer')}</b> <span class="mute num">· ${esc(c.phone)}</span>
      <div class="mute small">${c.stamps} of 7 stamps${rewards.length ? ` · ${rewards.length} free item${rewards.length > 1 ? 's' : ''} ready` : ''}</div>
      ${rewards.map(r => `<div class="row wrap reward"><select id="rs-${esc(r.id)}" data-keep>${freeItems.map(i => `<option value="${esc(i.id)}">${esc(i.name)} · ${money(i.price)}</option>`).join('')}</select>
        <button class="btn small" data-act="redeem" data-phone="${esc(c.phone)}" data-v="${esc(r.id)}">Add free item to bill</button></div>`).join('')}
    </div></div>`;
  }

  const reviewRow = r => `<div class="line"><span class="stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</span>
    <div class="grow"><div class="mute small">Table ${pad(r.table)} · ${dateTime(r.t)} · ${r.tags.map(esc).join(', ') || 'No tags'}</div>${esc(r.text)}</div></div>`;

  function render(S) {
    const all = Object.values(S.customers).sort((a, b) => (b.lastVisit || 0) - (a.lastVisit || 0));
    const freeItems = S.menu.filter(i => i.on && i.price <= 200);
    const reviews = [...S.reviews].reverse().slice(0, 20);
    return `${pageHead('Customers')}
      <div class="cols">
        <section class="card"><h2>Stamp cards</h2>
          <p class="mute small">One stamp per paid bill. Every 7 stamps earns a free item worth up to ₹200, valid for 60 days.</p>
          ${all.length ? (showAll ? all : all.slice(0, 10)).map(c => customerRow(c, freeItems)).join('') : emptyNote('No customers yet.')}
          ${all.length > 10 ? `<button class="btn small ghost more" data-act="toggleCustomers">${showAll ? 'Show recent 10 only' : `Show all ${all.length}`}</button>` : ''}</section>
        <section class="card"><h2>Reviews</h2>${reviews.length ? reviews.map(reviewRow).join('') : emptyNote('No reviews yet.')}</section>
      </div>`;
  }

  Dashboard.add({
    id: 'customers',
    label: 'Customers',
    render,
    clicks: {
      redeem: el => run('redeem', { phone: el.dataset.phone, rewardId: el.dataset.v, itemId: $('#rs-' + el.dataset.v).value }, 'Free item added to the open bill'),
      toggleCustomers: () => { showAll = !showAll; Dashboard.redraw(); },
    },
  });
})();
