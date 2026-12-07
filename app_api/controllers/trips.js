const Trip = require('../models/travlr');

exports.tripsList = async function(req, res, next) {
  try {
    const trips = await Trip.find({}).sort({ code: 1 }).lean().exec();
    res.status(200).json(trips);
  } catch (error) {
    next(error);
  }
};

exports.tripsFindByCode = async function(req, res, next) {
  const tripCode = req.params.tripCode;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(tripCode)) {
    return res.status(400).json({ message: 'Invalid trip code.' });
  }
  try {
    const trips = await Trip.find({ code: tripCode }).lean().exec();
    if (trips.length === 0) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    res.status(200).json(trips[0]);
  } catch (error) {
    next(error);
  }
};
