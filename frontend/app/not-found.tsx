import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-md">
        <div>
          <h1 className="text-6xl font-bold mb-2">404</h1>
          <p className="text-xl text-muted-foreground">Page not found</p>
        </div>

        <p className="text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto gap-2 bg-transparent">
              <ArrowLeft className="w-4 h-4" />
              Back to home
            </Button>
          </Link>
          <Link href="/app/chat">
            <Button className="w-full sm:w-auto">Go to chat</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
