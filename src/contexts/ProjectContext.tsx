
import React, { createContext, useContext, useState, useEffect } from 'react';

interface Project {
  id: string;
  name: string;
  query: string;
  recommendations: Recommendation[];
  currentStep: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Recommendation {
  step: number;
  tool: string;
  purpose: string;
  prompt?: string;
  tips: string[];
  icon: any;
  estimatedTime: string;
  estimatedCost: string;
  costValue: number;
  completed?: boolean;
  feedback?: 'positive' | 'negative' | null;
}

interface ProjectContextType {
  currentProject: Project | null;
  savedProjects: Project[];
  saveProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
  loadProject: (id: string) => void;
  updateProject: (updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  clearCurrentProject: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [savedProjects, setSavedProjects] = useState<Project[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('ai-assistant-projects');
    if (saved) {
      setSavedProjects(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ai-assistant-projects', JSON.stringify(savedProjects));
  }, [savedProjects]);

  const saveProject = (projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProject: Project = {
      ...projectData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setSavedProjects(prev => [...prev, newProject]);
    setCurrentProject(newProject);
  };

  const loadProject = (id: string) => {
    const project = savedProjects.find(p => p.id === id);
    if (project) {
      setCurrentProject(project);
    }
  };

  const updateProject = (updates: Partial<Project>) => {
    if (!currentProject) return;
    
    const updatedProject = {
      ...currentProject,
      ...updates,
      updatedAt: new Date(),
    };
    
    setCurrentProject(updatedProject);
    setSavedProjects(prev => 
      prev.map(p => p.id === currentProject.id ? updatedProject : p)
    );
  };

  const deleteProject = (id: string) => {
    setSavedProjects(prev => prev.filter(p => p.id !== id));
    if (currentProject?.id === id) {
      setCurrentProject(null);
    }
  };

  const clearCurrentProject = () => {
    setCurrentProject(null);
  };

  return (
    <ProjectContext.Provider value={{
      currentProject,
      savedProjects,
      saveProject,
      loadProject,
      updateProject,
      deleteProject,
      clearCurrentProject,
    }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};
