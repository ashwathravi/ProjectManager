"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Kanban, Lock } from "lucide-react"

export function LandingPage() {
  const handleLogin = () => {
    window.location.href = "/api/login"
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Kanban className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">Project Management Board</CardTitle>
          <CardDescription>
            Organize your projects and tasks efficiently with our secure platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Lock className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Secure Access</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Your data is protected. Sign in to access your projects and tasks.
            </p>
          </div>
          
          <Button 
            onClick={handleLogin} 
            className="w-full" 
            size="lg"
          >
            Sign In to Continue
          </Button>
          
          <p className="text-xs text-center text-muted-foreground">
            Sign in with Google, GitHub, or your email
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
