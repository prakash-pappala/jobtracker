# JobTracker

A full-stack job application tracker with a Kanban board.

## Tech Stack

- Frontend: React + Vite
- Backend: FastAPI + PostgreSQL
- Auth: JWT
- Deploy: Vercel (frontend) + Render (backend)

## Local Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# edit .env with your database URL and secret key

# create the database tables
psql $DATABASE_URL -f schema.sql

uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install

cp .env.example .env
# edit .env with your backend URL

npm run dev
```

## Deploy

### Backend on Render

1. Create a new Web Service on Render
2. Set build command: `pip install -r requirements.txt`
3. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add environment variables: DATABASE_URL, SECRET_KEY
5. Create a PostgreSQL database on Render and run schema.sql

### Frontend on Vercel

1. Push frontend folder to GitHub
2. Import to Vercel
3. Set environment variable: VITE_API_URL = your Render backend URL
4. Deploy

## Features

- Register and login with JWT auth
- Add, edit, delete job applications
- Kanban board with 4 columns: Applied, Interview, Offer, Rejected
- Drag status via dropdown on each card
- Search by company, role, or location
- Stats bar showing counts by status
