const crypto = require('crypto');
const createError = require('http-errors');
const cookieOptions = req => ({ httpOnly: true, sameSite: 'lax', secure: req.secure, path: '/', maxAge: 3600000 });

async function api(req, path, method = 'GET', body) {
  const base = process.env.API_BASE_URL || 'http://127.0.0.1:' + req.socket.localPort + '/api';
  const headers = { Accept: 'application/json' };
  if (req.cookies.travlr_customer) headers.Authorization = 'Bearer ' + req.cookies.travlr_customer;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(base.replace(/\/$/, '') + path, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(10000)
  });
  const result = await response.json();
  if (!response.ok) throw createError(response.status, result.message || 'Unable to process this request.');
  return result;
}
exports.api = api;
const money = cents => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
function displayBooking(booking) {
  return { ...booking, total: money(booking.totalCents), unitPrice: money(booking.pricePerPersonCents),
    departure: new Date(booking.trip.start).toLocaleDateString('en-US', { timeZone: 'UTC', dateStyle: 'long' }),
    confirmed: booking.status === 'confirmed',
    schedule: (booking.trip.itinerary || []).map(item => ({ ...item,
      date: new Date(new Date(booking.trip.start).getTime() + (item.day - 1) * 86400000).toLocaleDateString('en-US', { timeZone: 'UTC', dateStyle: 'medium' }) }))
  };
}
function returnTo(value) {
  return typeof value === 'string' && /^\/travel\/[A-Za-z0-9_-]{1,64}$/.test(value) ? value : '/account/itineraries';
}

exports.middleware = async function(req, res, next) {
  if (req.path !== '/' && !/^\/(travel|account)(\/|$)/.test(req.path)) return next();
  res.locals.customer = null;
  res.set('Cache-Control', 'no-store');
  res.locals.csrf = req.signedCookies.travlr_csrf || crypto.randomBytes(32).toString('hex');
  if (!req.signedCookies.travlr_csrf) res.cookie('travlr_csrf', res.locals.csrf, { ...cookieOptions(req), signed: true });
  if (req.cookies.travlr_customer) {
    try { res.locals.customer = await api(req, '/customer/me'); }
    catch (error) {
      if (error.status === 401 || error.status === 403) res.clearCookie('travlr_customer', { path: '/' });
      else return next(createError(502, 'The account service is unavailable. Please try again.'));
    }
  }
  next();
};

exports.csrf = function(req, res, next) {
  const expected = Buffer.from(req.signedCookies.travlr_csrf || '');
  const supplied = Buffer.from(typeof req.body._csrf === 'string' ? req.body._csrf : '');
  if (!expected.length || expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return next(createError(403, 'This form has expired. Refresh the page and try again.'));
  next();
};
exports.requireCustomer = function(req, res, next) {
  if (!res.locals.customer) return res.redirect('/account/login');
  next();
};

exports.authPage = registering => (req, res) => {
  res.render('customer-auth', { title: registering ? 'Create account | Travlr' : 'Sign in | Travlr', registering, returnTo: returnTo(req.query.next) });
};
exports.authenticate = registering => async function(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const result = await api(req, '/customer/' + (registering ? 'register' : 'login'), 'POST', { name, email, password });
    res.cookie('travlr_customer', result.token, cookieOptions(req));
    res.redirect(303, returnTo(req.body.returnTo));
  } catch (error) {
    if (error.status && error.status < 500) return res.status(error.status).render('customer-auth', {
      title: 'Your account | Travlr', registering, error: error.message,
      email: typeof req.body.email === 'string' ? req.body.email : '', name: typeof req.body.name === 'string' ? req.body.name : '', returnTo: returnTo(req.body.returnTo)
    });
    next(createError(502, 'The account service is unavailable. Please try again.'));
  }
};
exports.logout = (req, res) => { res.clearCookie('travlr_customer', { path: '/' }); res.redirect(303, '/travel'); };

exports.trip = async function(req, res, next) {
  try {
    const trip = await api(req, '/trips/' + encodeURIComponent(req.params.tripCode));
    res.render('trip-detail', { title: trip.name + ' | Travlr', trip, isTravel: true,
      departure: new Date(trip.start).toLocaleDateString('en-US', { timeZone: 'UTC', dateStyle: 'long' }),
      price: money(Math.round(Number(trip.perPerson) * 100)), bookable: new Date(trip.start) > new Date(),
      priceCents: Math.round(Number(trip.perPerson) * 100),
      requestId: crypto.randomUUID(), nextTrip: '/travel/' + trip.code, error: res.locals.bookingError
    });
  } catch (error) { next(error.status ? error : createError(502, 'The trip service is unavailable.')); }
};
exports.book = async function(req, res, next) {
  try {
    const booking = await api(req, '/customer/bookings', 'POST', {
      tripCode: req.params.tripCode, partySize: Number(req.body.partySize), requestId: req.body.requestId,
      expectedPriceCents: Number(req.body.expectedPriceCents)
    });
    res.redirect(303, '/account/itineraries/' + booking._id);
  } catch (error) {
    if (error.status && error.status < 500) {
      res.status(error.status);res.locals.bookingError = error.message;
      return exports.trip(req, res, next);
    }
    next(createError(502, 'We could not confirm the reservation. View My trips before retrying.'));
  }
};
exports.itineraries = async function(req, res, next) {
  try {
    const bookings = await api(req, '/customer/bookings');
    res.render('itineraries', { title: 'My trips | Travlr', bookings: bookings.map(displayBooking) });
  } catch (error) { next(error.status ? error : createError(502, 'The itinerary service is unavailable.')); }
};
exports.itinerary = async function(req, res, next) {
  try {
    const booking = await api(req, '/customer/bookings/' + encodeURIComponent(req.params.bookingId));
    res.render('itinerary', { title: 'Your itinerary | Travlr', booking: displayBooking(booking), error: res.locals.cancelError });
  } catch (error) { next(error.status ? error : createError(502, 'The itinerary service is unavailable.')); }
};
exports.cancel = async function(req, res, next) {
  if (req.body.confirm !== 'yes') {
    res.status(400);res.locals.cancelError = 'Select the confirmation checkbox to cancel this reservation.';
    return exports.itinerary(req, res, next);
  }
  try {
    await api(req, '/customer/bookings/' + encodeURIComponent(req.params.bookingId) + '/cancel', 'PUT', {});
    res.redirect(303, '/account/itineraries/' + encodeURIComponent(req.params.bookingId));
  } catch (error) { next(error.status ? error : createError(502, 'The reservation service is unavailable.')); }
};
