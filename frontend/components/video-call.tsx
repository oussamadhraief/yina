"use client"

import { useState } from "react"
import { PhoneOff, Mic, MicOff, Video, VideoOff, Share2, Settings, Users } from "lucide-react"
import { Button } from "@/components/ui/button"

interface VideoCallProps {
  remoteName: string
  remoteAvatar: string
  callDuration?: string
}

export function VideoCall({ remoteName, remoteAvatar, callDuration = "0:00" }: VideoCallProps) {
  const [isMuted, setIsMuted] = useState(false)
  const [isCameraOff, setIsCameraOff] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [participantCount, setParticipantCount] = useState(1)

  return (
    <div className="relative w-full h-full bg-black overflow-hidden rounded-lg">
      {/* Remote video */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-accent/5 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 text-white text-3xl font-bold">
            {remoteAvatar}
          </div>
          <h3 className="text-white text-xl font-semibold">{remoteName}</h3>
          <p className="text-white/70 text-sm mt-2">{callDuration}</p>
        </div>
      </div>

      {/* Local video - PIP style */}
      <div className="absolute bottom-4 right-4 w-32 h-40 rounded-lg border-2 border-white/20 bg-muted overflow-hidden shadow-lg">
        <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
          <div className="text-center">
            <span className="text-white text-lg font-bold">JD</span>
          </div>
        </div>
      </div>

      {/* Top bar - Call info & participants */}
      <div className="absolute top-0 left-0 right-0 h-14 bg-gradient-to-b from-black/40 to-transparent flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse"></div>
          <span className="text-white text-sm font-medium">{callDuration}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
            <Users className="w-4 h-4" />
          </Button>
          <span className="text-white text-sm">{participantCount}</span>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-center gap-4 px-4">
        <Button
          variant={isMuted ? "destructive" : "secondary"}
          size="lg"
          className="rounded-full w-14 h-14"
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </Button>

        <Button
          variant={isCameraOff ? "destructive" : "secondary"}
          size="lg"
          className="rounded-full w-14 h-14"
          onClick={() => setIsCameraOff(!isCameraOff)}
        >
          {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
        </Button>

        <Button
          variant="secondary"
          className={`rounded-full w-14 h-14 ${isScreenSharing ? "bg-accent text-accent-foreground hover:bg-accent/90" : ""}`}
          size="lg"
          onClick={() => setIsScreenSharing(!isScreenSharing)}
        >
          <Share2 className="w-5 h-5" />
        </Button>

        <Button variant="secondary" size="lg" className="rounded-full w-14 h-14">
          <Settings className="w-5 h-5" />
        </Button>

        <Button variant="destructive" size="lg" className="rounded-full w-14 h-14 ml-4">
          <PhoneOff className="w-5 h-5" />
        </Button>
      </div>
    </div>
  )
}
