"use client"

import { useState } from "react"
import { VideoCall } from "@/components/video-call"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function VideoCallPage() {
  const [callDuration, setCallDuration] = useState("0:00")

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="h-16 border-b border-border px-6 py-4 flex items-center gap-4 bg-card/50">
        <Link href="/app/calls">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <p className="font-semibold text-sm">Sarah Chen</p>
          <p className="text-xs text-muted-foreground">In call • {callDuration}</p>
        </div>
      </div>

      {/* Video call area */}
      <div className="flex-1 overflow-hidden p-4">
        <VideoCall remoteName="Sarah Chen" remoteAvatar="SC" callDuration={callDuration} />
      </div>
    </div>
  )
}
