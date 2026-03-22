import { useState, useContext } from 'react';
import { ProjectContext, type Project } from '../context/ProjectContext';
 //reusing the existing Task Modal CSS
import styles from './CreateTaskModal.module.css'; 

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateProjectModal({ isOpen, onClose }: ModalProps) {
  const { dispatch } = useContext(ProjectContext);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() === '') return;

    const timestamp = new Date().toLocaleString();
    
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name,
      description,
      createdAt: timestamp,
      updatedAt: timestamp,
      status: 'active'
    };

    dispatch({ type: 'ADD_PROJECT', payload: newProject });
    
    setName('');
    setDescription('');
    onClose();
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