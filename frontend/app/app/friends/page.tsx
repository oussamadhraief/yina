"use client"

import { useState } from "react"
import { Search, UserPlus, MessageCircle, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Friend {
  id: string
  name: string
  avatar: string
  status: string
  online: boolean
  lastSeen?: string
}

export default function FriendsPage() {
  const [searchTerm, setSearchTerm] = useState("")

  const friends: Friend[] = [
    {
      id: "1",
      name: "Sarah Chen",
      avatar: "SC",
      status: "Available",
      online: true,
    },
    {
      id: "2",
      name: "Alex Johnson",
      avatar: "AJ",
      status: "On a call",
      online: true,
    },
    {
      id: "3",
      name: "Emily Davis",
      avatar: "ED",
      status: "Away",
      online: false,
      lastSeen: "30 min ago",
    },
    {
      id: "4",
      name: "Michael Brown",
      avatar: "MB",
      status: "In meeting",
      online: true,
    },
  ]

  const pendingRequests: Friend[] = [
    {
      id: "5",
      name: "Jessica Wilson",
      avatar: "JW",
      status: "Wants to connect",
      online: true,
    },
    {
      id: "6",
      name: "David Miller",
      avatar: "DM",
      status: "Wants to connect",
      online: false,
      lastSeen: "2 hours ago",
    },
  ]

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="h-16 border-b border-border px-6 py-4 flex items-center justify-between bg-card/50">
        <h1 className="text-xl font-bold">Friends</h1>
        <Button>
          <UserPlus className="w-4 h-4 mr-2" />
          Add Friend
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <Tabs defaultValue="online" className="w-full">
          {/* Search */}
          <div className="sticky top-0 bg-background/95 backdrop-blur px-6 py-4 border-b border-border z-10">
            <div className="relative flex items-center gap-2">
              <Search className="w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search friends..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border-0 bg-transparent focus-visible:ring-0"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="px-6 pt-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="online">Online ({friends.filter((f) => f.online).length})</TabsTrigger>
              <TabsTrigger value="all">All ({friends.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({pendingRequests.length})</TabsTrigger>
            </TabsList>
          </div>

          {/* Online Friends */}
          <TabsContent value="online" className="px-6 py-4 space-y-2">
            {friends
              .filter((f) => f.online)
              .map((friend) => (
                <div
                  key={friend.id}
                  className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3 group"
                >
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                      {friend.avatar}
                    </div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{friend.name}</p>
                    <p className="text-xs text-accent">{friend.status}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
          </TabsContent>

          {/* All Friends */}
          <TabsContent value="all" className="px-6 py-4 space-y-2">
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3 group"
              >
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                    {friend.avatar}
                  </div>
                  {friend.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{friend.name}</p>
                  <p className="text-xs text-muted-foreground">{friend.online ? friend.status : friend.lastSeen}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Phone className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </TabsContent>

          {/* Pending Requests */}
          <TabsContent value="pending" className="px-6 py-4 space-y-2">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3"
              >
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/50 to-accent/50 flex items-center justify-center text-white text-xs font-semibold">
                    {request.avatar}
                  </div>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{request.name}</p>
                  <p className="text-xs text-muted-foreground">{request.status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    Decline
                  </Button>
                  <Button size="sm">Accept</Button>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
