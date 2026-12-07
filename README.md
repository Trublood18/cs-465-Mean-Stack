# Travlr Getaways

Requires Node.js 20 and a running MongoDB server.

From the website folder, run:

    npm install
    npm run seed
    npm start

Open http://localhost:3000/travel. The page retrieves trips through the REST API, which queries MongoDB.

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

Module Five routes:

    GET /api/trips
    GET /api/trips/:tripCode

The collection response is a JSON array. A matching trip response is a JSON
object. Invalid codes return 400, missing trips or endpoints return 404,
and database failures return 500 with a JSON message. Express accepts /API
as well as /api. Trip image links demonstrate individual-trip API requests.

Database models and seeding are in app_api/models. Set API_BASE_URL to a
different API base URL if needed. Otherwise the website uses the same local
server port. An unavailable upstream API produces an HTML error with 502.
An empty collection displays a no-trips message.

Import postman/Travlr-Module5.postman_collection.json into Postman and set
the collection variable baseUrl to the server URL. With the supplied seed
data loaded, run all six requests. The collection checks HTTP codes,
JSON content types, collection data, and individual trip filtering.

Verification on December 6, 2026 used Newman's Postman collection runner:
six requests and 18 assertions passed. Additional integration checks passed
for empty data, database errors (500), upstream failures (502), malformed
parameters (400), and website rendering from API data.
