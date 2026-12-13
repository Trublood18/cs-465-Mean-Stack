# Travlr Getaways Module Six

The public Express website runs on port 3000. The Angular admin SPA runs
on port 4200 and proxies /api requests to Express. Both use the same MongoDB
travlr database and trips collection.

## Run the application

Start MongoDB locally at mongodb://127.0.0.1:27017, then run these commands
from the website root:

    npm install
    npm run seed
    npm start

In a second terminal, from the website root:

    cd app_admin
    npm install
    npm start

Open http://127.0.0.1:4200 for administration.
Open http://127.0.0.1:3000/travel for the public website.

The Angular app uses version 17 to match the course guide and supports the
installed Node.js 20.16 runtime. The Bootstrap stylesheet is installed locally.

## Admin features

The trip-listing component retrieves records through TripDataService and
passes each trip to the reusable trip-card component. A shared reactive
trip-form component supports /add-trip and /edit-trip/:tripCode.
The data service uses Angular HttpClient for GET, POST, PUT, and DELETE.

The add form validates all eight fields. The edit form loads the saved trip
and preserves its code. Saves return to the cards with confirmation.
Deletion requires an inline confirmation. Failed requests show an error.

The image selector offers the three supplied reef images. Images are copied
into app_admin/src/assets/images. Global styles live in src/assets/css.

## REST endpoints

    GET    /api/trips
    GET    /api/trips/:tripCode
    POST   /api/trips
    PUT    /api/trips/:tripCode
    DELETE /api/trips/:tripCode

POST and PUT accept code, name, length, start, resort, perPerson, image,
and description as text fields. Use an ISO date string for start and a
nonnegative decimal string for perPerson. PUT supplies all eight fields.
The URL tripCode must match the body code. Extra body properties are ignored.

GET returns 200, POST returns 201 with the saved object and Location header,
PUT returns 200 with the updated object, and DELETE returns 204 with no body.
Errors return JSON with 400 for invalid input, 404 for missing trips, 409 for
duplicate codes, and 500 for unexpected database errors.

Models, connection, and seeding live in app_api/models. Set MONGODB_URI to use
another database connection, or DB_HOST to change the default host.
The website supports API_BASE_URL for a different API base URL.
Adjust app_admin/proxy.conf.json if Express runs on another port.

## Sample data and testing

data/trips.json includes four fictional trips, including the browser-added
Grinnell Reef Adventure package. Its final values match the update screenshot.
npm run seed validates input first and upserts by code without deleting other
records. MongoDB data files and node_modules are excluded from the source ZIP.

Import postman/Travlr-Module6.postman_collection.json into Postman. Set
baseUrl to http://localhost:3000 and run the collection. It creates and removes
a temporary POSTMAN6TEST record. Use that code only for this collection.

Verification on December 13, 2026:
- Angular production build completed.
- Newman's Postman collection runner passed 17 requests and 22 assertions.
- Browser tests passed required-field and duplicate-code validation, add,
  edit, save, delete cancellation, and confirmed deletion.
- Added and updated trip values were verified in MongoDB and /travel.
- The three submission screenshots show the added trip cards, edit form,
  and saved update. The temporary browser deletion-test record was removed.

Build the Angular production bundle from app_admin with npm run build.
