import { useState, useContext } from 'react';
import { TaskContext, type Task } from '../context/TaskContext';
import { NotificationContext } from '../context/NotificationContext';
import { AuthContext } from '../context/AuthContext';
import styles from './CreateTaskModal.module.css';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string; 
}

export default function CreateTaskModal({ isOpen, onClose, projectId }: ModalProps) {
  const { state: taskState, dispatch: taskDispatch } = useContext(TaskContext);
  const { dispatch: notifDispatch } = useContext(NotificationContext);
  const { authState } = useContext(AuthContext);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'Task' | 'Bug'>('Task');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [assignee, setAssignee] = useState('');
  const [reporter, setReporter] = useState(authState.currentUser?.name || 'Unknown'); 
  const [dueDate, setDueDate] = useState('');
  const [storyId, setStoryId] = useState(''); 

  if (!isOpen) return null;

  // selecting stories that belong to this specific project
  const projectStories = taskState.stories.filter(s => s.projectId === projectId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() === '') return;

    const newTask: Task = {
      id: `t-${Date.now()}`,
      title,
      description,
      status: 'To Do', 
      priority,
      assignee: assignee || 'Unassigned',
      reporter,
      dueDate,
      type,
      projectId,
      storyId: storyId === '' ? undefined : storyId 
    };

    taskDispatch({ type: 'ADD_TASK', payload: newTask });

    if (assignee && assignee.trim() !== '') {
      notifDispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          id: `n-${Date.now()}`,
          message: `You were assigned a new task: "${title}"`,
          isRead: false,
          timestamp: new Date().toLocaleString(),
          recipient: assignee.trim() 
        }
      });
    }

    setTitle(''); setDescription(''); setType('Task'); setPriority('Medium');
    setAssignee(''); setReporter(authState.currentUser?.name || 'Unknown');
    setDueDate(''); setStoryId('');
    onClose();
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>Create New Issue</h3>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
          </div>

          <div className={styles.formGroup}>
            <label>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Provide task details..." />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Issue Type</label>
              <select value={type} onChange={(e) => setType(e.target.value as 'Task' | 'Bug')}>
                <option value="Task">Task</option>
                <option value="Bug">Bug</option>
              </select>
            </div>
            
            <div className={styles.formGroup}>
              <label>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High' | 'Critical')}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Added Parent Story Dropdown */}
          <div className={styles.formGroup}>
            <label>Parent Story (Optional)</label>
            <select value={storyId} onChange={(e) => setStoryId(e.target.value)}>
              <option value="">None</option>
              {projectStories.map(story => (
                <option key={story.id} value={story.id}>
                  {story.id.toUpperCase()}: {story.title}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Assignee</label>
              <input type="text" value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="e.g. Nisha" />
            </div>

            <div className={styles.formGroup}>
              <label>Reporter</label>
              <input type="text" value={reporter} onChange={(e) => setReporter(e.target.value)} />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Due Date</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          
          <button type="submit" className={styles.submitBtn}>
            Create Issue
          </button>
        </form>
      </div>
    </div>
  );
}