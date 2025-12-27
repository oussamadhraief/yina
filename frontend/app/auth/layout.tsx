import type React from "react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-2">
      {/* Left side - Form */}
      <div className="flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">{children}</div>
      </div>

      {/* Right side - Branding (hidden on mobile) */}
      <div className="hidden lg:flex flex-col items-center justify-center bg-gradient-to-b from-primary/20 to-accent/20 p-8 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-accent/30 rounded-full blur-3xl"></div>
        </div>

        <div className="text-center z-10">
          <div className="w-16 h-16 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center mx-auto mb-6">
            <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
              S
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-4">SyncCall</h2>
          <p className="text-lg text-muted-foreground max-w-sm">
            Connect with crystal clarity. Secure messaging, HD video calls, and real-time presence.
          </p>

          {/* Feature highlights */}
          <div className="mt-12 space-y-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-primary/60"></div>
              <span>End-to-end encrypted</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-accent/60"></div>
              <span>Ultra low latency</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-primary/60"></div>
              <span>Millions of users</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
