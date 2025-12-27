"use client"

import { useState } from "react"
import { Search, Phone, Info, Send, Smile, Paperclip, MoreVertical, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Conversation {
  id: string
  name: string
  avatar: string
  lastMessage: string
  timestamp: string
  unread: number
  online: boolean
}

interface Message {
  id: string
  sender: string
  content: string
  timestamp: string
  isOwn: boolean
}

export default function ChatPage() {
  const [selectedChat, setSelectedChat] = useState<string>("1")
  const [messageInput, setMessageInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "Sarah",
      content: "Hey! How are you doing?",
      timestamp: "2:30 PM",
      isOwn: false,
    },
    {
      id: "2",
      sender: "You",
      content: "Hi Sarah! Doing great, just finished the project",
      timestamp: "2:35 PM",
      isOwn: true,
    },
    {
      id: "3",
      sender: "Sarah",
      content: "That's awesome! Want to jump on a quick call?",
      timestamp: "2:36 PM",
      isOwn: false,
    },
  ])

  const conversations: Conversation[] = [
    {
      id: "1",
      name: "Sarah Chen",
      avatar: "SC",
      lastMessage: "That's awesome! Want to jump on a quick call?",
      timestamp: "2:36 PM",
      unread: 1,
      online: true,
    },
    {
      id: "2",
      name: "Dev Team",
      avatar: "DT",
      lastMessage: "Meeting is at 3 PM",
      timestamp: "1:15 PM",
      unread: 0,
      online: false,
    },
    {
      id: "3",
      name: "Alex Johnson",
      avatar: "AJ",
      lastMessage: "Sounds good!",
      timestamp: "Yesterday",
      unread: 0,
      online: true,
    },
  ]

  const handleSendMessage = () => {
    if (!messageInput.trim()) return

    const newMessage: Message = {
      id: String(messages.length + 1),
      sender: "You",
      content: messageInput,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      isOwn: true,
    }

    setMessages([...messages, newMessage])
    setMessageInput("")
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Chat List */}
      <div className="w-full lg:w-80 border-r border-border flex flex-col bg-card/30">
        {/* Header */}
        <div className="h-16 border-b border-border px-4 py-3 flex items-center gap-2">
          <Search className="w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            className="border-0 bg-transparent focus-visible:ring-0 placeholder:text-muted-foreground text-sm"
          />
        </div>

        {/* Conversations List */}
        <ScrollArea className="flex-1">
          <div className="space-y-1 p-2">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedChat(conv.id)}
                className={`w-full p-3 rounded-lg text-left transition-colors ${
                  selectedChat === conv.id ? "bg-primary/10" : "hover:bg-muted/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="relative mt-1">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                      {conv.avatar}
                    </div>
                    {conv.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm truncate">{conv.name}</p>
                      {conv.unread > 0 && (
                        <span className="px-2 py-1 rounded-full bg-accent/20 text-accent text-xs font-semibold">
                          {conv.unread}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{conv.lastMessage}</p>
                    <p className="text-xs text-muted-foreground mt-1">{conv.timestamp}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Window */}
      <div className="hidden lg:flex flex-1 flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-border px-6 py-4 flex items-center justify-between bg-card/50">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold">
                    {conversations.find((c) => c.id === selectedChat)?.avatar}
                  </div>
                  {conversations.find((c) => c.id === selectedChat)?.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-sm">{conversations.find((c) => c.id === selectedChat)?.name}</p>
                  <p className="text-xs text-muted-foreground">Online</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon">
                  <Phone className="w-4 h-4" />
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
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.isOwn ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        msg.isOwn
                          ? "bg-primary text-primary-foreground rounded-br-none"
                          : "bg-muted text-foreground rounded-bl-none"
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p
                        className={`text-xs mt-1 ${msg.isOwn ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                      >
                        {msg.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="h-20 border-t border-border px-6 py-4 bg-card/30 flex items-center gap-3">
              <Button variant="ghost" size="icon">
                <Paperclip className="w-4 h-4" />
              </Button>
              <Input
                placeholder="Type a message..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1"
              />
              <Button variant="ghost" size="icon">
                <Smile className="w-4 h-4" />
              </Button>
              <Button onClick={handleSendMessage} disabled={!messageInput.trim()} size="icon">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>

      {/* Mobile empty state */}
      <div className="lg:hidden flex-1 flex items-center justify-center">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">View on desktop for chat</p>
        </div>
      </div>
    </div>
  )
}
