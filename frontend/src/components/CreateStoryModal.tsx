import { useState, useContext } from 'react';
import { TaskContext } from '../context/TaskContext';
import styles from './CreateTaskModal.module.css';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export default function CreateStoryModal({ isOpen, onClose, projectId }: ModalProps) {
  const { createStory } = useContext(TaskContext);
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() === '') return;

    try {
      await createStory(projectId, title, assignee || undefined);
      setTitle('');
      setAssignee('');
      onClose();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to create story');
    }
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
          <div className={styles.formGroup}>
            <label>Assignee (Optional)</label>
            <input 
              type="text" 
              value={assignee} 
              onChange={(e) => setAssignee(e.target.value)} 
              placeholder="Enter username or leave blank" 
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