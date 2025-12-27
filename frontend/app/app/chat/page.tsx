'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { RoomList } from '@/components/room-list';

export default function ChatPage() {
  const router = useRouter();
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    const fetchUser = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = await response.json();
        setCurrentUserId(userData.id);
      } catch (error) {
        console.error('Failed to fetch user:', error);
        router.push('/auth/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  if (loading) {
    return null;
  }

  return (
    <div className="flex h-full overflow-hidden">
      <RoomList currentUserId={currentUserId} />
      
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">Select a conversation to start chatting</p>
        </div>
      </div>

      <div className="lg:hidden flex-1 flex items-center justify-center">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">Select a conversation from the list</p>
        </div>
      </div>
    </div>
  );
}
