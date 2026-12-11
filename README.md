# CampusConnect

CampusConnect is a private, single-college student networking platform built with plain HTML/CSS/JavaScript, Node.js, Express, MongoDB/Mongoose and Socket.IO.

## Features

- Student signup and secure login with bcrypt password hashing and JWT
- Pending, approved and rejected account states; optional college email-domain allowlist
- Editable student profiles, branches, years, bio, skills and profile photos
- Text and image posts, likes, comments and post reporting
- Paginated student search by name, branch and skills
- Connection requests, accept/reject flow and accepted-only private chat
- Project showcase and internship board
- Like, comment, connection and message notifications
- Socket.IO real-time messaging
- Admin approval, blocking, moderation and report review
- Responsive desktop, tablet and mobile UI
- Local image upload with 5 MB size and image MIME validation

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Atlas account or a local MongoDB database

## Local setup

1. Open a terminal in the project root.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGODB_URI` to a valid MongoDB connection string.
4. Set `JWT_SECRET` to a long random secret.
5. Optionally set `COLLEGE_NAME` and `ALLOWED_COLLEGE_EMAIL_DOMAIN`.
6. Install and start:

```bash
cd backend
npm install
npm run dev
```

Open `http://localhost:5000`.

MongoDB database setup:

1. Create an Atlas free cluster.
2. Create a database user.
3. Allow the required network IP, preferably a restricted production IP.
4. Copy the connection string into `MONGODB_URI`.

For college-only signup, leave `ALLOWED_COLLEGE_EMAIL_DOMAIN` blank to use admin approval. To use an allowlist, set it as `college.edu` without the `@` prefix. Domain matching is only an additional guard; an admin must still approve accounts.

## Create an admin

Register normally, then run:

```bash
cd backend
npm run make-admin -- your-email@college.edu
```

This approves the account and assigns the admin role. Keep this command private and run it only for trusted staff.

## Scripts

- `npm run dev` - start with Nodemon
- `npm start` - start in production
- `npm test` - run API smoke tests
- `npm run make-admin -- email` - approve and promote an account

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET/PATCH /api/users/me`
- `GET /api/users`
- `GET/POST /api/posts`
- `POST /api/posts/:id/like`
- `POST /api/posts/:id/comments`
- `POST /api/posts/:id/report`
- `GET/POST /api/connections/:userId`
- `PATCH /api/connections/:id`
- `GET /api/notifications`
- `GET/POST /api/projects`
- `GET/POST /api/internships`
- `GET /api/messages/:userId`
- `GET/PATCH /api/admin/*`

Protected APIs require `Authorization: Bearer <token>`.

## Railway deployment

1. Push the project to a GitHub repository.
2. Create a Railway project and deploy from that repository.
3. Set `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` and optional college settings.
4. Railway supplies `PORT`; do not hardcode it.
5. The included start command is `cd backend && npm start`.
6. Set `FRONTEND_URL` to the deployed frontend origin for CORS and Socket.IO.
7. Open `/api/health` to verify the service.

The Railway configuration is in `railway.json`.

## Important limitations

- The college name and official email domain must be supplied through environment variables or confirmed with the college.
- Local disk uploads persist on the same server only. For durable or multi-instance deployments, move uploads to object storage and configure a public image URL.
- Email verification/OTP is not implemented because no mail provider credentials or college email policy were supplied.
- MongoDB Atlas and deployment hosting usage/limits must be checked because free tiers may change.

## Project structure

- `backend/server.js` - Express, Socket.IO and static frontend server
- `backend/config/db.js` - MongoDB connection
- `backend/models/` - Mongoose schemas
- `backend/routes/` - API endpoints
- `backend/middleware/auth.js` - JWT, approval and admin guards
- `frontend/` - responsive web pages and JavaScript
