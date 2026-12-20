# Travlr Getaways Final Project

Author: Travise Grinnell

The MEAN application includes a public Express/HBS customer website, an Angular
administrator SPA, an Express REST API, and Mongoose models for MongoDB.

## Start the application

Use Node.js 20 and MongoDB. Start MongoDB at mongodb://127.0.0.1:27017.
From the website root:

    npm install
    npm run setup-auth
    npm run seed
    npm start

setup-auth generates local JWT and administrator-registration secrets in .env.
On a fresh database, it creates admin@travlr.example with a random password
printed once in the terminal. Save those login details. To create a named
administrator, set ADMIN_EMAIL, ADMIN_NAME, and ADMIN_PASSWORD before setup.
Existing accounts retain their passwords.

When upgrading from Module Seven, run setup-auth before starting Express.
It migrates accounts without a role to admin: every account in that older
version was an administrator. New public registrations always have the
customer role; clients cannot set or change that role.

In a second terminal:

    cd app_admin
    npm install
    npm start

Customer website: http://127.0.0.1:3000/travel
Administrator SPA: http://127.0.0.1:4200
Production build: run npm run build inside app_admin.

## Customer features

- Search trips by case-insensitive location and minimum/maximum USD price.
  Filters combine and include the exact price boundaries; invalid ranges
  return a useful error and unmatched searches show an empty result.
- Open a trip to review its destination, departure date, resort, duration,
  price, and itinerary activities.
- Register at /account/register or sign in at /account/login. Passwords require
  at least 12 characters and at most 512 UTF-8 bytes. Email addresses are unique.
- Reserve a future departure for 1–10 travelers. The page displays a calculated
  total before confirmation; the API verifies the quoted unit price and
  computes the final total from stored trip pricing in integer cents.
- View reservations at /account/itineraries and open their dated itineraries.
  A booking stores its confirmation number, party size, total, and trip
  snapshot, so later catalog edits or deletion do not rewrite travel history.
- Cancel a reservation before departure using the confirmation checkbox.
  Cancelled itineraries remain accessible. A customer cannot read or cancel
  another customer's reservation.

These are travel-agency reservations stored in MongoDB. No online payment,
external hotel/airline inventory, or email delivery is involved. The sample
packages and schedules are fictional. One active reservation per customer and
trip is allowed; additional travelers belong in that reservation. A cancelled
trip can be booked again with a new request ID.

## Administrator features

After login, the Angular SPA supports trip CRUD, destination editing, and
itinerary activity editing with reusable cards and reactive forms. The
Customers and reservations page lists customers, edits their name and email,
reviews reservation totals and statuses, and cancels future reservations after
confirmation. Contact editing cannot grant privileges or alter passwords.

## Architecture and authentication

app_server contains public MVC routes, controllers, HBS views, and partials.
public contains shared static images, CSS, and the booking-total script.
app_api contains REST routes, controllers, models, and authentication middleware.
app_admin/src/app contains Angular components, typed data, and services.

Trip stores the package fields plus location and an itinerary array of
{day, title, details}. User stores identity, role, salt, and password hash.
Booking stores customer reference, unique request ID, confirmation number,
status, monetary amounts in cents, and a snapshot of the trip and activities.
Unique indexes prevent duplicate confirmed reservations and repeated requests.
Repeated identical submissions return the existing reservation rather than
creating a second one; reusing a request ID for different details returns 409.

Passport Local checks salted scrypt password hashes. jsonwebtoken signs one-hour
JWTs with separate admin/customer audiences; middleware also verifies the user's
current database role. Administrative methods require administrator tokens.
Private X-Registration-Key is required for administrator registration.

The Angular admin stores its token in sessionStorage and sends bearer headers.
The public website uses an HttpOnly, SameSite=Lax authentication cookie and
signed-cookie CSRF tokens on every state-changing HTML form. Public controllers
call the API on the customer's behalf. Customer account pages use no-store
caching. Sign out clears browser credentials; issued tokens expire after one
hour. Use HTTPS for deployment so authentication cookies are marked Secure.

.env.example lists local configuration. MONGODB_URI overrides the connection;
API_BASE_URL overrides the public controller's API address. Set
app_admin/proxy.conf.json to match the Express port. .env, installed
dependencies, database files, and build caches are excluded from the ZIP.

## REST endpoints

Public:

    GET  /api/trips?location=Belize&minPrice=1000&maxPrice=1500
    GET  /api/trips/:tripCode
    POST /api/customer/register
    POST /api/customer/login
    POST /api/login
    POST /api/register                    (private registration key)

Customer bearer token:

    GET  /api/customer/me
    GET  /api/customer/bookings
    POST /api/customer/bookings
    GET  /api/customer/bookings/:bookingId
    PUT  /api/customer/bookings/:bookingId/cancel

Administrator bearer token:

    GET    /api/users/me
    POST   /api/trips
    PUT    /api/trips/:tripCode
    DELETE /api/trips/:tripCode
    GET    /api/admin/customers
    PUT    /api/admin/customers/:customerId
    GET    /api/admin/bookings
    PUT    /api/admin/bookings/:bookingId/cancel

Trip POST/PUT requires code, name, length, start (ISO date), resort, perPerson
(decimal string), image, and description. location and itinerary extend that
contract; omitted extensions are preserved on updates for older clients.
The Angular form requires a location and at least one activity.

Booking POST body: tripCode (string), partySize (integer), expectedPriceCents
(integer from the displayed price), requestId (16–64 letters/numbers/hyphens/
underscores, such as a UUID). The server ignores client totals and identity.
Customer contact PUT accepts only name and email.

Responses: GET/PUT 200, creation 201, deletion 204. Validation errors use 400,
invalid authentication 401, prohibited operations/CSRF 403, missing records
404, conflicting prices/duplicates/unavailable departures 409, and unexpected
server failures 500. Public service outages return 502.

## Sample data and testing

data/trips.json contains four trips with locations and dated activity schedules.
npm run seed validates and upserts by trip code without deleting other trips.
Customer accounts and reservations are created through the UI or test API;
credentials and database exports are not included in the source ZIP.

Import postman/Travlr-Final.postman_collection.json and the Module Seven
collection into Postman. Set baseUrl to http://localhost:3000 and set an
environment variable registrationKey to ADMIN_REGISTRATION_KEY from local .env.
Run each full collection. The final collection creates unique mock accounts,
a temporary catalog trip, and cancelled bookings for inspection. It removes
its catalog trip. Reset the stamp variable before another Postman run to use
new accounts. The Module Six collection requires a current admin token.

Verification on December 20, 2026:

- Final Postman collection through Newman: 45 requests, 58 assertions passed.
- Module Seven regression: 18 requests, 21 assertions passed.
- Final checks include combined numeric search, empty/invalid filters, role
  separation, ownership isolation, authoritative totals, quote changes,
  duplicate/repeated submissions, cancellation/rebooking, past departures,
  saved snapshots after catalog edits/deletion, and CSRF rejection.
- Browser verified combined search, registration, two-traveler total and booking,
  dated itinerary, logout and sign-in persistence, cancellation, administrator
  customer editing, and save of destination and itinerary form fields.
- Angular production compilation succeeded with the bundle-size and Bootstrap
  selector warnings noted in the SDD. Local functional tests do not establish
  production capacity or external reservation-provider availability.

The completed design document is included at docs/Software-Design-Document.docx.
It retains the course template and includes customer/admin architecture,
sequence diagrams, all 19 API endpoint entries, screenshots, and test evidence.
