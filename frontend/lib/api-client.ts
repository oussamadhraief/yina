import axios, { AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.100.8:3001';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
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
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        if (typeof window !== 'undefined') {
          window.location.href = '/auth/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export interface User {
  id: string;
  email: string;
  username: string;
  statusMessage?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  name?: string;
  type: 'one_to_one' | 'group';
  participants: Array<{
    id: string;
    userId: string;
    roomId: string;
    isAdmin: boolean;
    user: User;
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
  sender?: User;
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
  caller?: User;
  callee?: User;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  sender: User;
  receiver: User;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface UpdateProfileDto {
  username?: string;
  statusMessage?: string;
  avatarUrl?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export const authApi = {
  register: (email: string, username: string, password: string) =>
    apiClient.post('/auth/register', { email, username, password }),
  
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  
  refresh: (refreshToken: string) =>
    apiClient.post('/auth/refresh', { refreshToken }),
};

export const usersApi = {
  getMe: () => apiClient.get<User>('/users/me'),
  
  getAllUsers: () => apiClient.get<User[]>('/users'),
  
  searchUsers: (query: string) =>
    apiClient.get<User[]>(`/users/search?q=${encodeURIComponent(query)}`),
};

export const roomsApi = {
  createRoom: (otherUserId: string, name?: string) =>
    apiClient.post<Room>('/rooms', { otherUserId, name }),
  
  getRooms: () => apiClient.get<Room[]>('/rooms'),
  
  getRoom: (roomId: string) => apiClient.get<Room>(`/rooms/${roomId}`),
};

export const friendsApi = {
  getFriends: () => apiClient.get<User[]>('/friends'),
  getPendingRequests: () => apiClient.get<FriendRequest[]>('/friends/requests/pending'),
  getSentRequests: () => apiClient.get<FriendRequest[]>('/friends/requests/sent'),
  sendRequest: (userId: string) => apiClient.post(`/friends/request/${userId}`),
  acceptRequest: (requestId: string) => apiClient.post(`/friends/accept/${requestId}`),
  rejectRequest: (requestId: string) => apiClient.post(`/friends/reject/${requestId}`),
  removeFriend: (friendId: string) => apiClient.delete(`/friends/${friendId}`),
};

export const profileApi = {
  updateProfile: (data: UpdateProfileDto) => apiClient.put('/users/profile', data),
  changePassword: (data: ChangePasswordDto) => apiClient.post('/users/change-password', data),
};

export const callsApi = {
  getCallHistory: (limit?: number) =>
    apiClient.get<CallSession[]>(`/calls/history${limit ? `?limit=${limit}` : ''}`),
  
  getRoomCallHistory: (roomId: string, limit?: number) =>
    apiClient.get<CallSession[]>(`/calls/room/${roomId}${limit ? `?limit=${limit}` : ''}`),
};
