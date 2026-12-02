# ThreadsV2

<div align="center">

**A full-stack, real-time social media platform built with Next.js, Express, MongoDB, and Socket.IO.**

[Features](#features) • [Tech Stack](#tech-stack) • [Getting Started](#getting-started) • [Configuration](#configuration) • [API](#api-and-documentation) • [Deployment](#deployment) • [Contributing](#contributing)

</div>

---

## Overview

ThreadsV2 is a responsive social network where users can create posts, share media, follow people, join communities, publish stories and reels, exchange private messages, receive real-time notifications, and use moderation and administration tools.

The repository contains two applications:

- **`front/`**: A Next.js 14, React 18, Redux Toolkit, and Tailwind CSS client with PWA support.
- **`back/`**: An Express 5 REST API backed by MongoDB/Mongoose and Socket.IO.

## Features

### Social

- Registration, login, logout, email verification, password reset, and refresh-token sessions
- Public profiles and profile editing
- Follow, unfollow, block, and account relationship management
- Text posts, image uploads, post reactions, comments, and replies
- Scheduled posts and post sharing
- Personalized feed and search
- User search history

### Communities and Events

- Create and manage communities
- Join and leave communities
- Community posts and membership views
- Create events and manage attendance/RSVP

### Stories, Highlights, and Reels

- 24-hour stories with automatic hourly archiving
- Story highlights
- Short-form reels
- Cloudinary-backed media hosting

### Real-Time Communication

- Authenticated Socket.IO connections
- Online-user updates
- Real-time private messages
- Real-time notifications
- Session-aware socket authentication and account restrictions

### Discovery and Utilities

- News retrieval
- Global search
- Music and translation utilities
- QR-code support
- Two-factor authentication support
- Progressively enhanced PWA experience with offline fallback

### Safety and Administration

- User reports
- Administrator dashboard and account controls
- Helmet security headers
- CORS allowlists
- Origin validation for state-changing requests
- Request rate limiting and payload limits
- XSS protection middleware
- HttpOnly access and refresh cookies
- Banned/suspended account checks

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | Next.js 14, React 18, Redux Toolkit, Tailwind CSS, Radix UI, Socket.IO Client |
| Backend | Node.js, Express 5, Mongoose 8, Socket.IO 4 |
| Database | MongoDB 7 |
| Media | Cloudinary, Multer, Data URI, Streamifier |
| Authentication | JWT, bcrypt, HttpOnly cookies, refresh-token families |
| Email | Nodemailer and SMTP |
| Documentation | Swagger UI and OpenAPI 3 |
| Testing | Node.js native test runner |
| Deployment | Docker, Docker Compose, Vercel configuration |
| PWA | next-pwa, Workbox, offline fallback |

## Architecture

```text
Browser
  |
  | HTTPS / credentials
  v
Next.js Frontend (:3000)
  |
  | REST and Socket.IO
  v
Express API (:5000)
  |
  +--> MongoDB (:27017)
  +--> Cloudinary
  +--> SMTP provider
  +--> External news/image services
```

The frontend communicates with the backend through `NEXT_PUBLIC_BACK_URL`. REST calls use `/api`; real-time connections use the same backend origin with browser credentials.

## Project Structure

```text
threadsV2/
├── back/
│   ├── Config/          MongoDB, Cloudinary, and Socket.IO setup
│   ├── Controllers/     HTTP request handlers
│   ├── docs/            OpenAPI specification
│   ├── jobs/            Scheduled stories and posts
│   ├── Middelwares/     Security and error middleware
│   ├── Modules/         Mongoose schemas and models
│   ├── public/          Backend static landing page
│   ├── routes/          Express route registration
│   ├── Services/        Domain and integration services
│   ├── test/            Backend Node test suite
│   ├── utils/           Auth, mail, upload, and helper utilities
│   ├── app.js           Express application
│   └── index.js         Database connection and server startup
├── front/
│   ├── app/             Next.js App Router pages and components
│   ├── public/          Icons, translations, PWA assets, and offline page
│   ├── styles/          Additional styling
│   └── test/            Frontend Node test suite
├── .env.example         Docker and local environment template
├── docker-compose.yml   MongoDB, backend, and frontend services
├── Dockerfile           Multi-stage combined Docker build
├── back/Dockerfile      Backend-only Docker build
└── front/Dockerfile     Frontend-only Docker build
```

## Requirements

### Local development

- Node.js 20 or newer
- npm
- MongoDB 7 or newer

### Docker development

- Docker Engine or Docker Desktop
- Docker Compose v2

## Getting Started

### Option 1: Run with Docker Compose

1. Create the root environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

   macOS/Linux:

   ```sh
   cp .env.example .env
   ```

2. Replace both token placeholders with long, independent random secrets:

   ```dotenv
   ACCESS_TOKEN_SECRET=long-random-access-secret
   REFRESH_TOKEN_SECRET=different-long-random-refresh-secret
   ```

3. Build and start all services:

   ```sh
   docker compose up --build
   ```

4. Open:

   | Service | URL |
   | --- | --- |
   | Frontend | http://localhost:3000 |
   | REST API | http://localhost:5000 |
   | Swagger UI | http://localhost:5000/api-docs |
   | OpenAPI JSON | http://localhost:5000/api-docs.json |

Docker Compose waits for MongoDB health before starting the API. MongoDB data persists in the `mongo-data` named volume.

Stop the stack:

```sh
docker compose down
```

Remove the database volume as well:

```sh
docker compose down --volumes
```

> [!WARNING]
> `down --volumes` permanently deletes all MongoDB data created in the Compose stack.

### Option 2: Run locally

#### 1. Configure MongoDB

Start MongoDB 7 locally, then copy the environment template:

```powershell
Copy-Item .env.example back/.env
```

Set at least:

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/threadsV2
DOMAIN_NAME=http://localhost:3000
AUTH_COOKIE_SAME_SITE=lax
COOKIE_SECURE=false
ACCESS_TOKEN_SECRET=replace-with-a-long-random-access-secret
REFRESH_TOKEN_SECRET=replace-with-a-different-long-refresh-secret
```

#### 2. Start the API

```sh
cd back
npm ci
npm start
```

The API listens on `http://localhost:5000` by default.

#### 3. Start the frontend

In a second terminal:

```sh
cd front
npm ci
```

Create `front/.env.local`:

```dotenv
NEXT_PUBLIC_BACK_URL=http://localhost:5000
NEXT_PUBLIC_WEBSITE_NAME=Zocial
```

Then start Next.js:

```sh
npm run dev
```

Open `http://localhost:3000`.

> [!NOTE]
> If `NEXT_PUBLIC_BACK_URL` is omitted, the frontend utility currently falls back to `http://localhost:3001`. Set the variable explicitly for normal local development on port 5000.

## Configuration

Copy [.env.example](.env.example) as a starting point. Never commit real secrets or environment files.

### Core configuration

| Variable | Required | Description |
| --- | :---: | --- |
| `MONGO_URI` | Yes | MongoDB connection string. Compose overrides this with `mongodb://mongo:27017/threadsV2`. |
| `ACCESS_TOKEN_SECRET` | Yes | Secret for signing 15-minute access JWTs. |
| `REFRESH_TOKEN_SECRET` | Yes | Independent secret for signing 30-day refresh JWTs. |
| `DOMAIN_NAME` | Production | Exact allowed browser origin or comma-separated origins. |
| `PORT` | No | Backend listener port. Default: `5000`. |
| `NODE_ENV` | No | `development`, `test`, or `production`. |
| `BACKEND_PORT` | No | Host port used by Docker Compose. Default: `5000`. |

### Authentication and cookies

| Variable | Required | Description |
| --- | :---: | --- |
| `AUTH_COOKIE_SAME_SITE` | No | `lax`, `strict`, or `none`. Production currently requires `none` for cross-site cookies. |
| `COOKIE_SECURE` | No | Set to `true` to force Secure cookies. |
| `FRONTEND_URL` | No | Password-reset frontend base URL. Falls back to `DOMAIN_NAME`. |

Access and refresh tokens are stored in HttpOnly cookies. The access token has a 15-minute lifetime and the refresh token has a 30-day lifetime. Refresh-token families support rotation and session revocation.

### Public frontend configuration

| Variable | Required | Description |
| --- | :---: | --- |
| `NEXT_PUBLIC_BACK_URL` | No | Public backend origin. Embedded into the Next.js build. |
| `NEXT_PUBLIC_WEBSITE_NAME` | No | Public application name. Default: `Zocial`. |

Changing `NEXT_PUBLIC_BACK_URL` requires rebuilding the frontend:

```sh
docker compose build frontend
docker compose up -d frontend
```

### Optional integrations

| Variable | Description |
| --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `EMAIL_HOST` | SMTP server hostname |
| `EMAIL_PORT` | SMTP port |
| `EMAIL_SECURE` | Set to `true` for implicit TLS |
| `EMAIL_USER` | SMTP username |
| `EMAIL_APP_PASS` | SMTP password or app password |
| `EMAIL_FROM` | Sender address |
| `SECRET_KEY_NEWS` | News provider API key |
| `IMGSHIELD_API_KEY` | Image moderation API key |

Cloudinary, SMTP, news, and image-moderation credentials are only needed for the features that use them.

## API and Documentation

When the backend is running, use:

- Swagger UI: `http://localhost:5000/api-docs`
- OpenAPI JSON: `http://localhost:5000/api-docs.json`
- API base: `http://localhost:5000/api`

The specification is maintained in [back/docs/openapi.js](back/docs/openapi.js).

### Route groups

| Prefix | Purpose |
| --- | --- |
| `/api/auth` | Authentication, profiles, relationships, and account settings |
| `/api/message` | Conversations and private messages |
| `/api/notification` | Notifications and unread state |
| `/api/post` | Posts, feed, reactions, scheduled posts, and sharing |
| `/api/comment` | Comments and replies |
| `/api/community` | Community management and membership |
| `/api/events` | Events and RSVPs |
| `/api/story`, `/api/highlight`, `/api/reel` | Stories, highlights, and reels |
| `/api/news`, `/api/search` | News and discovery |
| `/api/music`, `/api/translate` | Media and translation utilities |
| `/api/password` | Password reset and account recovery |
| `/api/report` | Moderation reports |
| `/api/admin` | Administration operations |

Protected endpoints expect the `accessToken` HttpOnly cookie. Mutating authenticated requests must include an allowed `Origin` header. Requests from disallowed origins are rejected by the CSRF/origin middleware.

## Real-Time Events

Socket.IO is hosted on the same HTTP server as the REST API.

| Event | Direction | Purpose |
| --- | --- | --- |
| `getOnlineUsers` | Server → client | Broadcasts the connected user ID list |
| `notification` | Server → recipient | Delivers a real-time notification |
| `newMessage` | Server → recipient | Delivers a private message |

Socket connections read the `accessToken` cookie and verify the user, token version, refresh-session family, account status, and suspension state. Credentialed CORS and matching `DOMAIN_NAME` origins are required.

## Background Jobs

The backend starts two jobs at server startup:

- **Story cleanup**: Runs hourly in the `Asia/Riyadh` timezone and archives stories whose `expiresAt` timestamp has passed.
- **Scheduled posts**: Runs every minute and processes posts whose scheduled publication time has arrived.

Jobs are stopped during graceful `SIGINT` and `SIGTERM` shutdown.

## Testing

Backend tests use Node's native test runner:

```sh
cd back
npm test
```

The backend suite covers authentication services, Cloudinary configuration, post sharing, user profile services, and API documentation.

Frontend tests:

```sh
cd front
npm test
```

The frontend suite covers authentication and accent-color behavior.

## Deployment

### Combined Docker image

Build and run the backend target:

```sh
docker build --target backend -t threadsv2-backend .
docker run --env-file .env -p 5000:5000 threadsv2-backend
```

Build and run the frontend target:

```sh
docker build \
  --target frontend \
  --build-arg NEXT_PUBLIC_BACK_URL=https://api.example.com \
  --build-arg NEXT_PUBLIC_WEBSITE_NAME=Zocial \
  -t threadsv2-frontend .
docker run -p 3000:3000 threadsv2-frontend
```

### Production API requirements

- Use a managed or dedicated MongoDB deployment.
- Set independent cryptographically random access and refresh secrets.
- Set `NODE_ENV=production`.
- Set `DOMAIN_NAME` to the deployed frontend origin.
- Use HTTPS and set `COOKIE_SECURE=true` or rely on the Secure-cookie defaults.
- Set `AUTH_COOKIE_SAME_SITE=none` for cross-site frontend/API deployments.
- Prefer a same-origin frontend/API deployment when cookie restrictions may affect users.
- Configure the reverse proxy or hosting provider for WebSocket upgrade support.
- Terminate TLS and set appropriate request limits and proxy trust settings.

### Production frontend build

```sh
cd front
npm ci
npm run build
npm run start
```

## Security Notes

- Do not store access or refresh tokens in JavaScript or local storage.
- Never expose secrets prefixed by `NEXT_PUBLIC_*`; they are visible to browsers.
- Use separate access and refresh secrets and rotate them when a security incident requires it.
- Configure `DOMAIN_NAME` with only trusted, exact origins and no path suffixes.
- For cross-site cookies, use HTTPS and `SameSite=None`.
- Keep Cloudinary, SMTP, news, and moderation credentials outside source control.
- Review payload limits and rate limits before exposing the API to untrusted traffic.

## Troubleshooting

### Missing secret error

Set `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` in the backend environment. They must be present and must not be equal.

### MongoDB connection failure

- Verify MongoDB is running.
- Use `mongodb://127.0.0.1:27017/threadsV2` for a host process.
- Use `mongodb://mongo:27017/threadsV2` inside Docker Compose.

### CORS or CSRF rejection

Set `DOMAIN_NAME` to the exact frontend origin, including protocol and port:

```dotenv
DOMAIN_NAME=http://localhost:3000
```

Separate multiple origins with commas and do not include paths.

### Login cookie is not retained

- Ensure frontend requests use credentials.
- Use matching `DOMAIN_NAME` and frontend/API cookie settings.
- Use HTTPS and `SameSite=None` for cross-site production deployments.
- Verify third-party-cookie policies in the browser.

### Frontend connects to the wrong backend

Set `NEXT_PUBLIC_BACK_URL` in `front/.env.local` or the Docker build arguments and rebuild the frontend:

```dotenv
NEXT_PUBLIC_BACK_URL=http://localhost:5000
```

### Email or media uploads do not work

Verify the SMTP or Cloudinary values. Empty credentials intentionally disable those integrations.

### Docker health check fails

Wait for MongoDB and verify both container logs:

```sh
docker compose logs mongo
docker compose logs backend
docker compose ps
```

## Contributing

1. Fork the repository.
2. Create a focused feature branch.
3. Make the change and add or update tests.
4. Run the relevant backend/frontend test suites.
5. Open a pull request with a clear summary and verification notes.

Keep changes scoped, preserve existing API behavior, avoid committing generated files or secrets, and document new environment variables in `.env.example`.

## License

The Node package manifests declare the project under the **ISC License**.
