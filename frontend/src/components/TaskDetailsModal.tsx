import { useContext, useState, useEffect } from 'react';
import { TaskContext, type Comment, type Task } from '../context/TaskContext';
import { NotificationContext } from '../context/NotificationContext'; 
import styles from './TaskDetailsModal.module.css';

interface DetailsProps {
  taskId: string | null;
  onClose: () => void;
  canEdit: boolean;
}

export default function TaskDetailsModal({ taskId, onClose, canEdit }: DetailsProps) {
  const { state, dispatch } = useContext(TaskContext);
  const { dispatch: notifDispatch } = useContext(NotificationContext); 
  
  const [newCommentText, setNewCommentText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState<Task | null>(null);

  useEffect(() => {
    setIsEditing(false);
    if (taskId) {
      const taskToEdit = state.tasks.find(t => t.id === taskId);
      if (taskToEdit) setEditFormData(taskToEdit);
    }
  }, [taskId, state.tasks]);

  if (!taskId || !editFormData) return null;

  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return null;

  const taskComments = state.comments.filter(c => c.taskId === taskId);
  
  const projectStories = state.stories.filter(s => s.projectId === task.projectId);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCommentText.trim() === '') return;
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      taskId: taskId,
      author: 'Mahesh', 
      text: newCommentText,
      timestamp: new Date().toLocaleString()
    };
    dispatch({ type: 'ADD_COMMENT', payload: newComment });
    setNewCommentText('');
  };

  const handleDelete = () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this issue? This cannot be undone.");
    if (confirmDelete) {
      if (task.assignee && task.assignee.trim() !== '' && task.assignee.trim() !== 'Unassigned') {
        notifDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: `n-${Date.now()}`,
            message: `Task "${task.title}" was permanently deleted.`,
            isRead: false,
            timestamp: new Date().toLocaleString(),
            recipient: task.assignee.trim() 
          }
        });
      }
      dispatch({ type: 'DELETE_TASK', payload: task.id });
      onClose(); 
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({ type: 'EDIT_TASK', payload: editFormData });
    setIsEditing(false); 
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        
        <div className={styles.header}>
          <div>
            <span className={styles.taskTypeBadge} style={{ marginRight: '10px', padding: '4px 8px', backgroundColor: '#dfe1e6', borderRadius: '3px', fontSize: '12px', fontWeight: 'bold' }}>
              {isEditing ? 'EDITING: ' : ''}{task.type}
            </span>
            <span style={{ color: '#5e6c84', fontSize: '14px' }}>{task.id}</span>
            {!isEditing && <h2 style={{ marginTop: '10px' }}>{task.title}</h2>}
          </div>
          
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {/* Viewers cannot see edit/delete buttons */}
            {!isEditing && canEdit && (
              <button onClick={() => setIsEditing(true)} style={{ padding: '6px 12px', backgroundColor: '#f4f5f7', color: '#42526e', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
                Edit Issue
              </button>
            )}
            {canEdit && (
              <button onClick={handleDelete} style={{ padding: '6px 12px', backgroundColor: '#ffebe6', color: '#de350b', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
                Delete Issue
              </button>
            )}
            <button className={styles.closeBtn} onClick={onClose} style={{ fontSize: '24px', background: 'none', border: 'none', cursor: 'pointer', color: '#5e6c84' }}>&times;</button>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveEdit} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ fontWeight: 'bold', fontSize: '12px', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>Title</label>
              <input type="text" value={editFormData.title} onChange={e => setEditFormData({...editFormData, title: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6' }} required />
            </div>
            
            <div>
              <label style={{ fontWeight: 'bold', fontSize: '12px', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>Description</label>
              <textarea value={editFormData.description} onChange={e => setEditFormData({...editFormData, description: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6', minHeight: '100px', resize: 'vertical' }} />
            </div>

            <div>
              <label style={{ fontWeight: 'bold', fontSize: '12px', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>Parent Story</label>
              <select 
                value={editFormData.storyId || ''} 
                onChange={e => setEditFormData({...editFormData, storyId: e.target.value || undefined})} 
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6' }}
              >
                <option value="">None (Unlinked)</option>
                {projectStories.map(s => (
                  <option key={s.id} value={s.id}>{s.id.toUpperCase()}: {s.title}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={{ fontWeight: 'bold', fontSize: '12px', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>Priority</label>
                <select value={editFormData.priority} onChange={e => setEditFormData({...editFormData, priority: e.target.value as 'Low'|'Medium'|'High'|'Critical'})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6' }}>
                  <option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option><option value="Critical">Critical</option>
                </select>
              </div>
              <div>
                <label style={{ fontWeight: 'bold', fontSize: '12px', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>Assignee</label>
                <input type="text" value={editFormData.assignee} onChange={e => setEditFormData({...editFormData, assignee: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" style={{ padding: '8px 16px', backgroundColor: '#0052cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save Changes</button>
              <button type="button" onClick={() => setIsEditing(false)} style={{ padding: '8px 16px', backgroundColor: 'transparent', color: '#42526e', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
            </div>
          </form>
        ) : (
          <div className={styles.body} style={{ display: 'flex', gap: '30px', padding: '20px' }}>
            <div className={styles.mainContent} style={{ flex: 2 }}>
              <h4 style={{ color: '#5e6c84', marginBottom: '10px' }}>Description</h4>
              <div style={{ backgroundColor: '#f4f5f7', padding: '15px', borderRadius: '4px', minHeight: '60px' }}>
                {task.description || "No description provided."}
              </div>
              
              <h4 style={{ marginTop: '30px', marginBottom: '15px', color: '#5e6c84' }}>Activity & Comments</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
                {taskComments.length === 0 ? (
                  <div style={{ color: '#7a869a', fontSize: '14px' }}>No comments yet.</div>
                ) : (
                  taskComments.map(comment => (
                    <div key={comment.id} style={{ borderBottom: '1px solid #dfe1e6', paddingBottom: '10px' }}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'baseline', marginBottom: '5px' }}>
                        <strong style={{ color: '#172b4d', fontSize: '14px' }}>{comment.author}</strong>
                        <span style={{ color: '#5e6c84', fontSize: '12px' }}>{comment.timestamp}</span>
                      </div>
                      <div style={{ color: '#172b4d', fontSize: '14px', whiteSpace: 'pre-wrap' }}>{comment.text}</div>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleAddComment} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <textarea 
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '2px solid #dfe1e6', resize: 'vertical', minHeight: '60px', fontFamily: 'inherit' }}
                />
                <button type="submit" style={{ alignSelf: 'flex-start', padding: '8px 16px', backgroundColor: '#0052cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Save Comment
                </button>
              </form>
            </div>

            <div className={styles.sidebar} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div><label style={{ fontSize: '12px', fontWeight: 'bold', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>STATUS</label><div style={{ padding: '4px 8px', backgroundColor: '#dfe1e6', borderRadius: '3px', width: 'max-content', fontWeight: 'bold', fontSize: '12px', color: '#42526e' }}>{task.status}</div></div>
              
            
              <div>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>STORY</label>
                <div style={{ color: '#0052cc', fontSize: '14px', fontWeight: 'bold' }}>{task.storyId ? task.storyId.toUpperCase() : 'None'}</div>
              </div>

              <div><label style={{ fontSize: '12px', fontWeight: 'bold', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>PRIORITY</label><div style={{ color: '#172b4d', fontSize: '14px' }}>{task.priority}</div></div>
              <div><label style={{ fontSize: '12px', fontWeight: 'bold', color: '#5e6c84', display: 'block', marginBottom: '5px' }}>ASSIGNEE</label><div style={{ color: '#172b4d', fontSize: '14px' }}>{task.assignee}</div></div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}