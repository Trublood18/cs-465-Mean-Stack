const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const envPath = path.join(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });

const additions = [];
for (const key of ['JWT_SECRET', 'ADMIN_REGISTRATION_KEY']) {
  if (!process.env[key]) {
    process.env[key] = crypto.randomBytes(32).toString('hex');
    additions.push(key + '=' + process.env[key]);
  }
}
if (additions.length) fs.appendFileSync(envPath, '\n' + additions.join('\n') + '\n', { mode: 0o600 });
const db = require('../app_api/models/db');
const User = require('../app_api/models/user');

(async () => {
  await db.connect();
  await User.init();
  // All accounts before customer registration existed were provisioned as administrators.
  await User.collection.updateMany({ role: { $exists: false } }, { $set: { role: 'admin' } });
  const email = (process.env.ADMIN_EMAIL || 'admin@travlr.example').trim().toLowerCase();
  if (await User.exists({ email })) {
    console.log('Admin account already exists for ' + email + '. Its password was preserved.');
    return;
  }
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(18).toString('base64url');
  if (password.length < 12 || Buffer.byteLength(password) > 512) throw new Error('Use a password of 12 or more characters, at most 512 bytes.');
  const user = new User({ name: process.env.ADMIN_NAME || 'Travlr Administrator', email, role: 'admin' });
  await user.setPassword(password);
  await user.save();
  console.log('Admin account created. Save these local login details.');
  console.log('Email: ' + email);
  console.log('Password: ' + password);
})().catch(error => { console.error(error.message); process.exitCode = 1; })
  .finally(() => db.mongoose.disconnect());
