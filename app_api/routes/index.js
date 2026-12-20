const express = require('express');
const router = express.Router();
const trips = require('../controllers/trips');
const authentication = require('../controllers/authentication');
const auth = require('../middleware/auth');
router.post('/register', authentication.register);
router.post('/login', authentication.login);
router.get('/users/me', auth, authentication.currentUser);

router.param('tripCode', function(req, res, next, tripCode) {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(tripCode)) {
    return res.status(400).json({ message: 'Invalid trip code.' });
  }
  next();
});

router.route('/trips').get(trips.tripsList).post(auth, trips.tripsAdd);
router.route('/trips/:tripCode')
  .get(trips.tripsFindByCode)
  .put(auth, trips.tripsUpdate)
  .delete(auth, trips.tripsDelete);

router.use(function(req, res) {
  res.status(404).json({ message: 'API endpoint not found.' });
});

router.use(function(error, req, res, next) {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'A trip with this code already exists.' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError' || error.status === 400) {
    return res.status(400).json({
      message: error.status === 400 && error.type !== 'entity.parse.failed'
        ? error.message : 'Trip data is invalid. Check all required fields, date, and price.'
    });
  }
  console.error('API request failed:', error.message);
  res.status(500).json({ message: 'Unable to process trip data.' });
});

module.exports = router;
