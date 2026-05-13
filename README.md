# StreamVault

StreamVault is a Netflix-inspired movie streaming web app built with React, Vite, Tailwind CSS, Firebase Authentication, Express, MongoDB Atlas, and TMDB.

## Features

- Firebase email/password and Google OAuth sign-in
- Protected browse experience with Netflix-style rows and hero banner
- TMDB-powered poster mosaic, movie rows, search, details, credits, and YouTube trailers
- MongoDB-backed My List data keyed by Firebase UID
- Express REST API protected by Firebase Admin token verification
- Vercel-ready monorepo configuration
- Importable Postman collection and environment templates

## Local Setup

```bash
npm install
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Fill in `client/.env`:

```env
VITE_TMDB_API_KEY=your_tmdb_api_key_here
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=http://localhost:5000
```

Fill in `server/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/streamvault?retryWrites=true&w=majority
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"..."}
CLIENT_URL=http://localhost:5173
PORT=5000
```

Start both apps in separate terminals:

```bash
npm run dev:server
npm run dev:client
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000/api/health`

## API

All backend routes except health require:

```http
Authorization: Bearer <firebase_id_token>
```

- `POST /api/auth/register` syncs the Firebase user to MongoDB.
- `GET /api/user/profile` returns the synced MongoDB profile.
- `GET /api/mylist` returns saved movies.
- `POST /api/mylist` adds or updates a saved movie.
- `DELETE /api/mylist/:tmdbId` removes a saved movie.

## Postman

Import these files:

- `postman/StreamVault.postman_collection.json`
- `postman/StreamVault.postman_environment.json`

Set `tmdb_key`, `api_base_url`, and `firebase_id_token` in the environment before running protected backend requests.

## Vercel Deployment

1. Push this monorepo to GitHub.
2. Import the repo in Vercel with the root directory left blank.
3. Add all client and server environment variables in the Vercel dashboard.
4. Set MongoDB Atlas Network Access to allow Vercel serverless IPs, commonly `0.0.0.0/0`.
5. Deploy.

The root `vercel.json` routes `/api/*` to the Express serverless function and all frontend routes to the Vite app.

## Build

```bash
npm run build
```

The frontend intentionally requires real TMDB and Firebase configuration at runtime. Missing environment variables are surfaced in the UI instead of silently falling back to mock data.

