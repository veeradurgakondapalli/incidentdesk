# IncidentDesk

A small web app to record service incidents, track their status, add timeline notes and write a post-mortem when they are resolved.

## Problem it solves
Teams often lose track of what went wrong during an outage, what was tried and how it was fixed. IncidentDesk keeps the status, timeline and post-mortem of each incident in one place.

## Architecture

```
React (client)  ->  axios  ->  Express routes  ->  controller  ->  Mongoose model  ->  MongoDB Atlas
```

- `IncidentForm.jsx`: form for creating and editing incidents
- `incidentApi.js`: API calls from the frontend
- `server.js`: starts Express and connects to the database
- `db.js`: MongoDB connection
- `incidentRoutes.js`: maps URLs to controller functions
- `incidentController.js`: request handling
- `Incident.js`: schema and validation
- Error handling middleware: turns validation and invalid-id errors into 400 responses

## Features
- Create, view, edit and delete incidents
- Severity and status for each incident
- Timeline notes on the incident page
- An incident cannot be marked Resolved without a post-mortem
- Filter the list by status and severity
- Validation errors are shown in the form and returned by the API

## Tech stack
- Frontend: React (Vite), axios
- Backend: Node.js, Express
- Database: MongoDB Atlas with Mongoose
- Tests: Node's built-in test runner (`node:test`)

## Setup

Backend:

```
cd server
npm install
```

Create `server/.env` with your port (5000) and your MongoDB Atlas connection string, using the variable names read in `server.js` and `db.js`. Do not commit this file.

```
npm run dev
```

Frontend (second terminal):

```
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Tests

With the backend running:

```
cd server
node --test
```

## Screenshots

![Dashboard](screenshots/01-dashboard.png)
![Validation error](screenshots/03-validation-error.png)
![Incident detail](screenshots/04-incident-detail.png)
![Resolved incident](screenshots/05-resolved-incident.png)
![Filters](screenshots/06-filters.png)
![Tests passing](screenshots/08-tests-passing.png)
![Code0 usage](screenshots/09-code0-usage.png)

## How I used Code0

**1. Understanding the create flow.** I asked it to explain the path from the "Create incident" button to MongoDB. It listed `connectDB` as part of each request, but that function runs only when the server starts.

**2. Code review.** I asked for improvements to `incidentController.js`. A shared find-by-id helper was a valid idea that I postponed to avoid changing working code before the deadline. I rejected adding `ValidationError` handling because the API already returns 400 for it.

**3. Writing tests.** It generated four API tests. It imported `node:fetch`, which does not exist, so I removed that line. One test checked `message` instead of `errors`, so I corrected the assertion.

## Bugs I fixed
- `querySrv ECONNREFUSED`: my network's DNS could not find Atlas. I set DNS servers in `db.js`.
- `ReferenceError` in `server.js`: routes were used before they were defined.
- `Cannot find module`: the incident model file was missing or in the wrong place.
- Atlas connection failures after my network changed: related to the IP access list.

## Known limitations
- No login or user roles
- Atlas may block the connection when your IP address changes
- Tests run against the development database
