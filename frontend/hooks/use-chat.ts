import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Message } from '@/lib/api-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface TypingStatus {
  userId: string;
  isTyping: boolean;
}

export const useChat = (roomId: string | null) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!roomId) return;

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const newSocket = io(`${SOCKET_URL}/chat`, {
      auth: { token },
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to chat');

      newSocket.emit('room:join', { roomId }, (response: any) => {
        if (response.success && response.messages) {
          setMessages(response.messages.reverse());
        }
      });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from chat');
    });

    newSocket.on('message:receive', (message: Message) => {
      if (message.roomId === roomId) {
        setMessages((prev) => [...prev, message]);
      }
    });

    newSocket.on('message:typing', (data: { roomId: string; userId: string; isTyping: boolean }) => {
      if (data.roomId === roomId) {
        setTypingUsers((prev) => {
          const newSet = new Set(prev);
          if (data.isTyping) {
            newSet.add(data.userId);
          } else {
            newSet.delete(data.userId);
          }
          return newSet;
        });
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [roomId]);

  const sendMessage = useCallback(
    (content: string) => {
      if (!socket || !roomId || !content.trim()) return;

      socket.emit('message:send', { roomId, content }, (response: any) => {
        if (!response.success) {
          console.error('Failed to send message:', response.error);
        }
      });
    },
    [socket, roomId]
  );

  const setTyping = useCallback(
    (isTyping: boolean) => {
      if (!socket || !roomId) return;

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      socket.emit('message:typing', { roomId, isTyping });

      if (isTyping) {
        typingTimeoutRef.current = setTimeout(() => {
          socket.emit('message:typing', { roomId, isTyping: false });
        }, 3000);
      }
    },
    [socket, roomId]
  );

  return {
    socket,
    messages,
    isConnected,
    typingUsers,
    sendMessage,
    setTyping,
  };
};
