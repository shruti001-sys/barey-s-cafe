const path = require('path');

const ROOT = path.join(__dirname, '..');

module.exports = {
  PORT: process.env.PORT || 3000,
  PIN: String(process.env.STAFF_PIN || '1234'),
  TIMEZONE: process.env.TIMEZONE || 'Asia/Kolkata',
  DATA_DIR: process.env.DATA_DIR || path.join(ROOT, 'data'),
  PUBLIC_DIR: path.join(ROOT, 'public'),
  TAX: 0.05,
  MAX_TABLES: 60,
  // one stamp per paid bill; GOAL stamps = one free item up to REWARD_MAX rupees
  GOAL: 7,
  REWARD_MAX: 200,
  REWARD_DAYS: 60,
};
