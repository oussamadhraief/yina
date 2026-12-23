# Yina

A full-stack communication platform combining real-time messaging, one-to-one video calls, user management and online presence.

## Features
- Real-time messaging, typing indicators and user presence
- Peer-to-peer audio and video calling with WebRTC
- User authentication, contact management and call history
- Responsive chat and video call interfaces
- REST API integration and WebSocket communication

## Architecture
- **Frontend:** Next.js, React, TypeScript, Tailwind CSS and shadcn/ui
- **Backend:** NestJS, PostgreSQL, TypeORM and Redis
- **Communication:** REST APIs, Socket.IO and WebRTC
- **API documentation:** Swagger/OpenAPI

The frontend communicates with the backend through REST APIs and WebSocket events. Redis manages presence and supports the Socket.IO adapter, while PostgreSQL stores application data.

## Getting started
See the [frontend documentation](./frontend/README.md) and [backend documentation](./backend/README.md) for installation, configuration, API endpoints and development commands.

Use [frontend/.env.example](./frontend/.env.example) as a template for `frontend/.env.local` and [backend/.env.example](./backend/.env.example) for local backend configuration. Point the frontend at your own backend API. Never commit private credentials.

## Verification

Install dependencies from each application's committed lockfile. Run `pnpm exec tsc --noEmit` in each application to check TypeScript. Both the frontend and backend pass the TypeScript check. GitHub Actions runs both checks on pushes and pull requests. Full messaging and call integration tests require a configured local backend, PostgreSQL and Redis.
