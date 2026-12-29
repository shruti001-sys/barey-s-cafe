// Single entry point for every change to the data.
const store = require('../store');
const { fail } = require('../util');
const guest = require('./guest');
const staffActions = {
  ...require('./orders'),
  ...require('./menu'),
  ...require('./inventory'),
  ...require('./settings'),
};

function act(body, isStaff) {
  const { type } = body;
  const own = (map) => Object.prototype.hasOwnProperty.call(map, type) && map[type];
  const handler = own(guest) || (isStaff ? own(staffActions) || fail(400, 'Unknown action') : fail(401, 'Staff PIN required'));
  handler(body);
  store.save();
}

module.exports = act;
