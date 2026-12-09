# OpporTrack API

Express/Mongoose API for the existing React application. The server requires a MongoDB URI and a private JWT secret; Gemini and SMTP credentials are optional integrations and are never committed.

## Setup

1. Use Node.js 20 or newer. From this directory run `npm install`.
2. Edit the existing `.env` or copy `.env.example` to `.env` only if no `.env` already exists. Set:
   - `MONGODB_URI`: MongoDB Atlas connection string for a database user with read/write access to the OpporTrack database.
   - `JWT_SECRET`: a randomly generated secret with at least 32 characters. For example, in PowerShell: `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.
   - `CLIENT_URL`: `http://localhost:5173` for local Vite. Separate multiple allowed origins with commas.
   - `GEMINI_API_KEY` to enable announcement extraction. Keep the model setting at a model enabled for that key.
   - `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, and `EMAIL_FROM` to enable deadline reminder email. In-app reminders still work without SMTP.
3. Configure MongoDB Atlas: create a database user, allow the development machine's IP in Network Access, and use the Atlas driver URI. URL-encode special characters in the database password. Do not commit the URI or `.env`.
4. Bootstrap the first administrator once:
   - Set `BOOTSTRAP_ADMIN_EMAIL` and a unique `BOOTSTRAP_ADMIN_PASSWORD` of at least 12 characters in `.env`.
   - Run `npm run create-admin`.
   - Remove those two bootstrap values after the command succeeds. There is deliberately no public administrator registration.
5. Start with `npm run dev`. The API listens at `http://localhost:5000`; check `GET /health`. `npm start` starts without file watching.

The reminder scheduler runs daily at `REMINDER_CRON` (default `0 8 * * *`) in UTC, and creates one in-app notification per eligible user at two days and one day before a verified opportunity deadline. A reminder is eligible when the user has an Interested, Applied, or Participating application or a bookmark. Email is sent only when the user's `emailNotifications` preference is on.

## API

All successful responses use `{ "success": true, "message": "...", "data": ... }`. Errors use `{ "success": false, "message": "...", "data": { "details": [...] } }` where applicable. The frontend Axios client unwraps the success `data` field.

| Method | Path | Access |
| --- | --- | --- |
| GET | `/health` | Public liveness check; includes database connection state |
| POST | `/api/auth/register` | Public; always creates a student |
| POST | `/api/auth/login` | Public; student, faculty, and admin accounts |
| GET / PUT | `/api/auth/profile` | Signed in |
| PUT | `/api/auth/change-password` | Signed in |
| POST | `/api/auth/logout` | Signed in; client removes its JWT |
| GET | `/api/opportunities` | Public; verified listings, search/filter/sort/pagination |
| GET | `/api/opportunities/:id` | Public; verified listing |
| POST | `/api/opportunities` | Faculty/admin; creates a pending listing |
| PUT / DELETE | `/api/opportunities/:id` | Faculty/admin with ownership rules; admin can manage any listing |
| POST | `/api/applications` | Student; creates Interested or Applied tracking |
| GET | `/api/applications/my` | Signed in; only the caller's applications |
| PUT / DELETE | `/api/applications/:id` | Student; only the caller's application |
| GET | `/api/bookmarks` | Student; only the caller's bookmarks |
| POST / DELETE | `/api/bookmarks/:opportunityId` | Student |
| GET | `/api/notifications` | Signed in; only the caller's notifications |
| PUT | `/api/notifications/:id/read` | Signed in; only the caller's notification |
| POST | `/api/ai/extract-announcement` | Faculty/admin; returns unapproved extracted fields |
| GET | `/api/ai/recommendations` | Student; matches their own profile to verified listings |
| GET | `/api/admin/dashboard` | Admin |
| GET | `/api/admin/users` | Admin; supports `page`, `limit`, `role`, and `search` |
| PUT | `/api/admin/users/:id/role` | Admin |
| GET | `/api/admin/opportunities/pending` | Admin |
| PUT | `/api/admin/opportunities/:id/approve` | Admin |
| PUT | `/api/admin/opportunities/:id/reject` | Admin |
| DELETE | `/api/admin/opportunities/:id` | Admin |
| GET | `/api/admin/statistics` | Admin |

Opportunity list query parameters: `search`, `category`, `status=upcoming|expired`, `sort=deadline|title|newest`, `page`, and `limit`. Categories are Hackathons, Internships, Paper Presentations, Workshops, Online Courses, Webinars, Competitions, and Other Opportunities.

## Postman request examples

**Register a student** — `POST http://localhost:5000/api/auth/register`

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.edu",
  "password": "a-unique-password"
}
```

**Sign in** — `POST http://localhost:5000/api/auth/login`

```json
{
  "email": "alex@example.edu",
  "password": "a-unique-password"
}
```

Copy the returned `data.token` into `Authorization: Bearer <token>` for protected calls.

**Create an opportunity** — faculty/admin, `POST http://localhost:5000/api/opportunities`

```json
{
  "title": "Campus Build Weekend",
  "description": "A student hackathon with mentor support and a final demo.",
  "category": "Hackathons",
  "organizer": "Example University",
  "registrationDeadline": "2027-03-10",
  "eventDate": "2027-03-20",
  "eligibility": "Currently enrolled students",
  "requiredSkills": ["JavaScript", "Teamwork"],
  "teamSize": 4,
  "prizeOrStipend": "Awards for top teams",
  "participationFee": "Free",
  "location": "Campus and online",
  "registrationUrl": "https://example.edu/register"
}
```

New listings stay pending until an administrator approves them.

**Track an application** — student, `POST http://localhost:5000/api/applications`

```json
{
  "opportunityId": "REPLACE_WITH_VERIFIED_OPPORTUNITY_ID",
  "status": "Interested",
  "notes": "Check eligibility before applying."
}
```

**Extract an announcement** — faculty/admin, `POST http://localhost:5000/api/ai/extract-announcement`

```json
{
  "text": "Paste the complete opportunity announcement here; the response is a draft and must be reviewed."
}
```

No MongoDB Atlas, Gemini, or SMTP credentials are provided in this project, so configure those integrations before verifying database-backed flows or outgoing email.
