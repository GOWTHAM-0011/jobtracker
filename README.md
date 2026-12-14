# Job Application Tracker (MERN)

A full-stack app to track job applications: add, edit, delete, search, filter by status, and see live stats.

## Features
- CRUD for applications (company, role, status, location, link, notes, date)
- Search by company/role and filter by status
- Dashboard counts per status (MongoDB aggregation)
- Server-side validation (express-validator + Mongoose) and centralized error handling
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech Stack
MongoDB, Express.js, React (Vite), Node.js, Mongoose, Jest, Supertest

## Architecture
```
client/ (React + Vite)  --/api proxy-->  server/ (Express)  -->  MongoDB
server/src: routes -> validate middleware -> controllers -> Mongoose model -> error middleware
```

## Setup
Prerequisites: Node 18+, MongoDB running locally (or an Atlas URI).
```bash
git clone <your-repo-url> && cd jobtracker
cd server && npm install && cp .env.example .env   # edit MONGO_URI if needed
cd ../client && npm install
```

## Run
```bash
# terminal 1
cd server && npm run dev      # http://localhost:5000
# terminal 2
cd client && npm run dev      # http://localhost:5173
```

## Test
```bash
cd server && npm test
```

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/applications?status=&search= | List/filter |
| GET | /api/applications/stats | Counts per status |
| GET | /api/applications/:id | Single |
| POST | /api/applications | Create |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## Screenshots
![App list with stats, search, sort and pagination](docs/app-list.png)

![Form validation error](docs/validation-error.png)

![Data stored in MongoDB Atlas](docs/atlas-data.png)

## Known Limitations
- No authentication (single-user)
- No pagination
- Tests cover the API only, not the React UI

## AI Development Experience (Code0)
Fill with 3-5 real entries, each: **Task / Prompt / What Code0 produced / What I verified / Outcome**.

1. _Example: Mongoose schema and validation rules for Application — I verified enum/maxlength by sending bad payloads with Postman._
2. ...

