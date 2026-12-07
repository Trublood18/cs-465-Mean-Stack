const createError = require('http-errors');

exports.travel = async function(req, res, next) {
  try {
    const apiBase = process.env.API_BASE_URL ||
      'http://127.0.0.1:' + req.socket.localPort + '/api';
    const response = await fetch(apiBase.replace(/\/$/, '') + '/trips', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      throw createError(502, 'The trip service is unavailable. Please try again later.');
    }
    const trips = await response.json();
    if (!Array.isArray(trips)) {
      throw createError(502, 'The trip service returned an invalid response.');
    }
    res.render('travel', {
      title: 'Travel | Travlr Getaways',
      isTravel: true,
      trips: trips
    });
  } catch (error) {
    next(createError(502, error.expose ? error.message :
      'The trip service is unavailable. Please try again later.'));
  }
};
