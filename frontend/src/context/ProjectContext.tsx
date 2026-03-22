import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';

// strict Role definitions
export type ProjectMember = {
  userId?: number;
  name: string;
  role: 'Admin' | 'Member' | 'Viewer';
};

export type Project = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'archived';
  members: ProjectMember[]; // members array
};

type State = { projects: Project[] };

const initialState: State = {
  projects: []
};

type RawMember = {
  userId: number;
  role: 'ADMIN' | 'MEMBER' | 'VIEWER';
  user: { username: string };
};

type RawProject = {
  id: number;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
  members?: RawMember[];
};

const roleMap: Record<'ADMIN' | 'MEMBER' | 'VIEWER', 'Admin' | 'Member' | 'Viewer'> = {
  ADMIN: 'Admin',
  MEMBER: 'Member',
  VIEWER: 'Viewer',
};

const toApiRole = (role: 'Admin' | 'Member' | 'Viewer'): 'ADMIN' | 'MEMBER' | 'VIEWER' => {
  if (role === 'Admin') return 'ADMIN';
  if (role === 'Member') return 'MEMBER';
  return 'VIEWER';
};

const normalizeProject = (project: RawProject): Project => ({
  id: String(project.id),
  name: project.name,
  description: project.description || '',
  createdAt: new Date(project.createdAt).toLocaleString(),
  updatedAt: new Date(project.updatedAt).toLocaleString(),
  status: project.archivedAt ? 'archived' : 'active',
  members: (project.members || []).map((member) => ({
    userId: member.userId,
    name: member.user.username,
    role: roleMap[member.role],
  })),
});

export const ProjectContext = createContext<{
  state: State;
  loading: boolean;
  refreshProjects: () => Promise<void>;
  createProject: (name: string, description: string) => Promise<void>;
  archiveProject: (projectId: string) => Promise<void>;
  addOrUpdateMember: (projectId: string, userIdentifier: number | string, role: 'Admin' | 'Member' | 'Viewer') => Promise<void>;
  removeMember: (projectId: string, userId: number) => Promise<void>;
}>({
  state: initialState,
  loading: false,
  refreshProjects: async () => {},
  createProject: async () => {},
  archiveProject: async () => {},
  addOrUpdateMember: async () => {},
  removeMember: async () => {},
});

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [loading, setLoading] = useState(false);

  const refreshProjects = useCallback(async () => {
    setLoading(true);
    try {
      const projects = await api.get<RawProject[]>('/projects');
      setState({ projects: projects.map(normalizeProject) });
    } finally {
      setLoading(false);
    }
  }, []);

  const createProject = useCallback(async (name: string, description: string) => {
    await api.post('/projects', { name, description });
    await refreshProjects();
  }, [refreshProjects]);

  const archiveProject = useCallback(async (projectId: string) => {
    await api.patch(`/projects/${projectId}/archive`);
    await refreshProjects();
  }, [refreshProjects]);

  const addOrUpdateMember = useCallback(async (projectId: string, userIdentifier: number | string, role: 'Admin' | 'Member' | 'Viewer') => {
    const payload =
      typeof userIdentifier === 'number'
        ? { userId: userIdentifier, role: toApiRole(role) }
        : /^\d+$/.test(userIdentifier.trim())
          ? { userId: Number(userIdentifier.trim()), role: toApiRole(role) }
          : { username: userIdentifier.trim(), role: toApiRole(role) };

    await api.put(`/projects/${projectId}/members`, {
      ...payload,
    });
    await refreshProjects();
  }, [refreshProjects]);

  const removeMember = useCallback(async (projectId: string, userId: number) => {
    await api.delete(`/projects/${projectId}/members/${userId}`);
    await refreshProjects();
  }, [refreshProjects]);

  const value = useMemo(() => ({
    state,
    loading,
    refreshProjects,
    createProject,
    archiveProject,
    addOrUpdateMember,
    removeMember,
  }), [state, loading, refreshProjects, createProject, archiveProject, addOrUpdateMember, removeMember]);

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}