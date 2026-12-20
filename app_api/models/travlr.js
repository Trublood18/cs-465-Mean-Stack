const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  code: { type: String, required: true, trim: true, unique: true, match: /^[A-Za-z0-9_-]{1,64}$/ },
  name: { type: String, required: true, trim: true, index: true },
  length: { type: String, required: true, trim: true },
  start: { type: Date, required: true },
  resort: { type: String, required: true, trim: true },
  location: { type: String, trim: true, maxlength: 120, default: '' },
  itinerary: [{ _id: false,
    day: { type: Number, min: 1, max: 90, required: true, validate: Number.isInteger },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    details: { type: String, required: true, trim: true, maxlength: 1000 }
  }],
  perPerson: { type: String, required: true, match: /^\d+(\.\d{1,2})?$/ },
  image: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true }
});

module.exports = mongoose.model('trips', tripSchema);
