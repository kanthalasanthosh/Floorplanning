'use client'

import { create } from 'zustand'
import type { Project, Collaborator } from './types'

interface ProjectStore {
  project: Project | null
  isLoading: boolean
  error: string | null
  
  setProject: (project: Project) => void
  updateProject: (updates: Partial<Project>) => void
  addCollaborator: (collaborator: Collaborator) => void
  removeCollaborator: (id: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useProjectStore = create<ProjectStore>((set) => ({
  project: null,
  isLoading: false,
  error: null,
  
  setProject: (project) => set({ project, isLoading: false, error: null }),
  
  updateProject: (updates) => set((state) => ({
    project: state.project ? { ...state.project, ...updates } : null,
  })),
  
  addCollaborator: (collaborator) => set((state) => ({
    project: state.project
      ? { ...state.project, collaborators: [...state.project.collaborators, collaborator] }
      : null,
  })),
  
  removeCollaborator: (id) => set((state) => ({
    project: state.project
      ? {
          ...state.project,
          collaborators: state.project.collaborators.filter((c) => c.id !== id),
        }
      : null,
  })),
  
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}))

// Initialize with demo project
export function initializeDemoProject() {
  const demoProject: Project = {
    id: 'demo-001',
    name: 'Breakfast Cereals - 001',
    createdAt: new Date(),
    updatedAt: new Date(),
    collaborators: [
      { id: '1', name: 'Alex', avatar: undefined, color: '#3b82f6' },
      { id: '2', name: 'Sarah', avatar: undefined, color: '#10b981' },
      { id: '3', name: 'Mike', avatar: undefined, color: '#f59e0b' },
    ],
  }
  
  useProjectStore.getState().setProject(demoProject)
}
