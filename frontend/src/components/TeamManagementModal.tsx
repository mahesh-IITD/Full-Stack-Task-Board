import { useState, useContext } from 'react';
import { ProjectContext } from '../context/ProjectContext';
import styles from './CreateTaskModal.module.css'; // Reusing existing styling

interface TeamProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export default function TeamManagementModal({ isOpen, onClose, projectId }: TeamProps) {
  const { state, addOrUpdateMember, removeMember } = useContext(ProjectContext);
  const [newMemberIdentifier, setNewMemberIdentifier] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'Admin' | 'Member' | 'Viewer'>('Viewer');

  if (!isOpen) return null;

  const project = state.projects.find(p => p.id === projectId);
  if (!project) return null;

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMemberIdentifier.trim() === '') return;
    
    try {
      await addOrUpdateMember(projectId, newMemberIdentifier.trim(), newMemberRole);
      setNewMemberIdentifier('');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to update member');
    }
  };

  const handleRoleChange = async (userId: number | undefined, newRole: 'Admin' | 'Member' | 'Viewer') => {
    if (!userId) {
      alert('This member is missing userId and cannot be updated.');
      return;
    }
    try {
      await addOrUpdateMember(projectId, userId, newRole);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to update role');
    }
  };

  const handleRemove = async (userId: number | undefined) => {
    if (!userId) {
      alert('This member is missing userId and cannot be removed.');
      return;
    }
    try {
      await removeMember(projectId, userId);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to remove member');
    }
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
            <input type="text" value={newMemberIdentifier} onChange={e => setNewMemberIdentifier(e.target.value)} placeholder="Username or User ID..." required style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6' }} />
            <select value={newMemberRole} onChange={e => setNewMemberRole(e.target.value as 'Admin' | 'Member' | 'Viewer')} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #dfe1e6' }}>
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
                  <select value={member.role} onChange={e => void handleRoleChange(member.userId, e.target.value as 'Admin' | 'Member' | 'Viewer')} style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #dfe1e6' }}>
                    <option value="Admin">Admin</option>
                    <option value="Member">Member</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                    <button onClick={() => void handleRemove(member.userId)} style={{ padding: '4px 8px', backgroundColor: '#ffebe6', color: '#de350b', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}