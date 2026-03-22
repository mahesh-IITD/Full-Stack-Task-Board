import { useState, useContext } from 'react';
import { TaskContext, type Story } from '../context/TaskContext';
import styles from './CreateTaskModal.module.css';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export default function CreateStoryModal({ isOpen, onClose, projectId }: ModalProps) {
  const { state, dispatch } = useContext(TaskContext);
  const [title, setTitle] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() === '') return;

    const projectStories = state.stories.filter(s => s.projectId === projectId);
    const existingNumbers = projectStories
      .map(s => parseInt(s.id.replace(/\D/g, ''), 10))
      .filter(n => !isNaN(n));
    
    // setting story number (default to S1 if no stories exist)
    const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
    const cleanId = `s${nextNumber}`;

    const newStory: Story = {
      id: cleanId,
      title,
      statusMode: 'auto',
      manualStatus: 'To Do',
      projectId
    };

    dispatch({ type: 'ADD_STORY', payload: newStory });
    setTitle('');
    onClose();
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>Create New Story</h3>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>Story Title</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
              autoFocus 
              placeholder="e.g., As a user, I want to..." 
            />
          </div>
          <button type="submit" className={styles.submitBtn}>
            Create Story
          </button>
        </form>
      </div>
    </div>
  );
}