// frontend-examples/api-client.ts
// Axios client with authentication interceptor

import axios, { AxiosError } from 'axios';
import { authService } from './auth-service';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = authService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const newAccessToken = await authService.refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        authService.logout();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export interface Room {
  id: string;
  name?: string;
  type: 'one_to_one' | 'group';
  participants: Array<{
    id: string;
    userId: string;
    roomId: string;
    isAdmin: boolean;
    user: {
      id: string;
      email: string;
      username: string;
      avatar?: string;
    };
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender?: {
    id: string;
    username: string;
    email: string;
    avatar?: string;
  };
}

export interface CallSession {
  id: string;
  roomId: string;
  callerId: string;
  calleeId: string;
  status: 'initiated' | 'ringing' | 'active' | 'ended' | 'missed' | 'rejected';
  startedAt?: string;
  endedAt?: string;
  duration?: number;
  createdAt: string;
}

export const roomsApi = {
  createRoom: (otherUserId: string, name?: string) =>
    apiClient.post<Room>('/rooms', { otherUserId, name }),
  
  getRooms: () =>
    apiClient.get<Room[]>('/rooms'),
  
  getRoom: (roomId: string) =>
    apiClient.get<Room>(`/rooms/${roomId}`),
};

export const usersApi = {
  getMe: () =>
    apiClient.get('/users/me'),
  
  getAllUsers: () =>
    apiClient.get('/users'),
  
  searchUsers: (query: string) =>
    apiClient.get(`/users/search?q=${encodeURIComponent(query)}`),
};

export const callsApi = {
  getCallHistory: (limit?: number) =>
    apiClient.get<CallSession[]>(`/calls/history${limit ? `?limit=${limit}` : ''}`),
  
  getRoomCallHistory: (roomId: string, limit?: number) =>
    apiClient.get<CallSession[]>(`/calls/room/${roomId}${limit ? `?limit=${limit}` : ''}`),
};
