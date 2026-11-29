const Trip = require('../models/travlr');

exports.travel = async function(req, res, next) {
  try {
    const trips = await Trip.find({}).sort({ code: 1 }).lean().exec();
    res.render('travel', {
      title: 'Travel | Travlr Getaways',
      isTravel: true,
      trips: trips
    });
  } catch (error) {
    next(error);
  }
};
