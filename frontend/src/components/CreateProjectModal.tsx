import { useState, useContext } from 'react';
import { ProjectContext } from '../context/ProjectContext';
 //reusing the existing Task Modal CSS
import styles from './CreateTaskModal.module.css'; 

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateProjectModal({ isOpen, onClose }: ModalProps) {
  const { createProject } = useContext(ProjectContext);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() === '') return;

    try {
      await createProject(name, description);
      setName('');
      setDescription('');
      onClose();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to create project');
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>Create New Project</h3>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>Project Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
              autoFocus 
              placeholder="e.g., Backend API"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Description</label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="What is this project about?" 
            />
          </div>
          
          <button type="submit" className={styles.submitBtn}>
            Create Project
          </button>
        </form>
      </div>
    </div>
  );
}