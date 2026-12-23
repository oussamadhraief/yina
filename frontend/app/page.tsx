"use client"

import { useEffect, useState, useRef } from "react"
import Link from "next/link"
import { ArrowRight, PhoneCall, MessageCircle, Users, Shield, Zap, Globe, Sparkles, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0)
  const [isVisible, setIsVisible] = useState<Record<string, boolean>>({})
  const observerRefs = useRef<Record<string, HTMLElement | null>>({})

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id
            setIsVisible((prev) => ({ ...prev, [id]: true }))
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 },
    )

    Object.values(observerRefs.current).forEach((ref) => {
      if (ref) observer.observe(ref)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      {/* Hero Section - Premium with Parallax */}
      <main className="relative pt-20 pb-32 md:pb-48 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div
            className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/20 to-accent/10 rounded-full blur-3xl"
            style={{
              transform: `translateY(${scrollY * 0.5}px)`,
            }}
          ></div>
          <div
            className="absolute bottom-20 left-1/4 w-96 h-96 bg-gradient-to-br from-accent/15 to-primary/10 rounded-full blur-3xl"
            style={{
              transform: `translateY(${scrollY * -0.3}px)`,
            }}
          ></div>
          <div className="absolute top-1/2 right-1/3 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left content */}
            <div className="animate-fade-in-up">
              <div className="inline-block mb-6 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 backdrop-blur-sm">
                <span className="text-sm font-medium bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Welcome to SyncCall
                </span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance leading-tight mb-8">
                Connect with{" "}
                <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                  Crystal Clarity
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-lg text-balance leading-relaxed">
                A communication app with real-time messaging, one-to-one video calls, contact management,
                and online presence.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link href="/auth/register">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto gap-2 bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/30 transition-all"
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="#features">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto bg-background/80 backdrop-blur-sm border-primary/20 hover:bg-background/60"
                  >
                    Learn More
                  </Button>
                </Link>
              </div>

              {/* Feature highlights */}
              <div className="space-y-3">
                {[
                  { icon: Shield, text: "Account authentication" },
                  { icon: Zap, text: "WebSocket messaging" },
                  { icon: CheckCircle, text: "WebRTC video calls" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <item.icon className="w-4 h-4 text-primary" />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right - Feature showcase card */}
            <div
              className="relative"
              style={{
                transform: `translateY(${scrollY * 0.1}px)`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/25 to-accent/15 rounded-3xl blur-2xl -z-10"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/5 rounded-3xl blur-xl -z-10 opacity-50"></div>
              <div className="bg-card/80 backdrop-blur-xl border border-primary/20 rounded-3xl p-8 shadow-2xl">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-muted-foreground">Call interface preview</div>
                    <div className="flex gap-2 items-center">
                      <div className="w-2 h-2 rounded-full bg-primary animate-glow-pulse"></div>
                      <span className="text-xs font-medium text-primary">Demo</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/10 rounded-xl flex items-center justify-center border border-primary/10">
                      <div className="text-center">
                        <PhoneCall className="w-8 h-8 mx-auto text-primary/60 mb-2" />
                        <span className="text-xs text-muted-foreground">Local</span>
                      </div>
                    </div>
                    <div className="aspect-video bg-gradient-to-br from-accent/10 to-primary/10 rounded-xl flex items-center justify-center border border-primary/10">
                      <div className="text-center">
                        <PhoneCall className="w-8 h-8 mx-auto text-primary/60 mb-2" />
                        <span className="text-xs text-muted-foreground">Remote</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button size="sm" variant="outline" className="flex-1 bg-background/50 border-primary/20">
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 bg-background/50 border-primary/20">
                      <PhoneCall className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-gradient-to-r from-primary/80 to-accent/80 hover:from-primary to-accent"
                    >
                      Join
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section - Grid with Scroll Reveal */}
      <section
        id="features"
        className="py-32 bg-gradient-to-b from-background via-card/30 to-background relative overflow-hidden"
      >
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Features</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-balance">Messaging and Calling Features</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Explore the app’s communication and account management features.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: PhoneCall,
                title: "Video Calls",
                description: "One-to-one audio and video calls using WebRTC",
              },
              {
                icon: MessageCircle,
                title: "Instant Messaging",
                description: "Real-time chat with typing indicators and stored message history",
              },
              {
                icon: Users,
                title: "Friends & Presence",
                description: "See who's online, manage contacts, and stay connected with your network",
              },
              {
                icon: Globe,
                title: "Call Controls",
                description: "Control your microphone and camera during a call",
              },
              {
                icon: Shield,
                title: "Account Management",
                description: "Register, sign in, and manage profile details and passwords",
              },
              {
                icon: Zap,
                title: "Call History",
                description: "Review past call sessions and missed calls",
              },
            ].map((feature, i) => (
              <div
                key={i}
                ref={(el) => {
                  if (el) observerRefs.current[`feature-${i}`] = el
                }}
                id={`feature-${i}`}
                className={`p-8 rounded-2xl border bg-background/50 backdrop-blur-sm hover:bg-card/80 hover:border-primary/50 transition-all duration-300 transform ${
                  isVisible[`feature-${i}`] ? "animate-fade-in-up opacity-100" : "opacity-0"
                }`}
                style={{
                  animationDelay: `${i * 100}ms`,
                }}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center mb-4 border border-primary/20">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industry Solutions Section */}
      <section
        className="py-32 relative overflow-hidden"
        ref={(el) => {
          if (el) observerRefs.current["industry"] = el
        }}
        id="industry"
      >
        <div className="absolute inset-0 -z-10">
          <div
            className="absolute top-1/2 left-0 w-96 h-96 bg-gradient-to-r from-primary/10 to-transparent rounded-full blur-3xl"
            style={{
              transform: `translateY(${scrollY * 0.2}px)`,
            }}
          ></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-balance">Ways to Use the App</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Example scenarios for exploring the communication interface.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Startups", desc: "Discuss ideas and coordinate work with teammates.", icon: "🚀" },
              {
                title: "Project Teams",
                desc: "Exchange messages and hold one-to-one video calls.",
                icon: "🏢",
              },
              { title: "Remote Teams", desc: "Keep conversations organized in one interface.", icon: "🌍" },
              {
                title: "Education",
                desc: "Discuss study materials with classmates.",
                icon: "📚",
              },
              { title: "Personal Contacts", desc: "Stay in touch through messaging and calls.", icon: "👥" },
              {
                title: "Creative Agencies",
                desc: "Share ideas and discuss creative work in conversations.",
                icon: "🎨",
              },
            ].map((item, i) => (
              <div
                key={i}
                ref={(el) => {
                  if (el) observerRefs.current[`industry-${i}`] = el
                }}
                id={`industry-${i}`}
                className={`p-8 rounded-2xl border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-300 ${
                  isVisible[`industry-${i}`] ? "animate-fade-in-up opacity-100" : "opacity-0"
                }`}
                style={{
                  animationDelay: `${i * 100}ms`,
                }}
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works - Timeline Section */}
      <section className="py-32 bg-gradient-to-b from-background via-primary/5 to-background relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-balance">Get Started in 3 Steps</h2>
            <p className="text-xl text-muted-foreground">Create an account, find contacts, and start a conversation.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "1", title: "Create Account", desc: "Register with your email, username, and password" },
              { step: "2", title: "Add Friends", desc: "Find contacts and send friend requests" },
              { step: "3", title: "Start Connecting", desc: "Send messages or start video calls" },
            ].map((item, i) => (
              <div
                key={i}
                ref={(el) => {
                  if (el) observerRefs.current[`step-${i}`] = el
                }}
                id={`step-${i}`}
                className={`relative transform transition-all duration-300 ${
                  isVisible[`step-${i}`] ? "animate-fade-in-up opacity-100" : "opacity-0"
                }`}
                style={{
                  animationDelay: `${i * 100}ms`,
                }}
              >
                {i < 2 && (
                  <div className="absolute top-8 -right-4 w-8 h-[2px] bg-gradient-to-r from-primary/50 to-transparent hidden md:block"></div>
                )}
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/30 to-accent/20 border-2 border-primary/30 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20">
                    <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section id="architecture" className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/3 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-balance">Built Across the Stack</h2>
            <p className="text-xl text-muted-foreground">A full-stack implementation using modern web technologies.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                description: "A responsive interface for messaging, calls, account settings, and contact management.",
                name: "Next.js & React",
                layer: "Frontend",
                avatar: "FE",
              },
              {
                description: "REST services for accounts, contacts, messages, and call sessions with persistent data.",
                name: "NestJS & PostgreSQL",
                layer: "Backend",
                avatar: "BE",
              },
              {
                description: "WebSocket events for messages and presence, plus signaling for peer-to-peer calls.",
                name: "Socket.IO & WebRTC",
                layer: "Real-time communication",
                avatar: "RT",
              },
            ].map((item, i) => (
              <div
                key={i}
                ref={(el) => {
                  if (el) observerRefs.current[`architecture-${i}`] = el
                }}
                id={`architecture-${i}`}
                className={`p-8 rounded-2xl border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-300 ${
                  isVisible[`architecture-${i}`] ? "animate-fade-in-up opacity-100" : "opacity-0"
                }`}
                style={{
                  animationDelay: `${i * 100}ms`,
                }}
              >
                <div className="mb-4 text-sm font-medium text-primary">{item.layer}</div>
                <p className="text-lg mb-6 leading-relaxed text-foreground">{item.description}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-semibold text-primary-foreground">
                    {item.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.layer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-accent/10"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Explore the App</span>
          </div>
          <h2 className="text-5xl sm:text-6xl font-bold mb-6 text-balance">Ready to Connect?</h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto text-balance leading-relaxed">
            Register an account to explore messaging, contacts, and the video calling interface.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button
                size="lg"
                className="gap-2 bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/40 text-base"
              >
                Create Account
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button
                size="lg"
                variant="outline"
                className="bg-background/80 backdrop-blur-sm border-primary/20 text-base"
              >
                Explore Features
              </Button>
            </Link>
          </div>
          <p className="text-sm text-muted-foreground mt-6">Web application prototype</p>
        </div>
      </section>

      <Footer />
    </div>
  )
}
