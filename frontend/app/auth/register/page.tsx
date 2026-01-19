"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { api, CreateUserData } from "@/lib/api"
import { useUser } from "@/lib/user-context"

export default function RegisterPage() {
  const router = useRouter()
  const { setCurrentUser } = useUser()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.target as HTMLFormElement)
    
    const userData: CreateUserData = {
      username: formData.get('email') as string, // Using email as username
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      first_name: formData.get('first-name') as string,
      last_name: formData.get('last-name') as string,
      role: formData.get('role') as string,
      organization_name: formData.get('org-name') as string,
      sdgs_of_interest: []
    }

    try {
      const user = await api.createUser(userData)
      console.log('User created:', user)
      
      // Store user info in context and localStorage
      setCurrentUser(user)
      
      router.push("/dashboard")
    } catch (err) {
      setError('Failed to create account. Please try again.')
      console.error('Registration error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container flex items-center justify-center min-h-[calc(100vh-3.5rem)] py-10">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Create an Account</CardTitle>
          <p className="text-sm text-center text-slate-500">
            Join the platform to collaborate on SDG goals
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label htmlFor="first-name" className="text-sm font-medium">First name</label>
                    <input 
                      id="first-name" 
                      name="first-name"
                      required
                      className="flex h-10 w-full rounded-md border border-slate-200 px-3 py-2 text-sm" 
                      placeholder="John" 
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="last-name" className="text-sm font-medium">Last name</label>
                    <input 
                      id="last-name" 
                      name="last-name"
                      required
                      className="flex h-10 w-full rounded-md border border-slate-200 px-3 py-2 text-sm" 
                      placeholder="Doe" 
                    />
                </div>
            </div>
            
            <div className="space-y-2">
                <label htmlFor="org-name" className="text-sm font-medium">Organization Name</label>
                <input
                id="org-name"
                name="org-name"
                required
                placeholder="Acme Inc. / Global NGO"
                className="flex h-10 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
            </div>

            <div className="space-y-2">
                <label htmlFor="role" className="text-sm font-medium">Organization Type</label>
                <select
                id="role"
                name="role"
                required
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                    <option value="STARTUP">Startup</option>
                    <option value="NGO">NGO</option>
                    <option value="GOVERNMENT">Government</option>
                    <option value="RESEARCH">Research Institute</option>
                </select>
            </div>

            <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">Email</label>
                <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="name@example.com"
                className="flex h-10 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
            </div>
            
            <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">Password</label>
                <input
                id="password"
                name="password"
                type="password"
                required
                minLength={6}
                className="flex h-10 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
            </div>

            <Button 
              className="w-full mt-4" 
              type="submit"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
          
        </CardContent>
        <CardFooter className="justify-center">
            <p className="text-sm text-slate-500">
                Already have an account? <Link href="/auth/login" className="text-blue-600 hover:underline">Login</Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  )
}
