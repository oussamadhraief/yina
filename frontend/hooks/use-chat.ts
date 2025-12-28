import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Message } from '@/lib/api-client';
import { NotificationManager } from '@/lib/notifications';
import { toast } from '@/hooks/use-toast';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.100.8:3001';

interface TypingStatus {
  userId: string;
  isTyping: boolean;
}

export const useChat = (roomId: string | null) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const typingTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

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
      
      // Request notification permission
      NotificationManager.requestPermission();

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
      console.log('Received message:', message);
      if (message.roomId === roomId) {
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.find(m => m.id === message.id)) {
            return prev;
          }
          return [...prev, message];
        });
        
        // Show notification if message is from someone else
        const token = localStorage.getItem('accessToken');
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const currentUserId = payload.sub || payload.id;
            
            if (message.senderId !== currentUserId) {
              const senderName = message.sender?.username || 'Someone';
              
              // Always show toast
              toast({
                title: `New message from ${senderName}`,
                description: message.content.substring(0, 50) + (message.content.length > 50 ? '...' : ''),
              });
              
              // Show browser notification if hidden
              if (document.hidden) {
                NotificationManager.showMessageNotification(
                  senderName,
                  message.content,
                  message.roomId
                );
              }
            }
          } catch (e) {
            console.error('Failed to parse token:', e);
          }
        }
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
    async (content: string) => {
      if (!socket || !roomId || !content.trim()) return;

      console.log('Sending message:', { roomId, content });

      socket.emit('message:send', { roomId, content }, (response: any) => {
        console.log('Message send response:', response);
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
