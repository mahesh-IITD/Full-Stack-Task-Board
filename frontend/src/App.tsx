import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Projects from './pages/Projects';
import Board from './pages/Board';
import { TaskProvider } from './context/TaskContext';
import { AuthProvider } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext'; 
import { NotificationProvider } from './context/NotificationContext'; 
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <ProjectProvider> 
        <NotificationProvider>
          <TaskProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
                <Route path="/board/:projectId" element={<ProtectedRoute><Board /></ProtectedRoute>} />
              </Routes>
            </BrowserRouter>
          </TaskProvider>
        </NotificationProvider>
      </ProjectProvider>
    </AuthProvider>
  );
}

export default App;