# Video Chat Platform Backend

Production-grade real-time video and chat platform built with NestJS, PostgreSQL, Redis, and Socket.IO.

## Features

- ✅ JWT Authentication (Access + Refresh Tokens)
- ✅ User Management
- ✅ 1-to-1 Chat Rooms
- ✅ Real-time Text Chat (Socket.IO)
- ✅ Online/Offline Presence (Redis)
- ✅ WebRTC Video Call Signaling
- ✅ Call History & Sessions
- ✅ Redis Adapter for Socket.IO Scaling
- ✅ Swagger API Documentation
- ✅ Clean Layered Architecture

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Cache/Presence**: Redis
- **Real-time**: Socket.IO
- **Authentication**: JWT with Passport
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)
- Redis (v6+)

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your configuration
```

## Environment Variables

```env
NODE_ENV=development
PORT=3001

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=video_chat_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_ACCESS_SECRET=your-super-secret-access-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

## Database Setup

```bash
# Create database
createdb video_chat_db

# Run migrations (auto-sync enabled in development)
npm run start:dev
```

## Running the Application

```bash
# Development
npm run start:dev

# Production build
npm run build
npm run start:prod
```

## API Documentation

Once the application is running, visit:
- Swagger UI: http://localhost:3001/api

## WebSocket Events

### Chat Gateway (`/chat` namespace)

**Client → Server:**
- `message:send` - Send a text message
- `message:typing` - Indicate typing status
- `room:join` - Join a room and fetch messages

**Server → Client:**
- `message:receive` - Receive new message
- `message:typing` - User typing notification
- `user:online` - User came online
- `user:offline` - User went offline

### Calls Gateway (`/calls` namespace)

**Client → Server:**
- `call:start` - Initiate a call
- `call:answer` - Answer incoming call
- `call:reject` - Reject incoming call
- `call:offer` - Send WebRTC offer (SDP)
- `call:answer-sdp` - Send WebRTC answer (SDP)
- `call:ice-candidate` - Send ICE candidate
- `call:end` - End active call

**Server → Client:**
- `call:incoming` - Incoming call notification
- `call:answered` - Call was answered
- `call:rejected` - Call was rejected
- `call:offer` - Receive WebRTC offer
- `call:answer-sdp` - Receive WebRTC answer
- `call:ice-candidate` - Receive ICE candidate
- `call:ended` - Call ended

## Project Structure

```
src/
├── auth/                 # Authentication module
│   ├── dto/             # Data transfer objects
│   ├── guards/          # JWT & WebSocket guards
│   ├── strategies/      # Passport strategies
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── users/               # Users module
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── rooms/               # Rooms module
│   ├── dto/
│   ├── rooms.controller.ts
│   ├── rooms.service.ts
│   └── rooms.module.ts
├── chat/                # Chat WebSocket module
│   ├── chat.gateway.ts
│   ├── chat.service.ts
│   └── chat.module.ts
├── calls/               # Calls WebSocket module
│   ├── calls.gateway.ts
│   ├── calls.service.ts
│   ├── calls.controller.ts
│   └── calls.module.ts
├── presence/            # Redis presence service
│   ├── presence.service.ts
│   └── presence.module.ts
├── entities/            # TypeORM entities
│   ├── user.entity.ts
│   ├── refresh-token.entity.ts
│   ├── room.entity.ts
│   ├── room-participant.entity.ts
│   ├── message.entity.ts
│   └── call-session.entity.ts
├── config/              # Configuration files
│   ├── database.config.ts
│   └── redis.config.ts
├── app.module.ts
└── main.ts
```

## REST API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh access token

### Users
- `GET /users/me` - Get current user
- `GET /users` - Get all users
- `GET /users/search?q=query` - Search users

### Rooms
- `POST /rooms` - Create/get 1-to-1 room
- `GET /rooms` - Get user rooms
- `GET /rooms/:id` - Get room details

### Calls
- `GET /calls/history` - Get user call history
- `GET /calls/room/:roomId` - Get room call history

## Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ WebSocket authentication via JWT
- ✅ Room access validation
- ✅ CORS configuration
- ✅ Request validation with DTOs

## Scaling

The application uses Redis adapter for Socket.IO, enabling horizontal scaling:
- Multiple server instances can share Socket.IO state
- Online presence is managed via Redis
- Call state stored in both Redis and PostgreSQL

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## License

MIT
