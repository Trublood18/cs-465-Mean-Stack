# Travlr Getaways

Requires Node.js 20 and a running MongoDB server.

From the website folder, run:

    npm install
    npm run seed
    npm start

Open http://localhost:3000/travel. The page reads trips from MongoDB.

The default database is mongodb://127.0.0.1/travlr. Set MONGODB_URI to
use another connection string, or DB_HOST to change the default host.
MongoDB must be running before seeding or viewing the travel page.

The sample data is in data/trips.json. Trip codes, dates, resorts, durations,
and prices are fictional coursework data. The seed command validates all
sample records first, then inserts or updates them by code. It preserves
other records and can be rerun after a partial failure.

Inspect the loaded collection with MongoDB Compass at the database URI
above, or use MongoDB Shell:

    mongosh "mongodb://127.0.0.1/travlr" --eval "db.trips.find().toArray()"

The collection is trips. All eight schema fields are required. Trip code
has a unique index, name has an index, and start is stored as a BSON date.
