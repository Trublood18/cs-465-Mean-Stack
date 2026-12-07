const express = require('express');
const router = express.Router();
const trips = require('../controllers/trips');

router.get('/trips', trips.tripsList);
router.get('/trips/:tripCode', trips.tripsFindByCode);

router.use(function(req, res) {
  res.status(404).json({ message: 'API endpoint not found.' });
});

router.use(function(error, req, res, next) {
  console.error('API request failed:', error.message);
  const status = error.status === 400 ? 400 : 500;
  res.status(status).json({
    message: status === 400 ? 'Invalid API request.' : 'Unable to retrieve trip data.'
  });
});

module.exports = router;
