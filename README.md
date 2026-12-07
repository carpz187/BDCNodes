# Campus Directory: Students and Teachers

Student at teacher management app gamit ang Node.js, Express, MongoDB Atlas, at Mongoose. May add, view, edit, delete, search, at pagination ang bawat directory.

## Kailangan

- Node.js 22.15 o mas bago
- MongoDB Atlas cluster at database user

## Pag-setup

1. I-install ang dependencies gamit ang `npm install`.
2. Kopyahin ang `.env.example` bilang `.env` at palitan ang `<URL_ENCODED_PASSWORD>` sa `MONGODB_URI` ng password para sa Atlas database user. I-URL encode ang special characters sa password.
3. Sa Atlas, gumawa ng database user at payagan ang iyong IP address sa Network Access. Huwag i-commit ang `.env`.
4. Patakbuhin ang `npm run dev`.
5. Buksan ang `http://localhost:3000` para sa students at `http://localhost:3000/teachers` para sa teachers.

## API endpoints

| Method | Path | Gamit |
| --- | --- | --- |
| GET | `/api/students` | Kunin lahat ng student |
| GET | `/api/students/:id` | Kunin ang isang student |
| POST | `/api/students` | Gumawa ng student |
| PUT / PATCH | `/api/students/:id` | Baguhin ang student |
| DELETE | `/api/students/:id` | Burahin ang student |

For both directory list APIs, the response is paginated and searchable; query with `?page=1&limit=10&search=math`.
| GET | `/api/teachers` | Kunin ang teacher page ng records (query: `page`, `limit`, `search`) |
| GET | `/api/teachers/:id` | Kunin ang isang teacher |
| POST | `/api/teachers` | Gumawa ng teacher |
| PUT / PATCH | `/api/teachers/:id` | Baguhin ang teacher |
| DELETE | `/api/teachers/:id` | Burahin ang teacher |

Both list endpoints accept `page`, `limit` (1–100), and `search`. Student search filters by the MongoDB student ID. Teacher search checks name, email, subject, and department. Responses include records plus `{ page, limit, total, pages }` pagination metadata.

Halimbawa ng JSON para sa `POST /api/students`:

```json
{
  "name": "Mark Anthony",
  "email": "mark@example.com",
  "course": "BSIT",
  "yearLevel": 2
}
```

Teacher JSON fields: `name`, `email`, `subject`, and `department`; all are required and email is unique. Student fields are `name`, unique `email`, `course`, and `yearLevel` (1 to 6). Mongoose stores records in the `students` and `teachers` collections in the database selected by your Atlas URI.

## GitHub and Render deployment

1. Create a GitHub repository, then commit and push the project. `.env` is ignored by Git; keep secrets out of source control.
2. In Render, create a **Web Service** connected to that GitHub repository.
3. Set **Build Command** to `npm install`, **Start Command** to `npm start`, and add `MONGODB_URI` in the Render service's Environment settings using the Atlas connection string.
4. In Atlas Network Access, allow Render to connect (use an appropriate IP access policy for your deployment). Deploy and open the Render URL; the app listens on Render's `PORT` automatically.
