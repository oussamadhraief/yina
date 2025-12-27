# WebSocket Events Documentation

Complete reference for Socket.IO events in the video chat platform.

## Connection

### Authentication

Both chat and calls namespaces require JWT authentication:

```typescript
import { io } from 'socket.io-client';

const token = localStorage.getItem('accessToken');

const chatSocket = io('http://localhost:3001/chat', {
  auth: { token },
});

const callsSocket = io('http://localhost:3001/calls', {
  auth: { token },
});
```

---

## Chat Gateway (`/chat` namespace)

### Events: Client → Server

#### `message:send`
Send a text message to a room.

**Payload:**
```typescript
{
  roomId: string;
  content: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  messageId?: string;
  error?: string;
}
```

#### `message:typing`
Indicate user typing status.

**Payload:**
```typescript
{
  roomId: string;
  isTyping: boolean;
}
```

#### `room:join`
Join a room and fetch recent messages.

**Payload:**
```typescript
{
  roomId: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  messages?: Array<{
    id: string;
    roomId: string;
    senderId: string;
    content: string;
    createdAt: string;
    sender: {
      id: string;
      username: string;
      email: string;
      avatar?: string;
    };
  }>;
  error?: string;
}
```

---

### Events: Server → Client

#### `message:receive`
Receive a new message in a room.

**Payload:**
```typescript
{
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  createdAt: string;
  sender: {
    id: string;
    username: string;
    email: string;
    avatar?: string;
  };
}
```

#### `message:typing`
Receive typing notification from another user.

**Payload:**
```typescript
{
  roomId: string;
  userId: string;
  isTyping: boolean;
}
```

#### `user:online`
User came online.

**Payload:**
```typescript
{
  userId: string;
  timestamp: string;
}
```

#### `user:offline`
User went offline.

**Payload:**
```typescript
{
  userId: string;
  timestamp: string;
}
```

---

## Calls Gateway (`/calls` namespace)

### Events: Client → Server

#### `call:start`
Initiate a video call.

**Payload:**
```typescript
{
  roomId: string;
  calleeId: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  callSessionId?: string;
  error?: string;
}
```

#### `call:answer`
Answer an incoming call.

**Payload:**
```typescript
{
  callSessionId: string;
  roomId: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  error?: string;
}
```

#### `call:reject`
Reject an incoming call.

**Payload:**
```typescript
{
  callSessionId: string;
  roomId: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  error?: string;
}
```

#### `call:offer`
Send WebRTC offer (SDP).

**Payload:**
```typescript
{
  roomId: string;
  offer: RTCSessionDescriptionInit;
}
```

#### `call:answer-sdp`
Send WebRTC answer (SDP).

**Payload:**
```typescript
{
  roomId: string;
  answer: RTCSessionDescriptionInit;
}
```

#### `call:ice-candidate`
Send ICE candidate for peer connection.

**Payload:**
```typescript
{
  roomId: string;
  candidate: RTCIceCandidateInit;
}
```

#### `call:end`
End an active call.

**Payload:**
```typescript
{
  callSessionId: string;
  roomId: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  error?: string;
}
```

---

### Events: Server → Client

#### `call:incoming`
Receive incoming call notification.

**Payload:**
```typescript
{
  callSessionId: string;
  roomId: string;
  callerId: string;
  caller: {
    id: string;
    username: string;
    email: string;
    avatar?: string;
  };
}
```

#### `call:answered`
Call was answered by the other party.

**Payload:**
```typescript
{
  callSessionId: string;
  userId: string;
}
```

#### `call:rejected`
Call was rejected by the other party.

**Payload:**
```typescript
{
  callSessionId: string;
  userId: string;
}
```

#### `call:offer`
Receive WebRTC offer from peer.

**Payload:**
```typescript
{
  offer: RTCSessionDescriptionInit;
  senderId: string;
}
```

#### `call:answer-sdp`
Receive WebRTC answer from peer.

**Payload:**
```typescript
{
  answer: RTCSessionDescriptionInit;
  senderId: string;
}
```

#### `call:ice-candidate`
Receive ICE candidate from peer.

**Payload:**
```typescript
{
  candidate: RTCIceCandidateInit;
  senderId: string;
}
```

#### `call:ended`
Call ended notification.

**Payload:**
```typescript
{
  callSessionId: string;
  endedBy: string;
}
```

---

## Connection Lifecycle

### On Connect (Chat)
1. User authenticated via JWT
2. User marked as online in Redis
3. User automatically joins all their room channels
4. `user:online` event broadcasted to all users

### On Disconnect (Chat)
1. User removed from online users (if no other sockets)
2. `user:offline` event broadcasted (if fully offline)

### On Connect (Calls)
1. User authenticated via JWT
2. User automatically joins all their room channels

### On Disconnect (Calls)
1. Graceful disconnect handling
