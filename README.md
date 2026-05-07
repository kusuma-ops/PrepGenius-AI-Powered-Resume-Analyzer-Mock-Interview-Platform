# AI-Powered Interview & Resume Analyzer

A full-stack JavaScript SaaS application for resume ATS analysis, AI mock interviews, and performance tracking.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Recharts
- Backend: Node.js, Express.js
- Database: MongoDB / MongoDB Atlas
- Auth: JWT and bcrypt
- Uploads: Multer
- Resume parsing: pdf-parse and mammoth
- AI: OpenAI API, with deterministic fallback responses when no API key is configured

## Features

- User registration and login
- Protected dashboard
- PDF/DOCX resume upload and parsing
- ATS score from keywords, structure, action verbs, and measurable achievements
- AI-generated interview questions by role and difficulty
- Chat-style answer submission and evaluation
- Interview history, weak-area detection, and score trends
- Job recommendations based on resume keywords
- Leaderboard for top interview scores
- Readiness notifications on the dashboard
- API rate limiting, Helmet, validation, file type checks, and JWT expiration

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/interview_resume_analyzer
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

3. Start the app:

```bash
npm run dev
```

4. Open the frontend:

```text
http://localhost:5173
```

The API runs on `http://localhost:5000`.

## Deployment

- Deploy `client` to Vercel.
- Deploy `server` to Render, AWS, or Railway.
- Use MongoDB Atlas for production data.
- Set `VITE_API_URL` on the frontend to your deployed backend URL.
- Set production backend environment variables including `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and optionally `OPENAI_API_KEY`.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/resume/upload`
- `GET /api/resume/:userId`
- `POST /api/ats/analyze`
- `POST /api/interview/start`
- `POST /api/interview/answer`
- `GET /api/interview/history`
- `GET /api/dashboard`
- `GET /api/jobs/recommendations`
- `GET /api/jobs/leaderboard`

## Testing

Run the deterministic ATS scoring tests:

```bash
npm run test --prefix server
```

## Resume Description

Developed an AI-powered full-stack SaaS application that analyzes resumes for ATS optimization and conducts real-time mock interviews using LLM APIs, providing personalized feedback and performance analytics using React, Node.js, and MongoDB.
