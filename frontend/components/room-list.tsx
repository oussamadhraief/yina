'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { roomsApi, Room } from '@/lib/api-client';
import { format } from 'date-fns';

interface RoomListProps {
  currentUserId: string;
}

export function RoomList({ currentUserId }: RoomListProps) {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await roomsApi.getRooms();
        setRooms(response.data);
      } catch (error) {
        console.error('Failed to fetch rooms:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const filteredRooms = rooms.filter(room => {
    const otherParticipant = room.participants.find(p => p.userId !== currentUserId);
    return otherParticipant?.user.username.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="w-full lg:w-80 border-r border-border flex flex-col bg-card/30">
      {/* Header */}
      <div className="h-16 border-b border-border px-4 py-3 flex items-center gap-2">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border-0 bg-transparent focus-visible:ring-0 placeholder:text-muted-foreground text-sm"
        />
      </div>

      {/* Rooms List */}
      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {filteredRooms.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground text-sm">No conversations yet</p>
            </div>
          ) : (
            filteredRooms.map((room) => {
              const otherParticipant = room.participants.find(p => p.userId !== currentUserId);
              if (!otherParticipant) return null;

              return (
                <button
                  key={room.id}
                  onClick={() => router.push(`/app/chat/${room.id}`)}
                  className="w-full p-3 rounded-lg text-left transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative mt-1">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                        {otherParticipant.user.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-background"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm truncate">
                          {otherParticipant.user.username}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {otherParticipant.user.email}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(room.updatedAt), 'p')}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
