const API_BASE_URL = 'http://127.0.0.1:8000/api';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  organization_name: string;
  sdgs_of_interest: number[];
}

export interface Project {
  id: number;
  title: string;
  description: string;
  sdg_goals: number[];
  timeline: string;
  required_partners: string;
  required_resources: string;
  created_at: string;
  owner: User;
}

export interface CreateUserData {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role: string;
  organization_name: string;
  sdgs_of_interest?: number[];
}

export interface CreateProjectData {
  title: string;
  description: string;
  sdg_goals: number[];
  timeline: string;
  required_partners: string;
  required_resources: string;
}

export interface CollaborationRequest {
  id: number;
  project: number;
  requester: User;
  message: string;
  offered_resources: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  project_title: string;
}

export interface CreateCollaborationRequestData {
  project: number;
  message: string;
  offered_resources: string;
}

// API functions
export const api = {
  // Users
  async createUser(userData: CreateUserData): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/users/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create user');
    }
    
    return response.json();
  },

  // Projects
  async getProjects(): Promise<Project[]> {
    const response = await fetch(`${API_BASE_URL}/projects/`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch projects');
    }
    
    return response.json();
  },

  async getProject(id: number): Promise<Project> {
    const response = await fetch(`${API_BASE_URL}/projects/${id}/`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch project');
    }
    
    return response.json();
  },

  async createProject(projectData: CreateProjectData): Promise<Project> {
    const response = await fetch(`${API_BASE_URL}/projects/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(projectData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create project');
    }
    
    return response.json();
  },

  async deleteProject(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/projects/${id}/`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete project');
    }
  },

  // Collaboration Requests
  async getCollaborationRequests(): Promise<CollaborationRequest[]> {
    const response = await fetch(`${API_BASE_URL}/collaboration-requests/`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch collaboration requests');
    }
    
    return response.json();
  },

  async createCollaborationRequest(requestData: CreateCollaborationRequestData): Promise<CollaborationRequest> {
    // For demo purposes, get current user from localStorage
    const currentUser = localStorage.getItem('currentUser');
    let userId = null;
    
    if (currentUser) {
      userId = JSON.parse(currentUser).id;
    }
    
    const response = await fetch(`${API_BASE_URL}/collaboration-requests/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...requestData,
        requester_id: userId // Add requester ID for demo
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to create collaboration request');
    }
    
    return response.json();
  },

  async updateCollaborationRequestStatus(id: number, status: 'APPROVED' | 'REJECTED'): Promise<CollaborationRequest> {
    const response = await fetch(`${API_BASE_URL}/collaboration-requests/${id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update collaboration request');
    }
    
    return response.json();
  },
};

// Helper function to get SDG goal name
export const getSDGGoalName = (goalNumber: number): string => {
  const sdgGoals: { [key: number]: string } = {
    1: "No Poverty",
    2: "Zero Hunger", 
    3: "Good Health and Well-being",
    4: "Quality Education",
    5: "Gender Equality",
    6: "Clean Water and Sanitation",
    7: "Affordable and Clean Energy",
    8: "Decent Work and Economic Growth",
    9: "Industry, Innovation and Infrastructure",
    10: "Reduced Inequalities",
    11: "Sustainable Cities and Communities",
    12: "Responsible Consumption and Production",
    13: "Climate Action",
    14: "Life Below Water",
    15: "Life on Land",
    16: "Peace, Justice and Strong Institutions",
    17: "Partnerships for the Goals"
  };
  
  return sdgGoals[goalNumber] || `Goal ${goalNumber}`;
};