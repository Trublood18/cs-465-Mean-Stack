const mongoose = require('mongoose');
const crypto = require('crypto');
const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const deriveKey = promisify(crypto.scrypt);

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true,
    maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  role: { type: String, enum: ['admin', 'customer'], default: 'customer', required: true },
  hash: { type: String, required: true, select: false },
  salt: { type: String, required: true, select: false }
});

userSchema.methods.setPassword = async function(password) {
  this.salt = crypto.randomBytes(16).toString('hex');
  this.hash = (await deriveKey(password, this.salt, 64)).toString('hex');
};

userSchema.methods.validPassword = async function(password) {
  const candidate = await deriveKey(password, this.salt, 64);
  const stored = Buffer.from(this.hash, 'hex');
  return stored.length === candidate.length && crypto.timingSafeEqual(stored, candidate);
};

userSchema.methods.generateJWT = function() {
  return jwt.sign({ email: this.email, name: this.name }, process.env.JWT_SECRET, {
    algorithm: 'HS256', expiresIn: '1h', subject: String(this._id),
    issuer: 'travlr-api', audience: this.role === 'admin' ? 'travlr-admin' : 'travlr-customer'
  });
};

module.exports = mongoose.model('users', userSchema);
