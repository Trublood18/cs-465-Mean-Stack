const Trip = require('../models/travlr');

const fields = ['code', 'name', 'length', 'start', 'resort', 'perPerson', 'image', 'description'];

function tripData(body) {
  if (!body || fields.some(field => typeof body[field] !== 'string' || !body[field].trim())) {
    const error = new Error('All trip fields are required and must be text values.');
    error.status = 400;
    throw error;
  }
  const data = Object.fromEntries(fields.map(field => [field, body[field].trim()]));
  if (body.location !== undefined) {
    if (typeof body.location !== 'string' || body.location.length > 120) throw Object.assign(new Error('Location must be at most 120 characters.'), { status: 400 });
    data.location = body.location.trim();
  }
  if (body.itinerary !== undefined) {
    if (!Array.isArray(body.itinerary) || body.itinerary.length > 90 || body.itinerary.some(item => !item || !Number.isInteger(item.day) || typeof item.title !== 'string' || typeof item.details !== 'string')) {
      throw Object.assign(new Error('Itinerary must contain valid days, titles, and details.'), { status: 400 });
    }
    data.itinerary = body.itinerary.map(({ day, title, details }) => ({ day, title, details }));
  }
  return data;
}

exports.tripsList = async function(req, res, next) {
  try {
    const { location, minPrice, maxPrice } = req.query;
    if ((location !== undefined && (typeof location !== 'string' || location.length > 120)) ||
        [minPrice, maxPrice].some(value => value !== undefined && (typeof value !== 'string' || !/^\d{1,7}(\.\d{1,2})?$/.test(value)))) {
      return res.status(400).json({ message: 'Use a location and nonnegative prices with up to two decimal places.' });
    }
    if (minPrice !== undefined && maxPrice !== undefined && Number(minPrice) > Number(maxPrice)) return res.status(400).json({ message: 'Minimum price cannot exceed maximum price.' });
    const filter = {};
    if (location && location.trim()) filter.location = { $regex: location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const price = { $convert: { input: '$perPerson', to: 'double', onError: -1, onNull: -1 } };
    const bounds = [];
    if (minPrice !== undefined) bounds.push({ $gte: [price, Number(minPrice)] });
    if (maxPrice !== undefined) bounds.push({ $lte: [price, Number(maxPrice)] });
    if (bounds.length) filter.$expr = { $and: bounds };
    res.status(200).json(await Trip.find(filter).sort({ code: 1 }).lean().exec());
  } catch (error) {
    next(error);
  }
};

exports.tripsFindByCode = async function(req, res, next) {
  try {
    const trip = await Trip.findOne({ code: req.params.tripCode }).lean().exec();
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    res.status(200).json(trip);
  } catch (error) {
    next(error);
  }
};

exports.tripsAdd = async function(req, res, next) {
  try {
    const trip = await Trip.create(tripData(req.body));
    res.location('/api/trips/' + encodeURIComponent(trip.code)).status(201).json(trip);
  } catch (error) {
    next(error);
  }
};

exports.tripsUpdate = async function(req, res, next) {
  try {
    const data = tripData(req.body);
    if (data.code !== req.params.tripCode) {
      return res.status(400).json({ message: 'Trip code cannot be changed.' });
    }
    const trip = await Trip.findOneAndUpdate({ code: req.params.tripCode }, {
      $set: data
    }, { new: true, runValidators: true }).exec();
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    res.status(200).json(trip);
  } catch (error) {
    next(error);
  }
};

exports.tripsDelete = async function(req, res, next) {
  try {
    const trip = await Trip.findOneAndDelete({ code: req.params.tripCode }).exec();
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
