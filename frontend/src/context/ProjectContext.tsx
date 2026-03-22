import { createContext, useReducer, ReactNode } from 'react';

// strict Role definitions
export type ProjectMember = {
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

type Action =
  | { type: 'ADD_PROJECT'; payload: Project }
  | { type: 'ARCHIVE_PROJECT'; payload: string }
  | { type: 'ADD_MEMBER'; payload: { projectId: string; member: ProjectMember } }
  | { type: 'UPDATE_ROLE'; payload: { projectId: string; memberName: string; newRole: 'Admin' | 'Member' | 'Viewer' } }
  | { type: 'REMOVE_MEMBER'; payload: { projectId: string; memberName: string } };

const initialState: State = {
  projects: [
    { 
      id: 'p1', 
      name: 'Frontend Redesign', 
      description: 'React and Vite migration',
      createdAt: new Date().toLocaleString(),
      updatedAt: new Date().toLocaleString(),
      status: 'active',
      members: [{ name: 'Mahesh', role: 'Admin' }, { name: 'Nisha', role: 'Member' }]
    }
  ]
};

function projectReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_PROJECT':
      return { ...state, projects: [...state.projects, action.payload] };
    case 'ARCHIVE_PROJECT':
      return { 
        ...state, 
        projects: state.projects.map(p => 
          p.id === action.payload ? { ...p, status: 'archived', updatedAt: new Date().toLocaleString() } : p
        ) 
      };
    case 'ADD_MEMBER':
      return {
        ...state,
        projects: state.projects.map(p => 
          p.id === action.payload.projectId ? { ...p, members: [...p.members, action.payload.member] } : p
        )
      };
    case 'UPDATE_ROLE':
      return {
        ...state,
        projects: state.projects.map(p => 
          p.id === action.payload.projectId ? {
            ...p,
            members: p.members.map(m => m.name.toLowerCase() === action.payload.memberName.toLowerCase() ? { ...m, role: action.payload.newRole } : m)
          } : p
        )
      };
    case 'REMOVE_MEMBER':
      return {
        ...state,
        projects: state.projects.map(p => 
          p.id === action.payload.projectId ? {
            ...p,
            members: p.members.filter(m => m.name.toLowerCase() !== action.payload.memberName.toLowerCase())
          } : p
        )
      };
    default:
      return state;
  }
}

export const ProjectContext = createContext<{ state: State; dispatch: React.Dispatch<Action>; }>({ state: initialState, dispatch: () => null });

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(projectReducer, initialState);
  return <ProjectContext.Provider value={{ state, dispatch }}>{children}</ProjectContext.Provider>;
}