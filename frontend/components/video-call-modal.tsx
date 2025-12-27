'use client';

import { useEffect, useRef } from 'react';
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useVideoCall } from '@/hooks/use-video-call';
import { cn } from '@/lib/utils';

interface VideoCallModalProps {
  open: boolean;
  onClose: () => void;
  roomId: string;
  calleeId?: string;
  calleeName?: string;
}

export function VideoCallModal({ open, onClose, roomId, calleeId, calleeName }: VideoCallModalProps) {
  const {
    callState,
    localStream,
    remoteStream,
    startCall,
    answerCall,
    rejectCall,
    endCall,
    toggleAudio,
    toggleVideo,
  } = useVideoCall(roomId);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  useEffect(() => {
    if (open && calleeId && !callState.isInCall && !callState.isCalling) {
      startCall(calleeId);
    }
  }, [open, calleeId]);

  const handleEndCall = () => {
    endCall();
    onClose();
  };

  const handleReject = () => {
    rejectCall();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden">
        <div className="relative aspect-video bg-black">
          {/* Remote Video */}
          {remoteStream ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div>
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-2xl font-semibold mx-auto mb-4">
                  {calleeName?.substring(0, 2).toUpperCase()}
                </div>
                <p className="text-white text-center">
                  {callState.isCalling ? 'Calling...' : callState.isReceivingCall ? 'Incoming call' : 'Connecting...'}
                </p>
              </div>
            </div>
          )}

          {/* Local Video (Picture-in-Picture) */}
          {localStream && (
            <div className="absolute top-4 right-4 w-48 aspect-video rounded-lg overflow-hidden border-2 border-white/20">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Call Controls */}
          <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
            <div className="flex items-center justify-center gap-4">
              {callState.isReceivingCall ? (
                <>
                  <Button
                    size="lg"
                    variant="default"
                    className="rounded-full w-14 h-14 bg-green-500 hover:bg-green-600"
                    onClick={answerCall}
                  >
                    <VideoIcon className="w-6 h-6" />
                  </Button>
                  <Button
                    size="lg"
                    variant="destructive"
                    className="rounded-full w-14 h-14"
                    onClick={handleReject}
                  >
                    <PhoneOff className="w-6 h-6" />
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="rounded-full w-14 h-14"
                    onClick={toggleAudio}
                  >
                    <Mic className="w-5 h-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="rounded-full w-14 h-14"
                    onClick={toggleVideo}
                  >
                    <VideoIcon className="w-5 h-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="destructive"
                    className="rounded-full w-14 h-14"
                    onClick={handleEndCall}
                  >
                    <PhoneOff className="w-6 h-6" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
