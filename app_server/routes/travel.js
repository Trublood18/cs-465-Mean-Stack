var express = require('express');
var router = express.Router();
var traveler = require('../controllers/travel');

router.get('/', traveler.travel);
const customer = require('../controllers/customer');
router.get('/:tripCode', customer.trip);
router.post('/:tripCode/book', customer.csrf, customer.requireCustomer, customer.book);

module.exports = router;
