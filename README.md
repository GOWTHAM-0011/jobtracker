# Job Application Tracker (MERN)

A full-stack app to track job applications: add, edit, delete, search, filter by status, and see live stats.

## Features
- CRUD for applications (company, role, status, location, link, notes, date)
- Search by company/role and filter by status
- Sorting (newest, oldest, company A-Z) and pagination (page/limit) on the list API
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
- Tests cover the API only, not the React UI

## List Endpoint Parameters
`GET /api/applications` accepts: `status`, `search`, `sort` (`newest` | `oldest` | `company`, default `newest`), `page` (default 1) and `limit` (default 5, max 50). Invalid values fall back to defaults. It returns `{ items, page, limit, total, totalPages }`.

## Testing
**Automated (Jest + Supertest + in-memory MongoDB):**
```bash
cd server && npm test
```
8 tests cover: creating an application, validation errors (missing company, invalid status/URL), search and status filtering, update and delete, invalid id handling, stats counts, sorting, and pagination (response shape, invalid page fallback, limit cap). Note: the first run downloads a MongoDB binary (about 500 MB) for the in-memory test database.

**Manual checks performed:**
- Added, edited, deleted applications in the UI and confirmed the documents in MongoDB Atlas.
- Submitted an empty form and confirmed the validation message.
- Compared `/api/applications/stats` with the dashboard counts, and changed a status to see the counts update.
- Tried `?sort=company`, `?sort=oldest` and `?sort=banana` (falls back to newest).
- Tried `?page=1&limit=2`, `?page=999` (empty items) and `?limit=abc` (defaults), and used the Previous/Next buttons with search, filter and sort.

## AI Development Experience (Code0)
I used the Code0 VS Code extension (running on GitHub Copilot CLI) for the tasks below. For each one I read the proposed change before accepting it and verified it myself.

### 1. Understanding the stats aggregation
- **Prompt:** Explain how the stats function in `applicationController.js` works (aggregate pipeline, `$group`, reshaping into an object with a total) and why `/stats` is declared before `/:id`.
- **How it helped:** Code0 read the controller, route and model and explained that `$group` by `status` with `$sum: 1` counts documents per status, that the result is reshaped so every status is present (default 0) with a `total`, and that Express matches routes in order, so `/:id` would swallow `/stats`.
- **What I verified:** Compared the explanation with the code, opened `/api/applications/stats` in the browser, matched the numbers with the dashboard, and changed a status to watch the counts update.
- **Outcome:** I can explain how counts are computed and why route order matters. No code changed.

### 2. Adding sorting
- **Prompt:** Add a `sort` query param (`newest`, `oldest`, `company`, default newest, ignore other values) to the list endpoint, add a sort dropdown next to the status filter, and pass `sort` through `api.js`, keeping search and status filter working.
- **How it helped:** Code0 changed the controller (a whitelist map of sort options with a fallback to newest), `api.js` and `App.jsx` (new state, dropdown and effect dependency). It also caught and fixed a syntax issue in its own edit before validating.
- **What I verified:** Tried each sort option in the URL and the UI, tried an invalid value (`banana`), and combined sorting with search and the status filter. The client build passed.
- **Outcome:** Sorting works end to end. The whitelist avoids passing user input directly into the query.

### 3. Adding pagination
- **Prompt:** Add `page` (default 1) and `limit` (default 5, max 50) validation, apply skip and limit after filter and sort, return `{ items, page, limit, total, totalPages }`, update the UI with Previous/Next and a "Page X of Y" label, and reset to page 1 when search, status or sort changes.
- **How it helped:** Code0 first proposed a plan, which I reviewed and approved, then changed the controller, `api.js`, `App.jsx`, the CSS and the existing test (which assumed a plain array). It ran the client build and the server tests: 8 passed.
- **What I verified:** Reviewed the plan and the diff, tested `?page=1&limit=2`, `?page=999` and `?limit=abc`, clicked through pages in the UI, and confirmed the page resets on filter, sort and search changes and that the dashboard counts stay correct.
- **Outcome:** Pagination works and is covered by automated tests.

### Setup note
Code0 initially failed to start because GitHub Copilot CLI was not installed, then because my GitHub account returned a 403 (no Copilot access), then because its MCP server did not attach. I installed Copilot CLI, fixed my Copilot access, restarted VS Code and it then worked. Tasks 1 to 3 above were done after that.
