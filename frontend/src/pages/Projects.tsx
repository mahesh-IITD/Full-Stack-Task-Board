import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectContext } from '../context/ProjectContext';
import CreateProjectModal from '../components/CreateProjectModal'; 
import Navbar from '../components/Navbar'; 
import styles from './Projects.module.css';

export default function Projects() {
  const navigate = useNavigate();
  const { state, refreshProjects, loading } = useContext(ProjectContext); 
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects]);

  const activeProjects = state.projects.filter(p => p.status === 'active');

  const handleProjectClick = (projectId: string) => {
    // pushes the exact project ID into the URL
    navigate(`/board/${projectId}`); 
  };

  return (
    <div className={styles.pageContainer}>
      <Navbar />

      <div className={styles.contentContainer}>
        <header className={styles.header}>
          <h2>Your Projects</h2>
          <button onClick={() => setIsModalOpen(true)} className={styles.createBtn}>
            + Create Project
          </button>
        </header>

        <div className={styles.projectGrid}>
          {loading && <p>Loading projects...</p>}
          {activeProjects.map((project) => (
            <div 
              key={project.id} 
              className={styles.card}
              onClick={() => handleProjectClick(project.id)}
            >
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <div style={{ marginTop: '15px', fontSize: '11px', color: '#7a869a' }}>
                Created: {project.createdAt}
              </div>
            </div>
          ))}
        </div>
      </div>

      <CreateProjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}