DocTime server (Express + MongoDB)

Quick start:

1. copy `.env.example` to `.env` and set `MONGODB_URI`.
2. cd server
3. npm install
4. npm start

API endpoints:
- GET  /api/health
- GET  /api/users/:uid
- PUT  /api/users/:uid (upsert profile)

Notes:
- This is a minimal server for storing extended user profiles. It does NOT verify Firebase tokens — add verification with Firebase Admin SDK in production.
