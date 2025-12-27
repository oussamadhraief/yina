"use client"

import type React from "react"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Mail } from "lucide-react"

export default function VerifyEmailPage() {
  const [code, setCode] = useState(["", "", "", "", "", ""])
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return
    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`)
      nextInput?.focus()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const fullCode = code.join("")

    setTimeout(() => {
      router.push("/app")
    }, 1000)
  }

  const isFilled = code.every((c) => c !== "")

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Link
        href="/auth/register"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </Link>

      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
          <Mail className="w-6 h-6 text-accent" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Verify your email</h1>
        <p className="text-muted-foreground">We've sent a 6-digit code to your email</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex gap-2 justify-center">
          {code.map((digit, index) => (
            <input
              key={index}
              id={`code-${index}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
              className="w-10 h-12 rounded-lg border border-border bg-card text-center text-lg font-semibold focus:border-primary focus:outline-none"
            />
          ))}
        </div>

        <Button type="submit" className="w-full" disabled={!isFilled || isLoading}>
          {isLoading ? "Verifying..." : "Verify email"}
        </Button>
      </form>

      <div className="text-center text-sm">
        <span className="text-muted-foreground">Didn't receive the code? </span>
        <button className="text-primary font-semibold hover:underline">Resend</button>
      </div>
    </div>
  )
}
