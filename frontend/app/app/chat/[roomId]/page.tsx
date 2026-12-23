'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { roomsApi, Room } from '@/lib/api-client';
import { ChatWindow } from '@/components/chat-window';
import { VideoCallModal } from '@/components/video-call-modal';
import { Loader2 } from 'lucide-react';

export default function ChatRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;
  
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [showVideoCall, setShowVideoCall] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    const fetchRoom = async () => {
      try {
        const response = await roomsApi.getRoom(roomId);
        setRoom(response.data);
        
        // Get current user ID from token or API
        const userResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = await userResponse.json();
        setCurrentUserId(userData.id);
      } catch (error) {
        console.error('Failed to fetch room:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
  }, [roomId, router]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">Room not found</p>
      </div>
    );
  }

  const otherParticipant = room.participants.find(p => p.userId !== currentUserId);

  return (
    <>
      <ChatWindow 
        room={room} 
        currentUserId={currentUserId}
        onStartCall={() => setShowVideoCall(true)}
      />
      
      {showVideoCall && otherParticipant && (
        <VideoCallModal
          open={showVideoCall}
          onClose={() => setShowVideoCall(false)}
          roomId={room.id}
          calleeId={otherParticipant.userId}
          calleeName={otherParticipant.user.username}
          otherUser={otherParticipant.user}
        />
      )}
    </>
  );
}
