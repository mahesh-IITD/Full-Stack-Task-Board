import { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { TaskContext, type Story } from '../context/TaskContext';
import { AuthContext } from '../context/AuthContext';
import { ProjectContext } from '../context/ProjectContext';
import CreateTaskModal from '../components/CreateTaskModal';
import CreateStoryModal from '../components/CreateStoryModal'; 
import TaskDetailsModal from '../components/TaskDetailsModal'; 
import TeamManagementModal from '../components/TeamManagementModal'; 
import Navbar from '../components/Navbar';
import styles from './Board.module.css';

export default function Board() {
  const { projectId } = useParams<{ projectId: string }>(); 
  
  const {
    state: taskState,
    loadProjectBoardData,
    moveTask,
    deleteStory,
    updateStoryMode,
    updateStoryStatus,
  } = useContext(TaskContext);
  const { state: projectState, refreshProjects } = useContext(ProjectContext);
  const { authState } = useContext(AuthContext);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false); 
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  //FILTER STATE
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects]);

  useEffect(() => {
    if (projectId) {
      void loadProjectBoardData(projectId);
    }
  }, [projectId, loadProjectBoardData]);

  const tasks = taskState.tasks.filter(t => t.projectId === projectId);
  const stories = taskState.stories.filter(s => s.projectId === projectId);
  const currentProject = projectState.projects.find(p => p.id === projectId);

  const currentUser = authState.currentUser?.name || '';
  const myRole = currentProject?.members.find(m => m.name.toLowerCase() === currentUser.toLowerCase())?.role || 'Viewer';
  
  const canEdit = myRole === 'Admin' || myRole === 'Member';
  const isAdmin = myRole === 'Admin';

  const columns = ['To Do', 'In Progress', 'Review', 'Done'];

  const uniqueAssignees = Array.from(new Set(tasks.map(t => t.assignee).filter(Boolean)));

  // Filter the tasks array before passing it to the Kanban columns
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || task.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAssignee = filterAssignee === '' || task.assignee === filterAssignee;
    const matchesPriority = filterPriority === '' || task.priority === filterPriority;
    const matchesType = filterType === '' || task.type === filterType;
    
    return matchesSearch && matchesAssignee && matchesPriority && matchesType;
  });

  const clearFilters = () => {
    setSearchQuery(''); setFilterAssignee(''); setFilterPriority(''); setFilterType('');
  };

  const calculateStoryStatus = (story: Story) => {
    if (story.statusMode === 'manual') return story.manualStatus;
    const childTasks = tasks.filter(t => t.storyId === story.id);
    if (childTasks.length === 0) return 'To Do';
    const allDone = childTasks.every(t => t.status === 'Done');
    const allToDo = childTasks.every(t => t.status === 'To Do');
    if (allDone) return 'Done';
    if (allToDo) return 'To Do';
    return 'In Progress'; 
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    if (!canEdit) { e.preventDefault(); return; } 
    e.dataTransfer.setData('text/plain', taskId); 
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  };
  
  const handleDrop = (e: React.DragEvent, newColumnName: string) => {
    e.preventDefault();
    const draggedTaskId = e.dataTransfer.getData('text/plain');
    if (!draggedTaskId) return;

    const allowedMoves: Record<string, string[]> = {
      'To Do': ['In Progress'], 'In Progress': ['To Do', 'Review'], 
      'Review': ['In Progress', 'Done'], 'Done': ['Review']
    };
    const wipLimits: Record<string, number> = { 'In Progress': 2 };
    
    const taskWeAreMoving = tasks.find(t => t.id === draggedTaskId);
    if (!taskWeAreMoving) return; 
    const currentStatus = taskWeAreMoving.status;
    
    if (!allowedMoves[currentStatus].includes(newColumnName)) {
      alert(`Illegal Move! You cannot move a task directly from "${currentStatus}" to "${newColumnName}".`);
      return; 
    }
    if (wipLimits[newColumnName] !== undefined) {
      const tasksInNewColumn = tasks.filter(t => t.status === newColumnName).length;
      if (tasksInNewColumn >= wipLimits[newColumnName]) {
        alert(`WIP Limit Reached! You cannot have more than ${wipLimits[newColumnName]} tasks in "${newColumnName}".`);
        return;
      }
    }
    void moveTask(draggedTaskId, newColumnName);
  };

  return (
    <div className={styles.boardPage}>
      <Navbar />  

      <div className={styles.contentContainer}>
        
        <header className={styles.header}>
          <h2>{currentProject?.name || 'Project Board'}</h2>
          
          <div style={{ display: 'flex', gap: '15px' }}>
            {isAdmin && <button onClick={() => setIsTeamModalOpen(true)} className={styles.createBtn} style={{ backgroundColor: '#42526e' }}>Manage Team</button>}
            {canEdit && <button onClick={() => setIsModalOpen(true)} className={styles.createBtn}>+ Create Task</button>}
            {!canEdit && <span style={{ padding: '8px', backgroundColor: '#ffebe6', color: '#de350b', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px' }}>VIEWER MODE (Read Only)</span>}
          </div>
        </header>

        <div className={styles.filterBar}>
          <input 
            type="text" 
            placeholder="Search by title or ID..." 
            className={styles.searchInput}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          
          <select className={styles.filterSelect} value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)}>
            <option value="">Any Assignee</option>
            {uniqueAssignees.map(a => <option key={a} value={a}>{a}</option>)}
          </select>

          <select className={styles.filterSelect} value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
            <option value="">Any Priority</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select className={styles.filterSelect} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">Any Type</option>
            <option value="Task">Task</option>
            <option value="Bug">Bug</option>
          </select>

          {(searchQuery || filterAssignee || filterPriority || filterType) && (
            <button className={styles.clearFiltersBtn} onClick={clearFilters}>Clear Filters</button>
          )}
        </div>

        <section className={styles.storiesSection}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0 }}>Active Stories</h3>
            {canEdit && <button onClick={() => setIsStoryModalOpen(true)} style={{ padding: '6px 12px', backgroundColor: '#f4f5f7', color: '#42526e', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>+ Create Story</button>}
          </div>

          <div className={styles.storyList}>
            {stories.map(story => {
              const currentStatus = calculateStoryStatus(story);
              const badgeColorClass = currentStatus === 'Done' ? styles.statusDone : currentStatus === 'In Progress' ? styles.statusInProgress : styles.statusDefault;

              return (
                <div key={story.id} className={styles.storyCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div><strong>{story.id.toUpperCase()}</strong>: {story.title}</div>
                    {canEdit && <button onClick={() => { if (window.confirm('Delete this story? All linked tasks will be removed.')) void deleteStory(story.id); }} style={{ background: 'none', border: 'none', color: '#de350b', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', padding: 0 }}>Delete</button>}
                  </div>
                  
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                    <span className={`${styles.statusBadge} ${badgeColorClass}`}>{currentStatus}</span>
                    <span style={{ fontSize: '12px', color: '#5e6c84', fontWeight: 500 }}>Assignee: {story.assignee}</span>
                  </div>
                  
                  {canEdit && (
                    <div className={styles.storyControls}>
                      <select className={styles.storySelect} value={story.statusMode} onChange={(e) => void updateStoryMode(story.id, e.target.value as 'auto' | 'manual')}>
                        <option value="auto">Auto</option><option value="manual">Manual</option>
                      </select>
                      {story.statusMode === 'manual' && (
                        <select className={styles.storySelect} value={story.manualStatus} onChange={(e) => void updateStoryStatus(story.id, e.target.value)}>
                          <option value="To Do">To Do</option><option value="In Progress">In Progress</option><option value="Review">Review</option><option value="Done">Done</option>
                        </select>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className={styles.kanbanGrid}>
          {columns.map(columnName => (
            <div key={columnName} className={styles.column}>
              <div className={styles.columnTitle}>
                {/*count only the FILTERED tasks! */}
                {columnName} ({filteredTasks.filter(task => task.status === columnName).length})
              </div>
              
              <div className={styles.taskList} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, columnName)}>
                {/* MAPPING FILTERED TASKS INSTEAD OF ALL TASKS */}
                {filteredTasks.filter(task => task.status === columnName).map(task => (
                  <div 
                    key={task.id} 
                    className={styles.taskCard} 
                    draggable={canEdit} 
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onClick={() => setSelectedTaskId(task.id)}
                    style={{ cursor: canEdit ? 'grab' : 'pointer' }}
                  >
                    {task.title}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>

      <CreateStoryModal isOpen={isStoryModalOpen} onClose={() => setIsStoryModalOpen(false)} projectId={projectId || ''} />
      <CreateTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} projectId={projectId || ''} />
      <TaskDetailsModal taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} canEdit={canEdit} />
      <TeamManagementModal isOpen={isTeamModalOpen} onClose={() => setIsTeamModalOpen(false)} projectId={projectId || ''} />
    </div>
  );
}