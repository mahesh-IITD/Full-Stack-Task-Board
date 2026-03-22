import { useState, useContext } from 'react';
import { ProjectContext } from '../context/ProjectContext';
import styles from './CreateTaskModal.module.css'; // Reusing existing styling

interface TeamProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export default function TeamManagementModal({ isOpen, onClose, projectId }: TeamProps) {
  const { state, dispatch } = useContext(ProjectContext);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'Admin' | 'Member' | 'Viewer'>('Viewer');

  if (!isOpen) return null;

  const project = state.projects.find(p => p.id === projectId);
  if (!project) return null;

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMemberName.trim() === '') return;
    
    // Check if user is already in the project
    if (project.members.some(m => m.name.toLowerCase() === newMemberName.trim().toLowerCase())) {
      alert("User is already in this project.");
      return;
    }

    dispatch({
      type: 'ADD_MEMBER',
      payload: { projectId, member: { name: newMemberName.trim(), role: newMemberRole } }
    });
    setNewMemberName('');
  };

  const handleRemove = (name: string) => {
    dispatch({ type: 'REMOVE_MEMBER', payload: { projectId, memberName: name } });
  };

  const handleRoleChange = (name: string, newRole: 'Admin' | 'Member' | 'Viewer') => {
    dispatch({ type: 'UPDATE_ROLE', payload: { projectId, memberName: name, newRole } });
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3>Manage Team: {project.name}</h3>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>

        <div style={{ padding: '20px' }}>
          <form onSubmit={handleAddMember} style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
            <input type="text" value={newMemberName} onChange={e => setNewMemberName(e.target.value)} placeholder="Username to add..." required style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6' }} />
            <select value={newMemberRole} onChange={e => setNewMemberRole(e.target.value as any)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6' }}>
              <option value="Admin">Admin</option>
              <option value="Member">Member</option>
              <option value="Viewer">Viewer</option>
            </select>
            <button type="submit" style={{ padding: '8px 16px', backgroundColor: '#0052cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Add</button>
          </form>

          <h4 style={{ marginBottom: '15px', color: '#5e6c84' }}>Current Members</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {project.members.map(member => (
              <div key={member.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', backgroundColor: '#f4f5f7', borderRadius: '4px' }}>
                <strong style={{ color: '#172b4d' }}>{member.name}</strong>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <select value={member.role} onChange={e => handleRoleChange(member.name, e.target.value as any)} style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #dfe1e6' }}>
                    <option value="Admin">Admin</option>
                    <option value="Member">Member</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                  <button onClick={() => handleRemove(member.name)} style={{ padding: '4px 8px', backgroundColor: '#ffebe6', color: '#de350b', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}