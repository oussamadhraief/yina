import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { User } from '@/lib/api-client';
import { NotificationManager } from '@/lib/notifications';
import { toast } from '@/hooks/use-toast';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.100.8:3001';

interface CallState {
  isInCall: boolean;
  callSessionId: string | null;
  isCalling: boolean;
  isReceivingCall: boolean;
  caller: User | null;
}

const rtcConfig: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export const useVideoCall = (roomId: string | null) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [callState, setCallState] = useState<CallState>({
    isInCall: false,
    callSessionId: null,
    isCalling: false,
    isReceivingCall: false,
    caller: null,
  });
  
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    if (!roomId) return;

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const newSocket = io(`${SOCKET_URL}/calls`, {
      auth: { token },
    });

    newSocket.on('connect', () => {
      console.log('Connected to calls');
    });

    newSocket.on('call:incoming', (data) => {
      setCallState((prev) => ({
        ...prev,
        isReceivingCall: true,
        callSessionId: data.callSessionId,
        caller: data.caller,
      }));
      
      // Show notifications for incoming call
      const callerName = data.caller?.username || 'Someone';
      NotificationManager.showCallNotification(callerName, 'video', data.callSessionId);
      
      toast({
        title: 'Incoming video call',
        description: `${callerName} is calling you`,
      });
    });

    newSocket.on('call:answered', async () => {
      console.log('Call answered, creating offer');
      await createOffer();
    });

    newSocket.on('call:rejected', () => {
      console.log('Call rejected');
      endCall();
    });

    newSocket.on('call:offer', async (data) => {
      console.log('Received offer');
      await handleOffer(data.offer);
    });

    newSocket.on('call:answer-sdp', async (data) => {
      console.log('Received answer');
      await handleAnswer(data.answer);
    });

    newSocket.on('call:ice-candidate', async (data) => {
      console.log('Received ICE candidate');
      await handleIceCandidate(data.candidate);
    });

    newSocket.on('call:ended', () => {
      console.log('Call ended');
      endCall();
    });

    setSocket(newSocket);

    return () => {
      endCall();
      newSocket.close();
    };
  }, [roomId]);

  const initPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(rtcConfig);

    pc.onicecandidate = (event) => {
      if (event.candidate && socket && roomId) {
        socket.emit('call:ice-candidate', {
          roomId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      console.log('Received remote track');
      remoteStreamRef.current = event.streams[0];
      setRemoteStream(event.streams[0]);
    };

    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        endCall();
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  }, [socket, roomId]);

  const startCall = useCallback(
    async (calleeId: string) => {
      if (!socket || !roomId) return;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        localStreamRef.current = stream;
        setLocalStream(stream);

        // Play outgoing call sound
        const { AudioManager } = await import('@/lib/audio-manager');
        AudioManager.playOutgoingCallRing();

        socket.emit('call:start', { roomId, calleeId }, (response: any) => {
          if (response.success) {
            setCallState((prev) => ({
              ...prev,
              isCalling: true,
              callSessionId: response.callSessionId,
            }));
          }
        });
      } catch (error) {
        console.error('Failed to get media devices:', error);
      }
    },
    [socket, roomId]
  );

  const answerCall = useCallback(async () => {
    if (!socket || !roomId || !callState.callSessionId) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      localStreamRef.current = stream;
      setLocalStream(stream);

      const pc = initPeerConnection();
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      socket.emit('call:answer', {
        callSessionId: callState.callSessionId,
        roomId,
      });

      setCallState((prev) => ({
        ...prev,
        isInCall: true,
        isReceivingCall: false,
        isCalling: false,
      }));
    } catch (error) {
      console.error('Failed to answer call:', error);
    }
  }, [socket, roomId, callState.callSessionId, initPeerConnection]);

  const rejectCall = useCallback(() => {
    if (!socket || !roomId || !callState.callSessionId) return;

    socket.emit('call:reject', {
      callSessionId: callState.callSessionId,
      roomId,
    });

    setCallState({
      isInCall: false,
      callSessionId: null,
      isCalling: false,
      isReceivingCall: false,
      caller: null,
    });
  }, [socket, roomId, callState.callSessionId]);

  const createOffer = async () => {
    if (!socket || !roomId || !localStreamRef.current) return;

    const pc = initPeerConnection();
    localStreamRef.current.getTracks().forEach((track) => {
      pc.addTrack(track, localStreamRef.current!);
    });

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    socket.emit('call:offer', { roomId, offer });

    setCallState((prev) => ({
      ...prev,
      isInCall: true,
      isCalling: false,
    }));
  };

  const handleOffer = async (offer: RTCSessionDescriptionInit) => {
    if (!socket || !roomId) return;

    const pc = peerConnectionRef.current || initPeerConnection();
    
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    socket.emit('call:answer-sdp', { roomId, answer });
  };

  const handleAnswer = async (answer: RTCSessionDescriptionInit) => {
    if (!peerConnectionRef.current) return;

    await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
  };

  const handleIceCandidate = async (candidate: RTCIceCandidateInit) => {
    if (!peerConnectionRef.current) return;

    try {
      await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (error) {
      console.error('Failed to add ICE candidate:', error);
    }
  };

  const endCall = useCallback(() => {
    if (socket && roomId && callState.callSessionId) {
      socket.emit('call:end', {
        callSessionId: callState.callSessionId,
        roomId,
      });
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      setLocalStream(null);
    }

    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    remoteStreamRef.current = null;
    setRemoteStream(null);

    setCallState({
      isInCall: false,
      callSessionId: null,
      isCalling: false,
      isReceivingCall: false,
      caller: null,
    });
  }, [socket, roomId, callState.callSessionId]);

  const toggleAudio = useCallback(() => {
    if (!localStreamRef.current) return;
    
    const audioTrack = localStreamRef.current.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
    }
  }, []);

  const toggleVideo = useCallback(() => {
    if (!localStreamRef.current) return;
    
    const videoTrack = localStreamRef.current.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
    }
  }, []);

  return {
    socket,
    callState,
    localStream,
    remoteStream,
    startCall,
    answerCall,
    rejectCall,
    endCall,
    toggleAudio,
    toggleVideo,
  };
};
