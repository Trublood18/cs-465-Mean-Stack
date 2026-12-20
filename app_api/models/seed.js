const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const db = require('./db');
const Trip = require('./travlr');

async function seed() {
  try {
    const trips = JSON.parse(fs.readFileSync(
      path.join(__dirname, '..', '..', 'data', 'trips.json'), 'utf8'
    ));
    if (!Array.isArray(trips) || trips.length === 0) {
      throw new Error('Seed data must contain trips.');
    }
    const codes = new Set();
    for (const trip of trips) {
      await new Trip(trip).validate();
      if (codes.has(trip.code)) {
        throw new Error('Duplicate seed trip code: ' + trip.code);
      }
      codes.add(trip.code);
    }
    await db.connect();
    await Trip.init();
    for (const trip of trips) {
      await Trip.updateOne({ code: trip.code }, { $set: trip }, {
        upsert: true,
        runValidators: true
      });
    }
    console.log('Seeded ' + trips.length + ' trips into travlr.trips.');
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await db.mongoose.disconnect();
  }
}

seed();
