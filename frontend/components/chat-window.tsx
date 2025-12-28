'use client';

import { useEffect, useState, useRef } from 'react';
import { Phone, Video, Info, Send, Smile, Paperclip, MoreVertical, Mic, Check, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useChat } from '@/hooks/use-chat';
import { Room, Message as MessageType } from '@/lib/api-client';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface ChatWindowProps {
  room: Room;
  currentUserId: string;
  onStartCall: () => void;
}

export function ChatWindow({ room, currentUserId, onStartCall }: ChatWindowProps) {
  const { messages, sendMessage, setTyping, isConnected, typingUsers } = useChat(room.id);
  const [messageInput, setMessageInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const otherParticipant = room.participants.find(p => p.userId !== currentUserId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageInput.trim()) return;
    const message = messageInput;
    setMessageInput('');
    setTyping(false);
    await sendMessage(message);
  };

  const handleVoiceRecord = () => {
    if (isRecording) {
      setIsRecording(false);
      // TODO: Stop recording and send voice message
    } else {
      setIsRecording(true);
      // TODO: Start recording
    }
  };

  const addEmoji = (emoji: string) => {
    setMessageInput(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    if (e.target.value) {
      setTyping(true);
    } else {
      setTyping(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="h-16 border-b border-border px-6 py-4 flex items-center justify-between bg-card/50">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
              {otherParticipant?.user.username.substring(0, 2).toUpperCase()}
            </div>
            {isConnected && (
              <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-background"></div>
            )}
          </div>
          <div>
            <p className="font-semibold text-sm">{otherParticipant?.user.username}</p>
            <p className="text-xs text-muted-foreground">
              {isConnected ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onStartCall}>
            <Video className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <Info className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-4">
          {messages.map((msg, index) => {
            const isOwn = msg.senderId === currentUserId;
            return (
              <div 
                key={msg.id} 
                className={cn(
                  'flex animate-in slide-in-from-bottom-2 duration-300',
                  isOwn ? 'justify-end' : 'justify-start'
                )}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div
                  className={cn(
                    'group relative max-w-xs px-4 py-2 rounded-2xl shadow-sm transition-all hover:shadow-md',
                    isOwn
                      ? 'bg-primary text-primary-foreground rounded-br-sm'
                      : 'bg-muted text-foreground rounded-bl-sm'
                  )}
                >
                  <p className="text-sm break-words">{msg.content}</p>
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <p
                      className={cn(
                        'text-xs',
                        isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
                      )}
                    >
                      {format(new Date(msg.createdAt), 'p')}
                    </p>
                    {isOwn && (
                      <CheckCheck className="w-3 h-3 text-primary-foreground/70" />
                    )}
                  </div>
                  
                  {/* Emoji reaction placeholder */}
                  <div className="absolute -bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="text-xs bg-background border border-border rounded-full px-2 py-0.5 shadow-sm hover:bg-muted">
                      ❤️
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
          {typingUsers.size > 0 && (
            <div className="flex justify-start">
              <div className="bg-muted text-foreground px-4 py-2 rounded-lg rounded-bl-none">
                <p className="text-sm text-muted-foreground">typing...</p>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Message Input */}
      <div className="border-t border-border px-6 py-4 bg-card/30">
        {showEmojiPicker && (
          <div className="mb-2 p-2 bg-background border border-border rounded-lg shadow-lg animate-in slide-in-from-bottom-2">
            <div className="flex flex-wrap gap-2">
              {['😀', '😂', '❤️', '👍', '🎉', '😊', '🔥', '💯', '👏', '✨'].map(emoji => (
                <button
                  key={emoji}
                  onClick={() => addEmoji(emoji)}
                  className="text-2xl hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" disabled>
            <Paperclip className="w-4 h-4" />
          </Button>
          <Input
            placeholder="Type a message..."
            value={messageInput}
            onChange={handleInputChange}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            className="flex-1"
            autoFocus
          />
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          >
            <Smile className="w-4 h-4" />
          </Button>
          {messageInput.trim() ? (
            <Button 
              onClick={handleSendMessage} 
              size="icon"
              className="bg-primary hover:bg-primary/90 transition-all hover:scale-105"
            >
              <Send className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleVoiceRecord}
              className={cn(isRecording && 'text-red-500 animate-pulse')}
            >
              <Mic className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
