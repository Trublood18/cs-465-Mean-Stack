const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/user');

function authorize(role) { return async function(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '');
  if (!match) return res.status(401).json({ message: 'Please log in to continue.' });
  let payload;
  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256'], issuer: 'travlr-api', audience: role === 'admin' ? 'travlr-admin' : 'travlr-customer'
    });
    if (!mongoose.isValidObjectId(payload.sub)) throw new Error('Invalid subject');
  } catch (error) {
    return res.status(401).json({ message: 'Your login has expired or is invalid. Please log in again.' });
  }
  try {
    const user = await User.findById(payload.sub).lean();
    if (!user) return res.status(401).json({ message: 'Please log in again.' });
    if (user.role !== role) return res.status(403).json({ message: 'This account cannot access this service.' });
    req.auth = { id: String(user._id), email: user.email, name: user.name, role: user.role };
    next();
  } catch (error) {
    next(error);
  }
}; }
module.exports = authorize('admin');
module.exports.customer = authorize('customer');
