'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVideoCall } from '@/hooks/use-video-call';
import { cn } from '@/lib/utils';

interface VideoCallModalProps {
  open: boolean;
  onClose: () => void;
  roomId: string;
  calleeId?: string;
  calleeName?: string;
  otherUser: any;
}

export function VideoCallModal({ open, onClose, roomId, calleeId, calleeName, otherUser }: VideoCallModalProps) {
  const { callState, localStream, remoteStream, startCall, answerCall, rejectCall, endCall, toggleAudio, toggleVideo } = useVideoCall(roomId);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [callDuration, setCallDuration] = useState(0);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callState.isInCall) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState.isInCall]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleAudio = () => {
    toggleAudio();
    setIsAudioEnabled(!isAudioEnabled);
  };

  const handleToggleVideo = () => {
    toggleVideo();
    setIsVideoEnabled(!isVideoEnabled);
  };

  useEffect(() => {
    if (open && calleeId && !callState.isInCall && !callState.isCalling) {
      startCall(calleeId);
    }
  }, [open, calleeId]);

  const handleEndCall = () => {
    endCall();
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black">
      <div className="h-full flex flex-col relative">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 h-16 bg-gradient-to-b from-black/80 to-transparent px-6 py-4 flex items-center justify-between">
          <div className="text-white">
            <p className="font-semibold">{otherUser?.username || calleeName || 'Call'}</p>
            <p className="text-xs text-white/70">
              {callState.isInCall ? formatDuration(callDuration) : callState.isCalling ? 'Calling...' : 'Setting up call'}
            </p>
          </div>
        </div>

        {/* Video Display */}
        <div className="flex-1 relative">
          {/* Remote Video */}
          {remoteStream ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-2xl font-semibold mx-auto mb-4">
                  {(calleeName || otherUser?.username || 'U')?.substring(0, 2).toUpperCase()}
                </div>
                <p className="text-white text-lg">{calleeName || otherUser?.username}</p>
                <p className="text-white/60 text-sm mt-2">
                  {callState.isCalling ? 'Calling...' : callState.isReceivingCall ? 'Incoming call' : 'Connecting...'}
                </p>
              </div>
            </div>
          )}

          {/* Local Video (Picture-in-Picture) */}
          {localStream && (
            <div className="absolute top-20 right-4 w-48 aspect-video rounded-xl overflow-hidden border-2 border-white/20 shadow-2xl">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: 'scaleX(-1)' }}
              />
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/80 to-transparent px-6 py-4 flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={handleToggleAudio}
            className={cn(
              'w-14 h-14 rounded-full border-2 bg-white/10 hover:bg-white/20',
              !isAudioEnabled && 'bg-red-500 hover:bg-red-600 border-red-500'
            )}
          >
            {isAudioEnabled ? (
              <Mic className="w-5 h-5 text-white" />
            ) : (
              <MicOff className="w-5 h-5 text-white" />
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleToggleVideo}
            className={cn(
              'w-14 h-14 rounded-full border-2 bg-white/10 hover:bg-white/20',
              !isVideoEnabled && 'bg-red-500 hover:bg-red-600 border-red-500'
            )}
          >
            {isVideoEnabled ? (
              <Video className="w-5 h-5 text-white" />
            ) : (
              <VideoOff className="w-5 h-5 text-white" />
            )}
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={handleEndCall}
            className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700"
          >
            <PhoneOff className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
