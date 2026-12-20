const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true, index: true },
  requestId: { type: String, required: true, maxlength: 64 },
  confirmation: { type: String, required: true, unique: true },
  tripCode: { type: String, required: true },
  partySize: { type: Number, min: 1, max: 10, required: true, validate: Number.isInteger },
  pricePerPersonCents: { type: Number, min: 0, required: true, validate: Number.isSafeInteger },
  totalCents: { type: Number, min: 0, required: true, validate: Number.isSafeInteger },
  currency: { type: String, enum: ['USD'], default: 'USD' },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  cancelledAt: Date,
  trip: {
    name: { type: String, required: true }, location: String, resort: String,
    length: String, start: { type: Date, required: true }, description: String,
    itinerary: [{ _id: false, day: Number, title: String, details: String }]
  }
}, { timestamps: true });

bookingSchema.index({ customer: 1, requestId: 1 }, { unique: true });
bookingSchema.index({ customer: 1, tripCode: 1 }, {
  unique: true, partialFilterExpression: { status: 'confirmed' }
});
module.exports = mongoose.model('bookings', bookingSchema);
