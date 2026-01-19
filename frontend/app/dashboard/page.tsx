"use client"

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { api, CollaborationRequest, Project } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import { useSearchParams } from "next/navigation";

// Mock icons
const Plus = (p:any) => <span {...p}>+</span>
const Bell = (p:any) => <span {...p}>🔔</span>
const FileText = (p:any) => <span {...p}>📄</span>
const Users = (p:any) => <span {...p}>👥</span>
const BarChart = (p:any) => <span {...p}>📊</span>
const Check = (p:any) => <span {...p}>✓</span>
const X = (p:any) => <span {...p}>✗</span>

export default function Dashboard() {
  const { currentUser } = useUser()
  const searchParams = useSearchParams()
  const [collaborationRequests, setCollaborationRequests] = useState<CollaborationRequest[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);

  // Check if user just created a project
  useEffect(() => {
    if (searchParams.get('created') === 'true') {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 5000);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [requestsData, projectsData] = await Promise.all([
          api.getCollaborationRequests(),
          api.getProjects()
        ]);
        
        setCollaborationRequests(requestsData);
        setProjects(projectsData);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Add refresh functionality when returning to dashboard
  useEffect(() => {
    const handleFocus = () => {
      // Refresh data when page comes into focus (e.g., after creating a project)
      const refreshData = async () => {
        try {
          const [requestsData, projectsData] = await Promise.all([
            api.getCollaborationRequests(),
            api.getProjects()
          ]);
          
          setCollaborationRequests(requestsData);
          setProjects(projectsData);
        } catch (err) {
          console.error('Error refreshing dashboard data:', err);
        }
      };
      refreshData();
    };

    // Also refresh when component mounts or when URL changes
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        handleFocus();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Additional refresh when currentUser changes
  useEffect(() => {
    if (currentUser) {
      const refreshData = async () => {
        try {
          const [requestsData, projectsData] = await Promise.all([
            api.getCollaborationRequests(),
            api.getProjects()
          ]);
          
          setCollaborationRequests(requestsData);
          setProjects(projectsData);
        } catch (err) {
          console.error('Error refreshing dashboard data:', err);
        }
      };
      refreshData();
    }
  }, [currentUser]);

  const handleRequestAction = async (requestId: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.updateCollaborationRequestStatus(requestId, status);
      
      // Update local state
      setCollaborationRequests(prev => 
        prev.map(req => 
          req.id === requestId ? { ...req, status } : req
        )
      );
    } catch (err) {
      console.error('Error updating request status:', err);
      alert('Failed to update request status');
    }
  };

  // Filter requests for current user's projects (demo logic)
  const myProjectRequests = collaborationRequests.filter(req => 
    projects.some(project => 
      project.id === req.project && 
      currentUser && 
      project.owner.id === currentUser.id
    )
  );

  const pendingRequests = myProjectRequests.filter(req => req.status === 'PENDING');
  const myProjects = projects.filter(project => 
    currentUser && project.owner.id === currentUser.id
  );

  // Role-based content
  const getRoleBasedContent = () => {
    if (!currentUser) return null;

    switch (currentUser.role) {
      case 'STARTUP':
        return {
          title: 'Startup Dashboard',
          description: 'Manage your innovative projects and find strategic partners',
          metrics: [
            { label: 'Active Projects', value: myProjects.length, color: 'text-blue-600' },
            { label: 'Partnership Requests', value: myProjectRequests.length, color: 'text-green-600' },
            { label: 'Pending Reviews', value: pendingRequests.length, color: 'text-yellow-600' },
            { label: 'Total Platform Projects', value: projects.length, color: 'text-purple-600' }
          ],
          suggestions: [
            'Consider partnering with NGOs for community impact',
            'Look for government funding opportunities',
            'Connect with research institutions for validation'
          ]
        };
      
      case 'NGO':
        return {
          title: 'NGO Dashboard',
          description: 'Drive social impact through collaborative partnerships',
          metrics: [
            { label: 'Impact Projects', value: myProjects.length, color: 'text-green-600' },
            { label: 'Collaboration Requests', value: myProjectRequests.length, color: 'text-blue-600' },
            { label: 'Pending Partnerships', value: pendingRequests.length, color: 'text-orange-600' },
            { label: 'Community Reach', value: projects.length * 100, color: 'text-teal-600' }
          ],
          suggestions: [
            'Partner with startups for innovative solutions',
            'Collaborate with government for policy support',
            'Work with research institutions for evidence-based approaches'
          ]
        };
      
      case 'GOVERNMENT':
        return {
          title: 'Government Dashboard',
          description: 'Facilitate public-private partnerships for sustainable development',
          metrics: [
            { label: 'Policy Projects', value: myProjects.length, color: 'text-indigo-600' },
            { label: 'Partnership Proposals', value: myProjectRequests.length, color: 'text-blue-600' },
            { label: 'Under Review', value: pendingRequests.length, color: 'text-yellow-600' },
            { label: 'Public Impact Score', value: projects.length * 50, color: 'text-green-600' }
          ],
          suggestions: [
            'Support startup innovation through policy frameworks',
            'Enable NGO operations with regulatory clarity',
            'Fund research initiatives for evidence-based policy'
          ]
        };
      
      case 'RESEARCH':
        return {
          title: 'Research Dashboard',
          description: 'Advance knowledge through collaborative research partnerships',
          metrics: [
            { label: 'Research Projects', value: myProjects.length, color: 'text-purple-600' },
            { label: 'Collaboration Invites', value: myProjectRequests.length, color: 'text-blue-600' },
            { label: 'Peer Reviews', value: pendingRequests.length, color: 'text-orange-600' },
            { label: 'Knowledge Impact', value: projects.length * 25, color: 'text-teal-600' }
          ],
          suggestions: [
            'Validate startup innovations through research',
            'Support NGO programs with evidence',
            'Inform government policy with research findings'
          ]
        };
      
      default:
        return {
          title: 'Dashboard',
          description: 'Manage your projects and partnerships',
          metrics: [
            { label: 'My Projects', value: myProjects.length, color: 'text-blue-600' },
            { label: 'Partnership Requests', value: myProjectRequests.length, color: 'text-green-600' },
            { label: 'Pending Reviews', value: pendingRequests.length, color: 'text-yellow-600' },
            { label: 'Total Projects', value: projects.length, color: 'text-purple-600' }
          ],
          suggestions: []
        };
    }
  };

  const roleContent = getRoleBasedContent();

  if (loading) {
    return (
      <div className="container py-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-500">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="container py-10">
      {showSuccess && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
          🎉 Project created successfully! It's now visible in your dashboard and the projects section.
        </div>
      )}
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight">{roleContent?.title}</h1>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              currentUser?.role === 'STARTUP' ? 'bg-blue-100 text-blue-800' :
              currentUser?.role === 'NGO' ? 'bg-green-100 text-green-800' :
              currentUser?.role === 'GOVERNMENT' ? 'bg-purple-100 text-purple-800' :
              currentUser?.role === 'RESEARCH' ? 'bg-orange-100 text-orange-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {currentUser?.role === 'STARTUP' ? '🚀 Startup' :
               currentUser?.role === 'NGO' ? '🌍 NGO' :
               currentUser?.role === 'GOVERNMENT' ? '🏛️ Government' :
               currentUser?.role === 'RESEARCH' ? '🔬 Research' :
               '👤 User'}
            </div>
          </div>
          <p className="text-slate-500">
            {roleContent?.description}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Welcome back, {currentUser?.first_name} {currentUser?.last_name} from {currentUser?.organization_name}
          </p>
        </div>
        <div className="flex items-center space-x-2">
           <Link href="/projects/create">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Create Project
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {roleContent?.metrics.map((metric, index) => (
          <Card key={index} className={`${
            currentUser?.role === 'STARTUP' ? 'border-l-4 border-l-blue-500' :
            currentUser?.role === 'NGO' ? 'border-l-4 border-l-green-500' :
            currentUser?.role === 'GOVERNMENT' ? 'border-l-4 border-l-purple-500' :
            currentUser?.role === 'RESEARCH' ? 'border-l-4 border-l-orange-500' :
            'border-l-4 border-l-gray-500'
          }`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
              <div className={`p-2 rounded-full ${
                currentUser?.role === 'STARTUP' ? 'bg-blue-50' :
                currentUser?.role === 'NGO' ? 'bg-green-50' :
                currentUser?.role === 'GOVERNMENT' ? 'bg-purple-50' :
                currentUser?.role === 'RESEARCH' ? 'bg-orange-50' :
                'bg-gray-50'
              }`}>
                <BarChart className={`h-4 w-4 ${
                  currentUser?.role === 'STARTUP' ? 'text-blue-600' :
                  currentUser?.role === 'NGO' ? 'text-green-600' :
                  currentUser?.role === 'GOVERNMENT' ? 'text-purple-600' :
                  currentUser?.role === 'RESEARCH' ? 'text-orange-600' :
                  'text-gray-600'
                }`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${metric.color}`}>{metric.value}</div>
              <p className="text-xs text-slate-500">
                {index === 0 ? 'Active projects' : 
                 index === 1 ? 'Total requests' :
                 index === 2 ? 'Awaiting action' : 'Platform wide'}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <span>Partnership Requests</span>
              {pendingRequests.length > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {pendingRequests.length} New
                </span>
              )}
            </CardTitle>
            {pendingRequests.length > 0 && (
              <div className="text-sm text-orange-600 font-medium animate-pulse">
                🔔 Action Required
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myProjectRequests.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">📬</div>
                  <p className="text-slate-500">No partnership requests yet</p>
                  <p className="text-sm text-slate-400 mt-1">
                    When organizations request to partner with your projects, they'll appear here
                  </p>
                </div>
              ) : (
                <>
                  {/* Show pending requests first */}
                  {pendingRequests.map((request) => (
                    <div key={request.id} className="border-2 border-orange-200 bg-orange-50 rounded-lg p-4 shadow-sm">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                            <h3 className="font-semibold text-orange-900">{request.requester.organization_name}</h3>
                            <span className="bg-orange-200 text-orange-800 text-xs px-2 py-1 rounded-full font-medium">
                              🔔 NEW REQUEST
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 mb-2 font-medium">
                            <strong>Project:</strong> {request.project_title}
                          </p>
                          <p className="text-sm text-slate-600 mb-2 bg-white p-2 rounded border-l-4 border-blue-500">
                            <strong>Message:</strong> "{request.message}"
                          </p>
                          <p className="text-sm text-slate-600 mb-2 bg-white p-2 rounded border-l-4 border-green-500">
                            <strong>They're offering:</strong> {request.offered_resources}
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-slate-500">
                            <span>📧 {request.requester.email}</span>
                            <span>🏢 {request.requester.role}</span>
                            <span>📅 {new Date(request.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col space-y-2 ml-4">
                          <Button
                            size="sm"
                            onClick={() => handleRequestAction(request.id, 'APPROVED')}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Check className="h-4 w-4 mr-1" /> Accept Partnership
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRequestAction(request.id, 'REJECTED')}
                            className="border-red-300 text-red-600 hover:bg-red-50"
                          >
                            <X className="h-4 w-4 mr-1" /> Decline
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Show processed requests */}
                  {myProjectRequests.filter(req => req.status !== 'PENDING').map((request) => (
                    <div key={request.id} className="border rounded-lg p-4 bg-slate-50">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-slate-700">{request.requester.organization_name}</h3>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              request.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {request.status === 'APPROVED' ? '✅ APPROVED' : '❌ DECLINED'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 mb-1">
                            <strong>Project:</strong> {request.project_title}
                          </p>
                          <p className="text-xs text-slate-500">
                            Processed on {new Date(request.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <span>
                {currentUser?.role === 'STARTUP' ? 'My Innovation Projects' :
                 currentUser?.role === 'NGO' ? 'My Impact Projects' :
                 currentUser?.role === 'GOVERNMENT' ? 'My Policy Projects' :
                 currentUser?.role === 'RESEARCH' ? 'My Research Projects' :
                 'My Projects'}
              </span>
              {myProjects.length > 0 && (
                <span className={`text-xs px-2 py-1 rounded-full ${
                  currentUser?.role === 'STARTUP' ? 'bg-blue-100 text-blue-800' :
                  currentUser?.role === 'NGO' ? 'bg-green-100 text-green-800' :
                  currentUser?.role === 'GOVERNMENT' ? 'bg-purple-100 text-purple-800' :
                  currentUser?.role === 'RESEARCH' ? 'bg-orange-100 text-orange-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {myProjects.length} Active
                </span>
              )}
            </CardTitle>
            {myProjects.length > 0 && (
              <Link href="/projects">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            )}
          </CardHeader>
          <CardContent>
            {roleContent?.suggestions && roleContent.suggestions.length > 0 && myProjects.length === 0 ? (
              <div className="space-y-3">
                <div className="text-center py-4">
                  <div className="text-4xl mb-2">
                    {currentUser?.role === 'STARTUP' ? '🚀' :
                     currentUser?.role === 'NGO' ? '🌍' :
                     currentUser?.role === 'GOVERNMENT' ? '🏛️' :
                     currentUser?.role === 'RESEARCH' ? '🔬' : '📁'}
                  </div>
                  <p className="text-slate-500 mb-2">No projects yet</p>
                  <p className="text-sm text-slate-400 mb-4">
                    {currentUser?.role === 'STARTUP' ? 'Start your innovation journey' :
                     currentUser?.role === 'NGO' ? 'Begin your impact initiative' :
                     currentUser?.role === 'GOVERNMENT' ? 'Launch your policy project' :
                     currentUser?.role === 'RESEARCH' ? 'Start your research project' :
                     'Create your first project'}
                  </p>
                </div>
                {roleContent.suggestions.map((suggestion, index) => (
                  <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                    <p className="text-sm text-slate-600">{suggestion}</p>
                  </div>
                ))}
                <div className="mt-4 pt-4 border-t">
                  <Link href="/projects/create">
                    <Button size="sm" className="w-full">Create Your First Project</Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {myProjects.length === 0 ? (
                  <div className="text-center py-4">
                    <div className="text-4xl mb-2">
                      {currentUser?.role === 'STARTUP' ? '🚀' :
                       currentUser?.role === 'NGO' ? '🌍' :
                       currentUser?.role === 'GOVERNMENT' ? '🏛️' :
                       currentUser?.role === 'RESEARCH' ? '🔬' : '📁'}
                    </div>
                    <p className="text-slate-500 mb-2">No projects yet</p>
                    <p className="text-sm text-slate-400 mb-4">
                      {currentUser?.role === 'STARTUP' ? 'Start your innovation journey' :
                       currentUser?.role === 'NGO' ? 'Begin your impact initiative' :
                       currentUser?.role === 'GOVERNMENT' ? 'Launch your policy project' :
                       currentUser?.role === 'RESEARCH' ? 'Start your research project' :
                       'Create your first project'}
                    </p>
                    <Link href="/projects/create">
                      <Button size="sm">Create Your First Project</Button>
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="text-center mb-4">
                      <p className="text-sm text-slate-600">
                        {currentUser?.role === 'STARTUP' ? '🚀 Your innovative solutions' :
                         currentUser?.role === 'NGO' ? '🌍 Your impact initiatives' :
                         currentUser?.role === 'GOVERNMENT' ? '🏛️ Your policy projects' :
                         currentUser?.role === 'RESEARCH' ? '🔬 Your research projects' :
                         'Your active projects'}
                      </p>
                    </div>
                    {myProjects.map((project) => (
                      <div key={project.id} className={`border-2 rounded-lg p-3 hover:shadow-sm transition-shadow ${
                        currentUser?.role === 'STARTUP' ? 'border-blue-200 bg-blue-50' :
                        currentUser?.role === 'NGO' ? 'border-green-200 bg-green-50' :
                        currentUser?.role === 'GOVERNMENT' ? 'border-purple-200 bg-purple-50' :
                        currentUser?.role === 'RESEARCH' ? 'border-orange-200 bg-orange-50' :
                        'border-gray-200 bg-gray-50'
                      }`}>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-sm">{project.title}</h4>
                          <div className="flex space-x-1">
                            <Link href={`/projects/${project.id}`}>
                              <Button variant="outline" size="sm" className="text-xs px-2 py-1">
                                View
                              </Button>
                            </Link>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 mb-2">
                          SDG Goals: {project.sdg_goals.map(goal => `Goal ${goal}`).join(', ')}
                        </p>
                        <p className="text-xs text-slate-600 mb-2 line-clamp-2">
                          {project.description}
                        </p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-slate-400">Timeline: {project.timeline}</span>
                          <span className={`text-xs font-medium ${
                            currentUser?.role === 'STARTUP' ? 'text-blue-600' :
                            currentUser?.role === 'NGO' ? 'text-green-600' :
                            currentUser?.role === 'GOVERNMENT' ? 'text-purple-600' :
                            currentUser?.role === 'RESEARCH' ? 'text-orange-600' :
                            'text-gray-600'
                          }`}>
                            Created {new Date(project.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div className="mt-4 pt-4 border-t">
                      <Link href="/projects/create">
                        <Button variant="outline" size="sm" className="w-full">
                          + Create Another Project
                        </Button>
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
