const crypto = require('crypto');
const passport = require('passport');
const User = require('../models/user');

function credentials(body) {
  return body && typeof body.email === 'string' && typeof body.password === 'string' &&
    body.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) &&
    body.password.length >= 12 && Buffer.byteLength(body.password) <= 512;
}

exports.register = async function(req, res, next) {
  const supplied = Buffer.from(req.get('X-Registration-Key') || '');
  const expected = Buffer.from(process.env.ADMIN_REGISTRATION_KEY || '');
  if (!expected.length || expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    return res.status(403).json({ message: 'An administrator registration key is required.' });
  }
  if (!credentials(req.body) || typeof req.body.name !== 'string' || !req.body.name.trim() || req.body.name.length > 100) {
    return res.status(400).json({ message: 'Provide a name, valid email, and a password of at least 12 characters.' });
  }
  try {
    const user = new User({ email: req.body.email, name: req.body.name, role: 'admin' });
    await User.init();
    await user.setPassword(req.body.password);
    await user.save();
    res.status(201).json({ token: user.generateJWT() });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered.' });
    next(error);
  }
};

exports.login = function(req, res, next) {
  if (!credentials(req.body)) {
    return res.status(400).json({ message: 'Provide a valid email and a password of at least 12 characters.' });
  }
  passport.authenticate('local', { session: false }, (error, user) => {
    if (error) return next(error);
    if (!user || user.role !== 'admin') return res.status(401).json({ message: 'Email or password is incorrect.' });
    res.status(200).json({ token: user.generateJWT() });
  })(req, res, next);
};

exports.currentUser = function(req, res) {
  res.status(200).json(req.auth);
};

exports.customerRegister = async function(req, res, next) {
  if (!credentials(req.body) || typeof req.body.name !== 'string' || !req.body.name.trim() || req.body.name.length > 100) {
    return res.status(400).json({ message: 'Provide a name, valid email, and a password of at least 12 characters.' });
  }
  try {
    const user = new User({ email: req.body.email, name: req.body.name, role: 'customer' });
    await User.init();
    await user.setPassword(req.body.password);
    await user.save();
    res.status(201).json({ token: user.generateJWT() });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered.' });
    next(error);
  }
};

exports.customerLogin = function(req, res, next) {
  if (!credentials(req.body)) return res.status(400).json({ message: 'Enter a valid email and password of at least 12 characters.' });
  passport.authenticate('local', { session: false }, (error, user) => {
    if (error) return next(error);
    if (!user || user.role !== 'customer') return res.status(401).json({ message: 'Email or password is incorrect.' });
    res.status(200).json({ token: user.generateJWT() });
  })(req, res, next);
};
