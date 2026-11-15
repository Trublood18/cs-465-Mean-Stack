var express = require('express');
var router = express.Router();
var traveler = require('../controllers/travel');

router.get('/', traveler.travel);

module.exports = router;
