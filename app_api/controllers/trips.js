const Trip = require('../models/travlr');

const fields = ['code', 'name', 'length', 'start', 'resort', 'perPerson', 'image', 'description'];

function tripData(body) {
  if (!body || fields.some(field => typeof body[field] !== 'string' || !body[field].trim())) {
    const error = new Error('All trip fields are required and must be text values.');
    error.status = 400;
    throw error;
  }
  return Object.fromEntries(fields.map(field => [field, body[field].trim()]));
}

exports.tripsList = async function(req, res, next) {
  try {
    res.status(200).json(await Trip.find({}).sort({ code: 1 }).lean().exec());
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
