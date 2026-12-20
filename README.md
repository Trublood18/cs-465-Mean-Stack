# Travlr Getaways Module Seven

Author: Travise Grinnell

Express serves the public website on port 3000. Angular serves the admin SPA
on port 4200 and proxies /api to Express. Both use the MongoDB travlr database.

## Run locally

Install Node.js 20 and start MongoDB at mongodb://127.0.0.1:27017.
From the website root, run:

    npm install
    npm run setup-auth
    npm run seed
    npm start

setup-auth creates a local .env with random JWT and registration secrets and
creates admin@travlr.example with a random password printed once in the terminal.
Save that password before closing the terminal. Running setup again preserves
existing accounts. To create a named account instead, set ADMIN_EMAIL,
ADMIN_NAME, and ADMIN_PASSWORD in PowerShell before running setup-auth.
Passwords require at least 12 characters and at most 512 UTF-8 bytes.

In a second terminal:

    cd app_admin
    npm install
    npm start

Open http://127.0.0.1:4200 and sign in with the setup account.
The public website remains available at http://127.0.0.1:3000/travel.
To build Angular for production, run npm run build inside app_admin.

## Authentication and structure

app_api/models/user.js defines the Mongoose user model and password and token
methods. Passwords are stored as salted scrypt hashes, never plaintext.
Passport Local authenticates the email and password. jsonwebtoken issues
one-hour tokens, and middleware validates their signature, expiry, issuer,
audience, and user identity before permitting administrative requests.

Angular provides a login component, authentication service, route guard, and
HTTP interceptor. Tokens stay in sessionStorage and are cleared on logout,
expiry, or a rejected authenticated request. The guard redirects visitors to
login; the API independently enforces authorization on every trip mutation.

TripListingComponent and reusable TripCardComponent display the packages.
TripDataService performs CRUD requests; TripFormComponent handles adding and
editing with reactive validation. The public MVC controller retrieves trips
from the API and renders HBS views without administrator login.

## API endpoints

| Method | URL | Access and behavior |
| --- | --- | --- |
| POST | /api/register | X-Registration-Key required; name, email, password; token, 201 |
| POST | /api/login | Email and password; token, 200 |
| GET | /api/users/me | Bearer token; identity without password fields, 200 |
| GET | /api/trips | Public trip collection, 200 |
| GET | /api/trips/:tripCode | Public individual trip, 200 |
| POST | /api/trips | Bearer token; creates trip, 201 |
| PUT | /api/trips/:tripCode | Bearer token; updates trip, 200 |
| DELETE | /api/trips/:tripCode | Bearer token; removes trip, 204 |

POST and PUT trip bodies contain code, name, length, start, resort, perPerson,
image, and description as strings. Use an ISO date and nonnegative decimal
price. PUT supplies every field and retains the URL's trip code.
Errors use 400 for invalid input, 401 for invalid/missing authentication,
403 for unauthorized registration, 404 for missing trips, 409 for duplicates,
and 500 for unexpected server failures.

This admin application requires the locally generated ADMIN_REGISTRATION_KEY
in the X-Registration-Key header to register another administrator. The key
is never sent to the SPA. Local setup provisions the initial account directly.

.env.example lists configuration variables. MONGODB_URI overrides the database
connection; API_BASE_URL overrides the public controller's API address.
Adjust app_admin/proxy.conf.json when changing the Express port.
.env, database files, dependencies, and build caches are excluded from Git and ZIP.

## Data and verification

data/trips.json contains four fictional packages. npm run seed validates and
upserts these by code without deleting other trips. User records are created
by setup-auth or authorized registration and are not part of the source ZIP.

Import postman/Travlr-Module7.postman_collection.json into Postman. Create an
environment with registrationKey set to ADMIN_REGISTRATION_KEY from your local
.env. Set baseUrl to http://localhost:3000. Run the complete collection: it
creates a uniquely named mock admin, signs in, tests authorized CRUD using
temporary trip code AUTH7TEST, and removes that trip. It also tests missing
credentials, duplicate registration, invalid tokens, and unauthenticated writes.
The mock admin remains available for database inspection. To rerun the older
Module Six collection, set its token variable to a current login token.

Verified December 20, 2026:

- Module Seven Postman collection ran through Newman: 18 requests and 21
  assertions passed.
- Angular production build completed successfully.
- Browser verified rejected login, successful login, trip creation, editing,
  saved price update, logout, and protected-route redirection.
- API tests verified authenticated deletion and public trip retrieval.
- Temporary browser trip BROWSER7TEST was removed after verification.

This course implementation uses a single administrator access level. Logout
clears the browser session; issued tokens otherwise expire after one hour.
