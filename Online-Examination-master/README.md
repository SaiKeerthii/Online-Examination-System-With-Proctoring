# ExamGuard — Online Examination System with Proctoring

Full-stack exam platform with student/teacher roles, MCQ exams, auto-grading, and browser-based proctoring.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | MongoDB |
| Auth | JWT |

## Prerequisites

- **Node.js** 18+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or update `MONGODB_URI` in `backend/.env`

## Quick start

### 1. Start MongoDB

Make sure MongoDB is running on your machine. On Windows, start the MongoDB service or run `mongod`.

### 2. Start the backend

```powershell
cd backend
npm install
npm run dev
```

API runs at **http://localhost:5000**

Demo users are created automatically on first run:
- Student: `student@demo.com` / `password123`
- Teacher: `teacher@demo.com` / `password123`

### 3. Start the frontend

```powershell
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**

The frontend proxies `/api` requests to the backend during development.

## Project structure

```
├── frontend/          React UI
│   └── src/
│       ├── pages/     All screens
│       ├── components/
│       ├── services/  API client
│       └── hooks/     Proctoring logic
│
└── backend/           Express API
    ├── models/        MongoDB schemas
    ├── routes/        REST endpoints
    └── seed/          Demo data
```

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/exams` | List exams |
| POST | `/api/exams` | Create exam (teacher) |
| GET | `/api/exams/:id/questions` | List questions |
| POST | `/api/exams/:id/questions` | Add question |
| POST | `/api/attempts/start` | Start exam attempt |
| POST | `/api/attempts/:id/submit` | Submit & grade |
| GET | `/api/attempts/:id` | View result |

## Features

- Teacher: create exams, add MCQs, view student attempts & proctoring flags
- Student: take timed exams with fullscreen, webcam, tab-switch detection
- Auto-grading with answer review
- Proctoring: face detection, ESC/fullscreen exit, tab switch, copy/paste block

## Deploy to production

See **[DEPLOY.md](./DEPLOY.md)** for step-by-step deployment to **Vercel** (frontend) + **Render** (backend) + **MongoDB Atlas** (database).
