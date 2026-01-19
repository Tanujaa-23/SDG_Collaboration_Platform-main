"use client"

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { api, Project, getSDGGoalName } from "@/lib/api";
import { useUser } from "@/lib/user-context";

// import { Search, Filter } from "lucide-react";
const Search = (p:any) => <span {...p}>🔍</span>
const Filter = (p:any) => <span {...p}>🔽</span>
const Trash = (p:any) => <span {...p}>🗑️</span>

export default function Projects() {
  const { currentUser } = useUser();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchProjects = async () => {
    try {
      const projectsData = await api.getProjects();
      setProjects(projectsData);
    } catch (err) {
      setError('Failed to load projects');
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Add a refresh function that can be called when returning to this page
  useEffect(() => {
    const handleFocus = () => {
      // Refresh projects when page comes into focus (e.g., after creating a project)
      fetchProjects();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleDeleteProject = async (projectId: number) => {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      return;
    }

    setDeletingId(projectId);
    try {
      await api.deleteProject(projectId);
      // Remove the project from the local state
      setProjects(prev => prev.filter(p => p.id !== projectId));
    } catch (err) {
      console.error('Error deleting project:', err);
      alert('Failed to delete project. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const canDeleteProject = (project: Project) => {
    return currentUser && project.owner.id === currentUser.id;
  };

  if (loading) {
    return (
      <div className="container py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-500">Loading projects...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="container py-10">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Explore Projects</h1>
          <p className="text-slate-500">Discover and partner with SDG-aligned initiatives.</p>
        </div>
        <div className="flex space-x-2 w-full md:w-auto">
             <div className="relative w-full md:w-[300px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="search"
                  placeholder="Search projects..."
                  className="w-full rounded-md border border-slate-200 pl-9 pr-4 py-2 text-sm outline-none focus:ring-1 focus:ring-slate-950"
                />
             </div>
             <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" /> Filter
             </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-slate-500 mb-4">No projects found</p>
            <Link href="/projects/create">
              <Button>Create Your First Project</Button>
            </Link>
          </div>
        ) : (
          projects.map((project) => (
            <Card key={project.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div className="flex-1">
                            <p className="text-xs text-blue-600 font-medium mb-1">
                              {project.sdg_goals.map(goal => `Goal ${goal}`).join(', ')}
                            </p>
                            <CardTitle className="text-xl">{project.title}</CardTitle>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full font-medium">
                              New
                          </div>
                          {canDeleteProject(project) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteProject(project.id)}
                              disabled={deletingId === project.id}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            >
                              {deletingId === project.id ? '...' : <Trash className="h-4 w-4" />}
                            </Button>
                          )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-slate-500 mb-2">By {project.owner.organization_name}</p>
                    <p className="text-sm text-slate-600 mb-4 line-clamp-2">{project.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-400">Timeline: {project.timeline}</span>
                      <Link href={`/projects/${project.id}`}>
                          <Button className="w-auto" variant="outline" size="sm">View Details</Button>
                      </Link>
                    </div>
                </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
