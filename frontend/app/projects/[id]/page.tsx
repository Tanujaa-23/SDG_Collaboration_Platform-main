"use client"

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Project, getSDGGoalName, CreateCollaborationRequestData } from "@/lib/api";
import { useParams } from "next/navigation";

// Mock icons
const ArrowLeft = (p:any) => <span {...p}>&larr;</span>
const CheckCircle2 = (p:any) => <span {...p}>✓</span>

interface PartnershipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCollaborationRequestData) => void;
  projectId: number;
  loading: boolean;
}

function PartnershipModal({ isOpen, onClose, onSubmit, projectId, loading }: PartnershipModalProps) {
  const [message, setMessage] = useState('');
  const [resources, setResources] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      project: projectId,
      message,
      offered_resources: resources
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Request Partnership</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="w-full h-24 px-3 py-2 border rounded-md resize-none"
                placeholder="Explain why you want to partner and how you can contribute..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Resources You Can Offer</label>
              <textarea
                value={resources}
                onChange={(e) => setResources(e.target.value)}
                required
                className="w-full h-20 px-3 py-2 border rounded-md resize-none"
                placeholder="Funding, expertise, equipment, network access..."
              />
            </div>
            <div className="flex space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? 'Sending...' : 'Send Request'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProjectDetails() {
  const params = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [projectId, setProjectId] = useState<number | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const id = parseInt(params.id as string);
        if (isNaN(id)) {
          setError('Invalid project ID');
          return;
        }
        
        setProjectId(id);
        const projectData = await api.getProject(id);
        setProject(projectData);
      } catch (err) {
        setError('Failed to load project');
        console.error('Error fetching project:', err);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchProject();
    }
  }, [params.id]);

  const handlePartnershipRequest = async (requestData: CreateCollaborationRequestData) => {
    setRequestLoading(true);
    try {
      await api.createCollaborationRequest(requestData);
      setRequestSuccess(true);
      setShowModal(false);
      setTimeout(() => setRequestSuccess(false), 7000);
    } catch (err) {
      console.error('Error creating partnership request:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to send partnership request. Please try again.';
      alert(errorMessage);
    } finally {
      setRequestLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-500">Loading project...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="container py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error || 'Project not found'}</p>
            <Link href="/projects">
              <Button>Back to Projects</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-6">
        <Link href="/projects" className="text-sm text-slate-500 hover:text-slate-900 flex items-center">
            <ArrowLeft className="mr-1 h-4 w-4" /> Back to Projects
        </Link>
      </div>

      {requestSuccess && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🎉</span>
            <div>
              <p className="font-semibold">Partnership request sent successfully!</p>
              <p className="text-sm">The project owner ({project.owner.organization_name}) will review your request and respond soon. You can check the status in their dashboard.</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">{project.title}</h1>
                <p className="text-slate-500 text-lg">Lead by {project.owner.organization_name}</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>About the Project</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-slate-600 leading-relaxed mb-6">
                        {project.description}
                    </p>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-semibold mb-2">Required Partners</h3>
                        <p className="text-sm text-slate-600">{project.required_partners}</p>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">Required Resources</h3>
                        <p className="text-sm text-slate-600">{project.required_resources}</p>
                      </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Project Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center space-x-4">
                        <div className="flex-1">
                            <div className="text-sm text-slate-500">Duration</div>
                            <div className="font-semibold">{project.timeline}</div>
                        </div>
                        <div className="flex-1">
                            <div className="text-sm text-slate-500">Created</div>
                            <div className="font-semibold">
                              {new Date(project.created_at).toLocaleDateString()}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Project Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <span className="text-sm font-medium text-slate-500 block">SDG Goals</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {project.sdg_goals.map(goal => (
                            <span key={goal} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                              Goal {goal}: {getSDGGoalName(goal)}
                            </span>
                          ))}
                        </div>
                    </div>
                    
                    <div>
                        <span className="text-sm font-medium text-slate-500 block">Project Owner</span>
                        <div className="mt-1">
                          <div className="font-semibold">{project.owner.first_name} {project.owner.last_name}</div>
                          <div className="text-sm text-slate-600">{project.owner.organization_name}</div>
                          <div className="text-xs text-slate-500">{project.owner.get_role_display || project.owner.role}</div>
                        </div>
                    </div>
                    
                    <Button 
                      className="w-full mt-4" 
                      onClick={() => {
                        if (!projectId) {
                          alert('Invalid project ID');
                          return;
                        }
                        setShowModal(true);
                      }}
                      disabled={requestLoading || !projectId}
                    >
                      Request Partnership
                    </Button>
                </CardContent>
            </Card>
        </div>
      </div>

      <PartnershipModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handlePartnershipRequest}
        projectId={projectId || 0}
        loading={requestLoading}
      />
    </div>
  )
}
