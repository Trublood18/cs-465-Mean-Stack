const express = require('express');
const router = express.Router();
const trips = require('../controllers/trips');
const authentication = require('../controllers/authentication');
const auth = require('../middleware/auth');
const bookings = require('../controllers/bookings');
router.post('/customer/register', authentication.customerRegister);
router.post('/customer/login', authentication.customerLogin);
router.get('/customer/me', auth.customer, authentication.currentUser);
router.route('/customer/bookings').get(auth.customer, bookings.list).post(auth.customer, bookings.create);
router.get('/customer/bookings/:bookingId', auth.customer, bookings.detail);
router.put('/customer/bookings/:bookingId/cancel', auth.customer, bookings.cancel);
router.get('/admin/customers', auth, bookings.customers);
router.put('/admin/customers/:customerId', auth, bookings.updateCustomer);
router.get('/admin/bookings', auth, bookings.adminList);
router.put('/admin/bookings/:bookingId/cancel', auth, bookings.cancel);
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
    return res.status(409).json({ message: 'A record with these details already exists.' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError' || error.status === 400) {
    return res.status(400).json({
      message: error.status === 400 && error.type !== 'entity.parse.failed'
        ? error.message : 'Request data is invalid. Check required fields and values.'
    });
  }
  console.error('API request failed:', error.message);
  res.status(500).json({ message: 'Unable to process this request.' });
});

module.exports = router;
