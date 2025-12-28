"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { MessageCircle, Phone, Users, Settings, LogOut, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { friendsApi, roomsApi } from "@/lib/api-client"

interface SidebarNavItem {
  icon: React.ReactNode
  label: string
  href: string
  badge?: number
}

interface AppLayoutProps {
  children: React.ReactNode
  activeSection?: string
}

export function AppLayout({ children, activeSection = "chat" }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0)
  const [unreadChatsCount, setUnreadChatsCount] = useState(0)
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (user) {
      fetchCounts()
      const interval = setInterval(fetchCounts, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  const fetchCounts = async () => {
    try {
      const [pendingRequests] = await Promise.all([
        friendsApi.getPendingRequests().catch(() => ({ data: [] })),
      ])
      setPendingRequestsCount(pendingRequests.data.length)
    } catch (error) {
      console.error('Failed to fetch counts:', error)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/auth/login')
  }

  const navItems: SidebarNavItem[] = [
    {
      icon: <MessageCircle className="w-5 h-5" />,
      label: "Chats",
      href: "/app/chat",
      badge: unreadChatsCount > 0 ? unreadChatsCount : undefined,
    },
    {
      icon: <Phone className="w-5 h-5" />,
      label: "Calls",
      href: "/app/calls",
    },
    {
      icon: <Users className="w-5 h-5" />,
      label: "Friends",
      href: "/app/friends",
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined,
    },
    {
      icon: <Settings className="w-5 h-5" />,
      label: "Settings",
      href: "/app/settings",
    },
  ]

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:relative inset-y-0 left-0 w-64 border-r border-border bg-card/50 backdrop-blur-xl transition-transform duration-300 z-40",
          !sidebarOpen && "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo */}
        <div className="h-16 border-b border-border flex items-center px-6 gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
            S
          </div>
          <span className="font-bold text-lg">SyncCall</span>
        </div>

        {/* User Status */}
        <div className="px-4 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-semibold">
                {user?.username?.substring(0, 2).toUpperCase() || 'U'}
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{user?.username || 'User'}</p>
              <p className="text-xs text-muted-foreground">{user?.statusMessage || 'Online'}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors relative",
                pathname?.startsWith(item.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
              {item.badge && (
                <span className="ml-auto px-2 py-1 rounded-full bg-accent/20 text-accent text-xs font-semibold">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-border">
          <Button 
            variant="outline" 
            className="w-full justify-start gap-2 bg-transparent"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-card border border-border hover:bg-muted transition-colors"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setSidebarOpen(false)}></div>
      )}

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">{children}</main>
    </div>
  )
}
