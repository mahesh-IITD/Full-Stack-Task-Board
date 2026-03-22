import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import { AuthContext } from './AuthContext';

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
  assignee: string;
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

const initialState: State = {
  tasks: [],
  stories: [],
  comments: []
};

type RawTask = {
  id: number;
  title: string;
  description?: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  type: 'STORY' | 'TASK' | 'BUG';
  assignee?: { username: string } | null;
  reporter?: { username: string } | null;
  dueDate?: string | null;
  parentId?: number | null;
  boardId: number;
};

type RawBoard = {
  id: number;
};

type RawComment = {
  id: number;
  taskId: number;
  comment: string;
  createdAt: string;
  user: { username: string };
};

const statusToUi: Record<RawTask['status'], string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  REVIEW: 'Review',
  DONE: 'Done',
};

const statusToApi: Record<string, RawTask['status']> = {
  'To Do': 'TODO',
  'In Progress': 'IN_PROGRESS',
  Review: 'REVIEW',
  Done: 'DONE',
};

const priorityToUi: Record<RawTask['priority'], Task['priority']> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Critical',
};

const priorityToApi: Record<Task['priority'], RawTask['priority']> = {
  Low: 'LOW',
  Medium: 'MEDIUM',
  High: 'HIGH',
  Critical: 'URGENT',
};

type StoryMeta = Record<string, { statusMode: 'auto' | 'manual'; manualStatus: string }>;

export const TaskContext = createContext<{
  state: State;
  loading: boolean;
  loadProjectBoardData: (projectId: string) => Promise<void>;
  createTask: (payload: Omit<Task, 'id'>) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  moveTask: (taskId: string, newStatus: string) => Promise<void>;
  createStory: (projectId: string, title: string, assigneeUsername?: string) => Promise<void>;
  deleteStory: (storyId: string) => Promise<void>;
  updateStoryMode: (storyId: string, mode: 'auto' | 'manual') => Promise<void>;
  updateStoryStatus: (storyId: string, status: string) => Promise<void>;
  addComment: (taskId: string, text: string) => Promise<void>;
}>({
  state: initialState,
  loading: false,
  loadProjectBoardData: async () => {},
  createTask: async () => {},
  updateTask: async () => {},
  deleteTask: async () => {},
  moveTask: async () => {},
  createStory: async () => {},
  deleteStory: async () => {},
  updateStoryMode: async () => {},
  updateStoryStatus: async () => {},
  addComment: async () => {},
});

export function TaskProvider({ children }: { children: ReactNode }) {
  const { authState } = useContext(AuthContext);
  const [state, setState] = useState<State>(initialState);
  const [loading, setLoading] = useState(false);
  const [boardIdByProject, setBoardIdByProject] = useState<Record<string, number>>({});
  const [storyMeta, setStoryMeta] = useState<StoryMeta>({});

  const loadProjectBoardData = useCallback(async (projectId: string) => {
    setLoading(true);
    try {
      const boards = await api.get<RawBoard[]>(`/boards/project/${projectId}`);
      const boardId = boards[0]?.id;
      if (!boardId) {
        setState((prev) => ({
          tasks: prev.tasks.filter((task) => task.projectId !== projectId),
          stories: prev.stories.filter((story) => story.projectId !== projectId),
          comments: prev.comments,
        }));
        return;
      }

      setBoardIdByProject((prev) => ({ ...prev, [projectId]: boardId }));
      const tasks = await api.get<RawTask[]>(`/tasks/board/${boardId}`);

      const taskItems: Task[] = tasks
        .filter((task) => task.type !== 'STORY')
        .map((task) => ({
          id: String(task.id),
          title: task.title,
          description: task.description || '',
          status: statusToUi[task.status],
          priority: priorityToUi[task.priority],
          assignee: task.assignee?.username || 'Unassigned',
          reporter: task.reporter?.username || 'Unknown',
          dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '',
          type: task.type === 'BUG' ? 'Bug' : 'Task',
          storyId: task.parentId ? String(task.parentId) : undefined,
          projectId,
        }));

      const storyItems: Story[] = tasks
        .filter((task) => task.type === 'STORY')
        .map((task) => {
          const id = String(task.id);
          const meta = storyMeta[id];
          return {
            id,
            title: task.title,
            assignee: task.assignee?.username || 'Unassigned',
            statusMode: meta?.statusMode || 'auto',
            manualStatus: meta?.manualStatus || statusToUi[task.status],
            projectId,
          };
        });

      const taskCommentsByTask = await Promise.all(
        taskItems.map(async (task) => {
          const comments = await api.get<RawComment[]>(`/comments/task/${task.id}`);
          return comments.map((comment) => ({
            id: String(comment.id),
            taskId: String(comment.taskId),
            author: comment.user.username,
            text: comment.comment,
            timestamp: new Date(comment.createdAt).toLocaleString(),
          }));
        })
      );

      setState((prev) => ({
        tasks: [...prev.tasks.filter((task) => task.projectId !== projectId), ...taskItems],
        stories: [...prev.stories.filter((story) => story.projectId !== projectId), ...storyItems],
        comments: [
          ...prev.comments.filter((comment) => !taskItems.some((task) => task.id === comment.taskId)),
          ...taskCommentsByTask.flat(),
        ],
      }));
    } finally {
      setLoading(false);
    }
  }, [storyMeta]);

  const createTask = useCallback(async (payload: Omit<Task, 'id'>) => {
    const boardId = boardIdByProject[payload.projectId];
    if (!boardId) throw new Error('No board found for this project.');
    if (!authState.currentUser?.id) throw new Error('Login required');

    const storyTaskId = payload.storyId ? Number(payload.storyId) : undefined;
    const dueDate = payload.dueDate ? new Date(payload.dueDate).toISOString() : undefined;
    await api.post('/tasks', {
      title: payload.title,
      description: payload.description,
      type: payload.type === 'Bug' ? 'BUG' : 'TASK',
      priority: priorityToApi[payload.priority],
      boardId,
      reporterId: authState.currentUser.id,
      assigneeUsername: payload.assignee,
      dueDate,
      parentId: storyTaskId,
      status: statusToApi[payload.status] || 'TODO',
    });

    await loadProjectBoardData(payload.projectId);
  }, [boardIdByProject, authState.currentUser?.id, loadProjectBoardData]);

  const updateTask = useCallback(async (task: Task) => {
    const dueDate = task.dueDate ? new Date(task.dueDate).toISOString() : null;
    await api.put(`/tasks/${task.id}`, {
      title: task.title,
      description: task.description,
      priority: priorityToApi[task.priority],
      dueDate,
      status: statusToApi[task.status],
      parentId: task.storyId ? Number(task.storyId) : null,
      assigneeUsername: task.assignee,
    });
    await loadProjectBoardData(task.projectId);
  }, [loadProjectBoardData]);

  const deleteTask = useCallback(async (taskId: string) => {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task) return;
    await api.delete(`/tasks/${taskId}`);
    await loadProjectBoardData(task.projectId);
  }, [state.tasks, loadProjectBoardData]);

  const moveTask = useCallback(async (taskId: string, newStatus: string) => {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task) return;
    await api.put(`/tasks/${taskId}`, { status: statusToApi[newStatus] });
    await loadProjectBoardData(task.projectId);
  }, [state.tasks, loadProjectBoardData]);

  const createStory = useCallback(async (projectId: string, title: string, assigneeUsername?: string) => {
    const boardId = boardIdByProject[projectId];
    if (!boardId) throw new Error('No board found for this project.');
    if (!authState.currentUser?.id) throw new Error('Login required');

    const payload: any = {
      title,
      type: 'STORY',
      priority: 'MEDIUM',
      boardId,
      reporterId: authState.currentUser.id,
      status: 'TODO',
    };

    if (assigneeUsername && assigneeUsername.trim()) {
      payload.assigneeUsername = assigneeUsername.trim();
    }

    await api.post('/tasks', payload);

    await loadProjectBoardData(projectId);
  }, [boardIdByProject, authState.currentUser?.id, loadProjectBoardData]);

  const deleteStory = useCallback(async (storyId: string) => {
    const story = state.stories.find((item) => item.id === storyId);
    if (!story) return;
    await api.delete(`/tasks/${storyId}`);
    await loadProjectBoardData(story.projectId);
  }, [state.stories, loadProjectBoardData]);

  const updateStoryMode = useCallback(async (storyId: string, mode: 'auto' | 'manual') => {
    setStoryMeta((prev) => ({
      ...prev,
      [storyId]: {
        statusMode: mode,
        manualStatus: prev[storyId]?.manualStatus || 'To Do',
      },
    }));
  }, []);

  const updateStoryStatus = useCallback(async (storyId: string, status: string) => {
    const story = state.stories.find((item) => item.id === storyId);
    if (!story) return;
    await api.put(`/tasks/${storyId}`, { status: statusToApi[status] || 'TODO' });
    setStoryMeta((prev) => ({
      ...prev,
      [storyId]: {
        statusMode: prev[storyId]?.statusMode || 'manual',
        manualStatus: status,
      },
    }));
    await loadProjectBoardData(story.projectId);
  }, [state.stories, loadProjectBoardData]);

  const addComment = useCallback(async (taskId: string, text: string) => {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task) return;
    await api.post('/comments', {
      taskId: Number(taskId),
      comment: text,
    });
    await loadProjectBoardData(task.projectId);
  }, [state.tasks, loadProjectBoardData]);

  const value = useMemo(() => ({
    state,
    loading,
    loadProjectBoardData,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    createStory,
    deleteStory,
    updateStoryMode,
    updateStoryStatus,
    addComment,
  }), [
    state,
    loading,
    loadProjectBoardData,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    createStory,
    deleteStory,
    updateStoryMode,
    updateStoryStatus,
    addComment,
  ]);

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}