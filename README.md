# MIC Event Check-in

A web-based event management and check-in system for the Microsoft Innovation Club (MIC).

## Features

* Organizer can create events
* Attendees can register for events
* Unique QR code for every registration
* QR-based attendee check-in
* Live event and check-in tracking

## Tech Stack

* Frontend: React.js, CSS
* Backend: Node.js, Express.js
* Database: SQLite
* QR: QR code generation and scanning

## Project Structure

```text
MIC-Event-Check-in/
├── backend/
└── frontend/
```

Built for the Microsoft Innovation Club (MIC).

# MIC Event Check-in

A web-based event management and check-in system with organizer and attendee roles.

## Features

- Organizer and attendee authentication
- Event creation
- Event registration
- Unique QR code for every attendee registration
- QR-based check-in
- Event search
- Registration and check-in tracking
- CSV export

## How to Run

### Backend

cd backend
npm install
npm start

Backend runs at:
https://localhost:5000

### Frontend

Open another terminal:

cd frontend
npm install
npm run dev

Open the HTTPS URL shown by Vite.

If the browser shows a certificate warning for the local HTTPS backend, open https://localhost:5000 first and accept the local certificate warning, then refresh the frontend.
