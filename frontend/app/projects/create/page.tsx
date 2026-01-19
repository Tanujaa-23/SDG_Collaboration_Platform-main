"use client"

import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { api, CreateProjectData } from "@/lib/api"
import { useUser } from "@/lib/user-context"

export default function CreateProject() {
  const router = useRouter()
  const { currentUser } = useUser()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.target as HTMLFormElement)
    
    // Validate form data
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const sdgValue = formData.get('sdg') as string
    const timeline = formData.get('timeline') as string
    const partners = formData.get('partners') as string
    const resources = formData.get('resources') as string

    if (!title || !description || !sdgValue || !timeline || !partners || !resources) {
      setError('Please fill in all required fields.')
      setLoading(false)
      return
    }

    const projectData: CreateProjectData = {
      title,
      description,
      sdg_goals: [parseInt(sdgValue)],
      timeline,
      required_partners: partners,
      required_resources: resources,
    }

    try {
      const project = await api.createProject(projectData)
      console.log('Project created:', project)
      // Redirect to dashboard to see the new project
      router.push('/dashboard?created=true')
    } catch (err) {
      setError('Failed to create project. Please try again.')
      console.error('Project creation error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container flex items-center justify-center min-h-[calc(100vh-3.5rem)] py-10">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Create a New Project</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4" id="project-form">
            <div className="space-y-2">
              <label className="text-sm font-medium">Project Title</label>
              <input 
                name="title"
                required
                className="w-full h-10 px-3 py-2 border rounded-md" 
                placeholder="e.g. Sustainable Water Initiative" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea 
                name="description"
                required
                className="w-full h-24 px-3 py-2 border rounded-md" 
                placeholder="Describe the project impact and goals..." 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Target SDG</label>
              <select 
                name="sdg"
                required
                className="w-full h-10 px-3 py-2 border rounded-md bg-white"
              >
                <option value="">Select SDG Goal</option>
                <option value="1">Goal 1: No Poverty</option>
                <option value="2">Goal 2: Zero Hunger</option>
                <option value="3">Goal 3: Good Health and Well-being</option>
                <option value="4">Goal 4: Quality Education</option>
                <option value="5">Goal 5: Gender Equality</option>
                <option value="6">Goal 6: Clean Water and Sanitation</option>
                <option value="7">Goal 7: Affordable and Clean Energy</option>
                <option value="8">Goal 8: Decent Work and Economic Growth</option>
                <option value="9">Goal 9: Industry, Innovation and Infrastructure</option>
                <option value="10">Goal 10: Reduced Inequalities</option>
                <option value="11">Goal 11: Sustainable Cities and Communities</option>
                <option value="12">Goal 12: Responsible Consumption and Production</option>
                <option value="13">Goal 13: Climate Action</option>
                <option value="14">Goal 14: Life Below Water</option>
                <option value="15">Goal 15: Life on Land</option>
                <option value="16">Goal 16: Peace, Justice and Strong Institutions</option>
                <option value="17">Goal 17: Partnerships for the Goals</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Timeline</label>
              <input 
                name="timeline"
                required
                className="w-full h-10 px-3 py-2 border rounded-md" 
                placeholder="e.g. 12 months, 2 years" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Required Partners</label>
              <textarea 
                name="partners"
                required
                className="w-full h-20 px-3 py-2 border rounded-md" 
                placeholder="Describe what type of partners you need..." 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Required Resources</label>
              <textarea 
                name="resources"
                required
                className="w-full h-20 px-3 py-2 border rounded-md" 
                placeholder="Funding, equipment, expertise needed..." 
              />
            </div>
          </form>
        </CardContent>
        <CardFooter className="justify-end space-x-2">
            <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button 
              type="submit"
              form="project-form"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Project'}
            </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
