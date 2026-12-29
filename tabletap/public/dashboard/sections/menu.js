// Menu: add, edit and delete items, set prices, stock and availability.
(function () {
  let editing = null; // id of the item being edited

  const FIELDS = [
    ['name', 'Name', 'text', 'Masala Dosa'],
    ['price', 'Price (Rs)', 'number', '150'],
    ['cat', 'Category', 'text', 'Desserts'],
    ['desc', 'Short description', 'text', 'Crisp, with chutney'],
    ['emoji', 'Icon (one emoji)', 'text', '🍽️'],
    ['img', 'Photo link (optional)', 'text', '/images/menu/dosa.jpg'],
  ];

  const fields = (prefix, item = {}) => FIELDS.map(([key, label, type, hint]) =>
    `<label>${label}<input id="${prefix}-${key}" data-keep type="${type}" ${type === 'number' ? 'min="0" step="any"' : ''}
      ${key === 'cat' ? 'list="cats"' : ''} value="${esc(item[key])}" placeholder="${hint}" ${key === 'name' || key === 'price' ? 'required' : ''}></label>`).join('');
  const readFields = prefix => Object.fromEntries(FIELDS.map(([key]) => [key, $(`#${prefix}-${key}`).value.trim()]));

  const editForm = item => `<form id="editForm" class="edit-form">${fields('e-' + item.id, item)}
    <div class="row"><button class="btn small" type="submit">Save</button><button class="btn small ghost" type="button" data-act="cancelEdit">Cancel</button></div></form>`;

  function itemRow(item) {
    if (item.id === editing) return editForm(item);
    const id = esc(item.id);
    const low = item.stock != null && item.stock <= 5;
    return `<div class="line">
      <span class="icon">${esc(item.emoji)}</span>
      <div class="grow"><b>${esc(item.name)}</b> ${low ? '<span class="pill warn">Low</span>' : ''}
        <div class="mute small">${money(item.price)}${item.desc ? ' · ' + esc(item.desc) : ''}</div></div>
      <div class="row stepper">
        <button class="btn small ghost" data-act="restock" data-v="${id}" data-d="-1" aria-label="Take one off">−</button>
        <input type="number" min="0" data-change="stock" data-v="${id}" value="${item.stock ?? ''}" placeholder="—" aria-label="Stock of ${esc(item.name)}">
        <button class="btn small ghost" data-act="restock" data-v="${id}" data-d="1" aria-label="Add one">+</button>
      </div>
      <button class="switch ${item.on ? 'on' : ''}" data-act="toggle" data-v="${id}" role="switch" aria-checked="${item.on}" aria-label="${esc(item.name)} available"></button>
      <button class="btn small ghost" data-act="edit" data-v="${id}">Edit</button>
      <button class="btn small ghost" data-act="del" data-v="${id}" aria-label="Delete ${esc(item.name)}">✕</button>
    </div>`;
  }

  function render(S) {
    const categories = [...new Set(S.menu.map(i => i.cat))];
    return `${pageHead('Menu')}
      <p class="mute">Changes show on customers' phones at once. Leave stock empty to not track it.</p>
      <datalist id="cats">${categories.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
      <div class="cols wide-left">
        <section class="card">${categories.map(c => `<h2>${esc(c)}</h2>${S.menu.filter(i => i.cat === c).map(itemRow).join('')}`).join('') || emptyNote('The menu is empty.')}</section>
        <section class="card"><h2>Add item</h2><form id="addForm" class="stack">${fields('n')}<button class="btn" type="submit">Add item</button></form></section>
      </div>`;
  }

  async function add() {
    const item = readFields('n');
    if (!(await run('addItem', item, 'Added ' + item.name))) return;
    FIELDS.forEach(([key]) => { $('#n-' + key).value = ''; });
    document.activeElement.blur();
  }

  async function save() {
    const data = { id: editing, ...readFields('e-' + editing) };
    const id = editing;
    editing = null;
    document.activeElement.blur();
    if (!(await run('editItem', data, 'Saved'))) { editing = id; Dashboard.redraw(); }
  }

  Dashboard.add({
    id: 'menu',
    label: 'Menu',
    render,
    clicks: {
      edit: el => { editing = el.dataset.v; Dashboard.redraw(); },
      cancelEdit: () => { editing = null; Dashboard.redraw(); },
      toggle: el => run('toggle', { id: el.dataset.v }),
      del: el => { if (confirm('Delete this item from the menu?')) run('del', { id: el.dataset.v }, 'Item deleted'); },
      restock: el => run('restock', { id: el.dataset.v, delta: +el.dataset.d }),
    },
    changes: { stock: el => run('setStock', { id: el.dataset.v, stock: el.value }) },
    submits: { addForm: add, editForm: save },
  });
})();
