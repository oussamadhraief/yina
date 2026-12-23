"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { PhoneOff, Phone, MessageCircle, MoreVertical, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { callsApi, CallSession } from "@/lib/api-client"
import { useAuth } from "@/lib/auth-context"
import { format, formatDistanceToNow } from "date-fns"

export default function CallsPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [callHistory, setCallHistory] = useState<CallSession[]>([])
  const [loading, setLoading] = useState(true)
  const [incomingCall, setIncomingCall] = useState<{
    id: string
    name: string
    avatar: string
  } | null>(null)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchCallHistory()
  }, [authLoading, user, router])

  const fetchCallHistory = async () => {
    try {
      const response = await callsApi.getCallHistory(50)
      setCallHistory(response.data)
    } catch (error) {
      console.error('Failed to fetch call history:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A'
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes} min ${secs} sec`
  }

  const getCallType = (call: CallSession): 'incoming' | 'outgoing' | 'missed' => {
    if (call.status === 'missed') return 'missed'
    if (call.status === 'rejected') return 'missed'
    return call.callerId === user?.id ? 'outgoing' : 'incoming'
  }

  const getOtherUser = (call: CallSession) => {
    return call.callerId === user?.id ? call.callee : call.caller
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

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
                {callHistory.map((call) => {
                  const otherUser = getOtherUser(call)
                  const type = getCallType(call)
                  return (
                  <div
                    key={call.id}
                    className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                      {otherUser?.username?.substring(0, 2).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm">{otherUser?.username || 'Unknown'}</p>
                        {type === "incoming" && <CheckCircle className="w-4 h-4 text-accent" />}
                        {type === "outgoing" && <Phone className="w-4 h-4 text-accent rotate-180" />}
                        {type === "missed" && <XCircle className="w-4 h-4 text-destructive" />}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {call.duration && (
                          <>
                            <Clock className="w-3 h-3" />
                            <span>{formatDuration(call.duration)}</span>
                            <span>•</span>
                          </>
                        )}
                        <span>{formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}</span>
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
                  )
                })}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Missed Calls */}
          <TabsContent value="missed" className="px-6 py-4">
            <ScrollArea className="h-full">
              <div className="space-y-2 pr-4">
                {callHistory
                  .filter((c) => getCallType(c) === "missed")
                  .map((call) => {
                    const otherUser = getOtherUser(call)
                    return (
                    <div
                      key={call.id}
                      className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-destructive/50 to-destructive/30 flex items-center justify-center text-white text-xs font-semibold">
                        {otherUser?.username?.substring(0, 2).toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{otherUser?.username || 'Unknown'}</p>
                        <p className="text-xs text-destructive">Missed call - {formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}</p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Phone className="w-4 h-4" />
                      </Button>
                    </div>
                    )
                  })}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Recent */}
          <TabsContent value="recent" className="px-6 py-4">
            <ScrollArea className="h-full">
              <div className="space-y-2 pr-4">
                {callHistory.slice(0, 10).map((call) => {
                  const otherUser = getOtherUser(call)
                  return (
                  <div
                    key={call.id}
                    className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                      {otherUser?.username?.substring(0, 2).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{otherUser?.username || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground">
                        {call.duration ? formatDuration(call.duration) : 'N/A'} • {formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                  )
                })}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
