# Video Chat Platform - Frontend

Next.js 14 frontend for the production-grade video chat platform with real-time messaging and WebRTC video calls.

## Features

- ✅ JWT Authentication with refresh token handling
- ✅ Real-time chat with Socket.IO
- ✅ WebRTC video calling with SDP/ICE exchange
- ✅ Online/offline presence indicators
- ✅ Modern UI with Tailwind CSS and shadcn/ui
- ✅ TypeScript for type safety
- ✅ Responsive design

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Real-time**: Socket.IO Client
- **HTTP Client**: Axios
- **Video**: WebRTC API
- **Date**: date-fns

## Prerequisites

- Node.js 18+
- Backend API running on port 3001

## Installation

```bash
# Install dependencies
npm install
# or
pnpm install

# Copy environment file
cp .env.local.example .env.local

# Update .env.local with your backend URL
```

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Development

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
├── auth/               # Authentication pages
│   ├── login/         # Login page
│   ├── register/      # Registration page
│   └── layout.tsx     # Auth layout
├── app/               # Main application
│   ├── chat/          # Chat interface
│   │   ├── [roomId]/  # Individual chat room
│   │   └── page.tsx   # Chat list
│   ├── calls/         # Call history
│   ├── friends/       # Friends list
│   └── settings/      # User settings
├── layout.tsx         # Root layout
└── page.tsx           # Landing page

components/
├── ui/                # shadcn/ui components
├── app-layout.tsx     # Main app layout with sidebar
├── chat-window.tsx    # Chat interface component
├── video-call-modal.tsx # Video call UI
├── room-list.tsx      # Room list component
└── providers.tsx      # Context providers

lib/
├── api-client.ts      # Axios HTTP client with auth
├── auth-context.tsx   # Authentication context
└── utils.ts           # Utility functions

hooks/
├── use-chat.ts        # Socket.IO chat hook
└── use-video-call.ts  # WebRTC video call hook
```

## Key Features Implementation

### Authentication

The app uses JWT tokens stored in `localStorage`:
- Access token for API requests
- Refresh token for getting new access tokens
- Automatic token refresh on 401 responses

### Real-time Chat

Socket.IO connection to `/chat` namespace:
- Automatic reconnection
- Room-based messaging
- Typing indicators
- Online/offline presence

### Video Calling

WebRTC implementation with Socket.IO signaling:
- Peer-to-peer video/audio
- ICE candidate exchange
- SDP offer/answer negotiation
- Local and remote stream handling

## API Integration

The frontend integrates with the backend REST API:

**Authentication:**
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token

**Users:**
- `GET /users/me` - Get current user
- `GET /users` - Get all users
- `GET /users/search?q=query` - Search users

**Rooms:**
- `POST /rooms` - Create/get 1-to-1 room
- `GET /rooms` - Get user's rooms
- `GET /rooms/:id` - Get room details

**Calls:**
- `GET /calls/history` - Get call history
- `GET /calls/room/:roomId` - Get room call history

## WebSocket Events

### Chat Events (Client → Server)

- `message:send` - Send a message
- `message:typing` - Typing indicator
- `room:join` - Join a room

### Chat Events (Server → Client)

- `message:receive` - New message received
- `message:typing` - User typing
- `user:online` - User came online
- `user:offline` - User went offline

### Call Events (Client → Server)

- `call:start` - Initiate a call
- `call:answer` - Answer incoming call
- `call:reject` - Reject incoming call
- `call:offer` - Send WebRTC offer
- `call:answer-sdp` - Send WebRTC answer
- `call:ice-candidate` - Send ICE candidate
- `call:end` - End call

### Call Events (Server → Client)

- `call:incoming` - Incoming call notification
- `call:answered` - Call answered
- `call:rejected` - Call rejected
- `call:offer` - WebRTC offer received
- `call:answer-sdp` - WebRTC answer received
- `call:ice-candidate` - ICE candidate received
- `call:ended` - Call ended

## Building for Production

```bash
npm run build
npm start
```

## Deployment

The frontend can be deployed to:
- Vercel (recommended for Next.js)
- Netlify
- AWS Amplify
- Any Node.js hosting

**Important**: Update `NEXT_PUBLIC_API_URL` to your production backend URL.

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

WebRTC requires modern browsers with getUserMedia support.

## License

MIT
