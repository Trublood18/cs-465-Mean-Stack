const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/user');

module.exports = async function(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '');
  if (!match) return res.status(401).json({ message: 'Please log in to continue.' });
  let payload;
  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256'], issuer: 'travlr-api', audience: 'travlr-admin'
    });
    if (!mongoose.isValidObjectId(payload.sub)) throw new Error('Invalid subject');
  } catch (error) {
    return res.status(401).json({ message: 'Your login has expired or is invalid. Please log in again.' });
  }
  try {
    const user = await User.findById(payload.sub).lean();
    if (!user) return res.status(401).json({ message: 'Please log in again.' });
    req.auth = { id: String(user._id), email: user.email, name: user.name };
    next();
  } catch (error) {
    next(error);
  }
};
