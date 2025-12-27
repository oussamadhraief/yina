"use client"

import { useState } from "react"
import { PhoneOff, Phone, MessageCircle, MoreVertical, Clock, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CallHistory {
  id: string
  name: string
  avatar: string
  type: "incoming" | "outgoing" | "missed"
  duration?: string
  timestamp: string
}

export default function CallsPage() {
  const [incomingCall, setIncomingCall] = useState<{
    id: string
    name: string
    avatar: string
  } | null>(null)

  const callHistory: CallHistory[] = [
    {
      id: "1",
      name: "Sarah Chen",
      avatar: "SC",
      type: "incoming",
      duration: "12 min 34 sec",
      timestamp: "Today at 2:30 PM",
    },
    {
      id: "2",
      name: "Alex Johnson",
      avatar: "AJ",
      type: "outgoing",
      duration: "5 min 12 sec",
      timestamp: "Today at 1:15 PM",
    },
    {
      id: "3",
      name: "Emily Davis",
      avatar: "ED",
      type: "missed",
      timestamp: "Today at 11:45 AM",
    },
    {
      id: "4",
      name: "Michael Brown",
      avatar: "MB",
      type: "incoming",
      duration: "45 min 20 sec",
      timestamp: "Yesterday at 3:00 PM",
    },
  ]

  const handleIncomingCall = () => {
    setIncomingCall({
      id: "1",
      name: "Sarah Chen",
      avatar: "SC",
    })
  }

  if (incomingCall) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-b from-primary/10 to-accent/10">
        <div className="text-center space-y-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto animate-subtle-float">
            <span className="text-white text-3xl font-bold">{incomingCall.avatar}</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold">{incomingCall.name}</h1>
            <p className="text-muted-foreground mt-2">Calling...</p>
          </div>

          <div className="flex items-center justify-center gap-6 pt-8">
            <Button
              variant="outline"
              size="lg"
              className="h-14 w-14 rounded-full bg-transparent"
              onClick={() => setIncomingCall(null)}
            >
              <PhoneOff className="w-6 h-6" />
            </Button>
            <Button size="lg" className="h-14 w-14 rounded-full bg-accent" onClick={() => setIncomingCall(null)}>
              <Phone className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="h-16 border-b border-border px-6 py-4 flex items-center justify-between bg-card/50">
        <h1 className="text-xl font-bold">Calls</h1>
        <Button onClick={handleIncomingCall}>
          <Phone className="w-4 h-4 mr-2" />
          Simulate Call
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <Tabs defaultValue="all" className="w-full">
          {/* Tabs */}
          <div className="sticky top-0 bg-background/95 backdrop-blur px-6 pt-4 border-b border-border z-10">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="missed">Missed</TabsTrigger>
              <TabsTrigger value="recent">Recent</TabsTrigger>
            </TabsList>
          </div>

          {/* All Calls */}
          <TabsContent value="all" className="px-6 py-4">
            <ScrollArea className="h-full">
              <div className="space-y-2 pr-4">
                {callHistory.map((call) => (
                  <div
                    key={call.id}
                    className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                      {call.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm">{call.name}</p>
                        {call.type === "incoming" && <CheckCircle className="w-4 h-4 text-accent" />}
                        {call.type === "outgoing" && <Phone className="w-4 h-4 text-accent rotate-180" />}
                        {call.type === "missed" && <XCircle className="w-4 h-4 text-destructive" />}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {call.duration && (
                          <>
                            <Clock className="w-3 h-3" />
                            <span>{call.duration}</span>
                            <span>•</span>
                          </>
                        )}
                        <span>{call.timestamp}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Phone className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Missed Calls */}
          <TabsContent value="missed" className="px-6 py-4">
            <ScrollArea className="h-full">
              <div className="space-y-2 pr-4">
                {callHistory
                  .filter((c) => c.type === "missed")
                  .map((call) => (
                    <div
                      key={call.id}
                      className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-destructive/50 to-destructive/30 flex items-center justify-center text-white text-xs font-semibold">
                        {call.avatar}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{call.name}</p>
                        <p className="text-xs text-destructive">Missed call - {call.timestamp}</p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Phone className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Recent */}
          <TabsContent value="recent" className="px-6 py-4">
            <ScrollArea className="h-full">
              <div className="space-y-2 pr-4">
                {callHistory.slice(0, 3).map((call) => (
                  <div
                    key={call.id}
                    className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                      {call.avatar}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{call.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {call.duration} • {call.timestamp}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
