const createError = require('http-errors');

exports.travel = async function(req, res, next) {
  try {
    const apiBase = process.env.API_BASE_URL ||
      'http://127.0.0.1:' + req.socket.localPort + '/api';
    const search = new URLSearchParams();
    for (const key of ['location', 'minPrice', 'maxPrice']) {
      if (req.query[key] !== undefined && typeof req.query[key] !== 'string') throw createError(400, 'Invalid search filters.');
      if (typeof req.query[key] === 'string' && req.query[key].trim()) search.set(key, req.query[key].trim());
    }
    const response = await fetch(apiBase.replace(/\/$/, '') + '/trips?' + search, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      if (response.status === 400) {
        const result = await response.json();
        return res.status(400).render('travel', { title: 'Travel | Travlr', isTravel: true, error: result.message, filters: Object.fromEntries(search) });
      }
      throw createError(502, 'The trip service is unavailable. Please try again later.');
    }
    const trips = await response.json();
    if (!Array.isArray(trips)) {
      throw createError(502, 'The trip service returned an invalid response.');
    }
    res.render('travel', {
      title: 'Travel | Travlr Getaways',
      isTravel: true,
      filters: Object.fromEntries(search),
      trips: trips.map(trip => ({ ...trip, price: Number(trip.perPerson).toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
        departure: new Date(trip.start).toLocaleDateString('en-US', { timeZone: 'UTC', dateStyle: 'medium' }) }))
    });
  } catch (error) {
    next(createError(error.status === 400 ? 400 : 502, error.expose ? error.message :
      'The trip service is unavailable. Please try again later.'));
  }
};
