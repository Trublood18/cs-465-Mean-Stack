var fs = require('fs');
var path = require('path');

exports.travel = function(req, res) {
  var tripsPath = path.join(__dirname, '..', '..', 'data', 'trips.json');
  var trips = JSON.parse(fs.readFileSync(tripsPath, 'utf8'));

  res.render('travel', {
    title: 'Travel | Travlr Getaways',
    isTravel: true,
    trips: trips
  });
};
