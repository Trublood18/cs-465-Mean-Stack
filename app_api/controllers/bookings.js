const crypto = require('crypto');
const mongoose = require('mongoose');
const Booking = require('../models/booking');
const Trip = require('../models/travlr');
const User = require('../models/user');

exports.create = async function(req, res, next) {
  const { tripCode, partySize, requestId, expectedPriceCents } = req.body || {};
  if (typeof tripCode !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(tripCode) || !Number.isInteger(partySize) || partySize < 1 || partySize > 10 || typeof requestId !== 'string' || !/^[A-Za-z0-9_-]{16,64}$/.test(requestId)) {
    return res.status(400).json({ message: 'Choose a trip, 1–10 travelers, and a valid request ID.' });
  }
  try {
    await Booking.init();
    const prior = await Booking.findOne({ customer: req.auth.id, requestId }).lean();
    if (prior) {
      if (prior.tripCode !== tripCode || prior.partySize !== partySize) return res.status(409).json({ message: 'This request ID was already used for another reservation.' });
      return res.status(200).json(prior);
    }
    const trip = await Trip.findOne({ code: tripCode }).lean();
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    if (new Date(trip.start) <= new Date()) return res.status(409).json({ message: 'This departure is no longer available for booking.' });
    const [whole, fraction = ''] = trip.perPerson.split('.');
    const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    if (!Number.isSafeInteger(cents * partySize)) return res.status(400).json({ message: 'This trip price cannot be booked online.' });
    if (!Number.isSafeInteger(expectedPriceCents) || expectedPriceCents !== cents) return res.status(409).json({ message: 'The trip price changed or was not confirmed. Review the current price before reserving.' });
    const itinerary = trip.itinerary && trip.itinerary.length ? trip.itinerary : [
      { day: 1, title: 'Arrival and resort check-in', details: 'Check in at ' + trip.resort + '. Your reserved package is ' + trip.length + '. Contact Travlr for arrival arrangements.' }
    ];
    const booking = await Booking.create({
      customer: req.auth.id, requestId, confirmation: 'TRV-' + crypto.randomUUID(),
      tripCode, partySize, pricePerPersonCents: cents, totalCents: cents * partySize,
      trip: { name: trip.name, location: trip.location, resort: trip.resort, length: trip.length,
        start: trip.start, description: trip.description, itinerary }
    });
    res.location('/api/customer/bookings/' + booking._id).status(201).json(booking);
  } catch (error) {
    if (error.code === 11000) {
      const prior = await Booking.findOne({ customer: req.auth.id, requestId }).lean().catch(() => null);
      if (prior && prior.tripCode === tripCode && prior.partySize === partySize) return res.status(200).json(prior);
      return res.status(409).json({ message: 'You already have an active reservation for this trip, or this request was already used.' });
    }
    next(error);
  }
};

exports.list = async function(req, res, next) {
  try { res.json(await Booking.find({ customer: req.auth.id }).sort({ createdAt: -1 }).lean()); }
  catch (error) { next(error); }
};

exports.detail = async function(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.bookingId)) return res.status(400).json({ message: 'Invalid reservation ID.' });
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, customer: req.auth.id }).lean();
    if (!booking) return res.status(404).json({ message: 'Reservation not found.' });
    res.json(booking);
  } catch (error) { next(error); }
};

exports.cancel = async function(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.bookingId)) return res.status(400).json({ message: 'Invalid reservation ID.' });
  try {
    const filter = { _id: req.params.bookingId };
    if (req.auth.role === 'customer') filter.customer = req.auth.id;
    const booking = await Booking.findOne(filter);
    if (!booking) return res.status(404).json({ message: 'Reservation not found.' });
    if (booking.status === 'cancelled') return res.json(booking);
    if (booking.trip.start <= new Date()) return res.status(409).json({ message: 'This trip has already departed. Contact Travlr for assistance.' });
    booking.status = 'cancelled'; booking.cancelledAt = new Date();
    await booking.save(); res.json(booking);
  } catch (error) { next(error); }
};

exports.customers = async function(req, res, next) {
  try { res.json(await User.find({ role: 'customer' }).select('_id name email').sort({ name: 1 }).lean()); }
  catch (error) { next(error); }
};

exports.updateCustomer = async function(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.customerId)) return res.status(400).json({ message: 'Invalid customer ID.' });
  const { name, email } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ message: 'Provide a name and valid email.' });
  try {
    const customer = await User.findOneAndUpdate({ _id: req.params.customerId, role: 'customer' }, { $set: { name: name.trim(), email: email.trim().toLowerCase() } }, { new: true, runValidators: true }).select('_id name email').lean();
    if (!customer) return res.status(404).json({ message: 'Customer not found.' });
    res.json(customer);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered.' });
    next(error);
  }
};

exports.adminList = async function(req, res, next) {
  try { res.json(await Booking.find({}).populate('customer', 'name email').sort({ createdAt: -1 }).lean()); }
  catch (error) { next(error); }
};
