"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search, UserPlus, MessageCircle, Phone, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { friendsApi, usersApi, roomsApi, User, FriendRequest } from "@/lib/api-client"
import { useAuth } from "@/lib/auth-context"

export default function FriendsPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")
  const [friends, setFriends] = useState<User[]>([])
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [addFriendOpen, setAddFriendOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchData()
  }, [authLoading, user, router])

  const fetchData = async () => {
    try {
      const [friendsRes, requestsRes] = await Promise.all([
        friendsApi.getFriends(),
        friendsApi.getPendingRequests(),
      ])
      setFriends(friendsRes.data)
      setPendingRequests(requestsRes.data)
    } catch (error) {
      console.error('Failed to fetch friends data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearchUsers = async () => {
    if (!searchQuery.trim()) return
    setSearching(true)
    try {
      const response = await usersApi.searchUsers(searchQuery)
      setSearchResults(response.data.filter(u => u.id !== user?.id))
    } catch (error) {
      console.error('Failed to search users:', error)
    } finally {
      setSearching(false)
    }
  }

  const handleSendRequest = async (userId: string) => {
    try {
      await friendsApi.sendRequest(userId)
      setSearchResults(searchResults.filter(u => u.id !== userId))
    } catch (error) {
      console.error('Failed to send friend request:', error)
    }
  }

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await friendsApi.acceptRequest(requestId)
      await fetchData()
    } catch (error) {
      console.error('Failed to accept request:', error)
    }
  }

  const handleRejectRequest = async (requestId: string) => {
    try {
      await friendsApi.rejectRequest(requestId)
      setPendingRequests(pendingRequests.filter(r => r.id !== requestId))
    } catch (error) {
      console.error('Failed to reject request:', error)
    }
  }

  const handleStartChat = async (friendId: string) => {
    try {
      const response = await roomsApi.createRoom(friendId)
      router.push(`/app/chat/${response.data.id}`)
    } catch (error) {
      console.error('Failed to create room:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const filteredFriends = friends.filter(friend =>
    friend.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    friend.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="h-16 border-b border-border px-6 py-4 flex items-center justify-between bg-card/50">
        <h1 className="text-xl font-bold">Friends</h1>
        <Dialog open={addFriendOpen} onOpenChange={setAddFriendOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="w-4 h-4 mr-2" />
              Add Friend
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Friend</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Search by username or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearchUsers()}
                />
                <Button onClick={handleSearchUsers} disabled={searching}>
                  {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </Button>
              </div>
              <div className="space-y-2 max-h-96 overflow-auto">
                {searchResults.map((result) => (
                  <div key={result.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                        {result.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{result.username}</p>
                        <p className="text-xs text-muted-foreground">{result.email}</p>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => handleSendRequest(result.id)}>
                      Add
                    </Button>
                  </div>
                ))}
                {searchResults.length === 0 && searchQuery && !searching && (
                  <p className="text-center text-muted-foreground text-sm py-4">No users found</p>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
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
              <TabsTrigger value="online">Online ({filteredFriends.length})</TabsTrigger>
              <TabsTrigger value="all">All ({filteredFriends.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({pendingRequests.length})</TabsTrigger>
            </TabsList>
          </div>

          {/* Online Friends */}
          <TabsContent value="online" className="px-6 py-4 space-y-2">
            {filteredFriends.map((friend) => (
                <div
                  key={friend.id}
                  className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3 group"
                >
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                      {friend.username.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{friend.username}</p>
                    <p className="text-xs text-accent">{friend.statusMessage || 'Online'}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleStartChat(friend.id)}>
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
            {filteredFriends.map((friend) => (
              <div
                key={friend.id}
                className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center gap-3 group"
              >
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                    {friend.username.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{friend.username}</p>
                  <p className="text-xs text-muted-foreground">{friend.statusMessage || friend.email}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleStartChat(friend.id)}>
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
                    {request.sender.username.substring(0, 2).toUpperCase()}
                  </div>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{request.sender.username}</p>
                  <p className="text-xs text-muted-foreground">Wants to connect</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleRejectRequest(request.id)}>
                    Decline
                  </Button>
                  <Button size="sm" onClick={() => handleAcceptRequest(request.id)}>Accept</Button>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
