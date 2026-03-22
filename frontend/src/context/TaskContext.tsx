import { createContext, useReducer, ReactNode } from 'react';

export type Task = { 
  id: string; 
  title: string; 
  description: string; 
  status: string; 
  priority: 'Low' | 'Medium' | 'High' | 'Critical'; 
  assignee: string;
  reporter: string; 
  dueDate: string; 
  type: 'Task' | 'Bug'; 
  storyId?: string; // Links task to a parent story
  projectId: string; 
};

export type Story = { 
  id: string; 
  title: string; 
  statusMode: 'auto' | 'manual'; 
  manualStatus: string;
  projectId: string; 
};

export type Comment = {
  id: string; 
  taskId: string; 
  author: string; 
  text: string; 
  timestamp: string;
};

type State = { tasks: Task[]; stories: Story[]; comments: Comment[] };

type Action =
  | { type: 'MOVE_TASK'; payload: { taskId: string; newStatus: string } }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'EDIT_TASK'; payload: Task }
  | { type: 'ADD_STORY'; payload: Story } 
  | { type: 'DELETE_STORY'; payload: string } 
  | { type: 'UPDATE_STORY_MODE'; payload: { storyId: string; mode: 'auto' | 'manual' } }
  | { type: 'UPDATE_STORY_STATUS'; payload: { storyId: string; status: string } }
  | { type: 'ADD_COMMENT'; payload: Comment };

const initialState: State = {
  tasks: [
    { id: 't1', title: 'Setup Vite + React', description: 'Initialize repo.', status: 'Done', priority: 'High', assignee: 'Mahesh', reporter: 'Mahesh', dueDate: '2026-03-25', type: 'Task', storyId: 's1', projectId: 'p1' },
    { id: 't2', title: 'Create Login UI', description: 'Build form.', status: 'Done', priority: 'Medium', assignee: 'Nisha', reporter: 'Mahesh', dueDate: '2026-03-26', type: 'Task', storyId: 's1', projectId: 'p1' },
    { id: 't3', title: 'Build Board Layout', description: 'CSS Grid.', status: 'In Progress', priority: 'Critical', assignee: 'Mahesh', reporter: 'Nisha', dueDate: '2026-03-28', type: 'Task', storyId: 's2', projectId: 'p1' },
    { id: 't4', title: 'Implement Drag and Drop', description: 'HTML5 API.', status: 'To Do', priority: 'High', assignee: 'Mahesh', reporter: 'Mahesh', dueDate: '2026-03-30', type: 'Task', storyId: 's2', projectId: 'p1' }
  ],
  stories: [
    { id: 's1', title: 'As a user, I want to log in securely.', statusMode: 'auto', manualStatus: 'To Do', projectId: 'p1' },
    { id: 's2', title: 'As a user, I want to drag and drop tasks.', statusMode: 'manual', manualStatus: 'In Progress', projectId: 'p1' }
  ],
  comments: []
};

function taskReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'MOVE_TASK':
      return { ...state, tasks: state.tasks.map(task => task.id === action.payload.taskId ? { ...task, status: action.payload.newStatus } : task) };
    
    case 'ADD_TASK':
      if (state.tasks.some(t => t.id === action.payload.id)) return state; 
      return { ...state, tasks: [...state.tasks, action.payload] };
      
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(task => task.id !== action.payload) };
      
    case 'EDIT_TASK':
      return { ...state, tasks: state.tasks.map(task => task.id === action.payload.id ? action.payload : task) };

    case 'ADD_STORY':
      if (state.stories.some(s => s.id === action.payload.id)) return state;
      return { ...state, stories: [...state.stories, action.payload] };
      
    case 'DELETE_STORY':
      return { 
        ...state, 
        stories: state.stories.filter(s => s.id !== action.payload),
        tasks: state.tasks.map(t => t.storyId === action.payload ? { ...t, storyId: undefined } : t)
      };

    case 'UPDATE_STORY_MODE':
      return { ...state, stories: state.stories.map(story => story.id === action.payload.storyId ? { ...story, statusMode: action.payload.mode } : story) };
      
    case 'UPDATE_STORY_STATUS':
      return { ...state, stories: state.stories.map(story => story.id === action.payload.storyId ? { ...story, manualStatus: action.payload.status } : story) };
      
    case 'ADD_COMMENT':
      return { ...state, comments: [...state.comments, action.payload] };
      
    default:
      return state;
  }
}

export const TaskContext = createContext<{ state: State; dispatch: React.Dispatch<Action>; }>({ state: initialState, dispatch: () => null });

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);
  return <TaskContext.Provider value={{ state, dispatch }}>{children}</TaskContext.Provider>;
}