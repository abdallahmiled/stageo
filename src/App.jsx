import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import ProfessorDashboard from './pages/ProfessorDashboard';
import EncadreurDashboard from './pages/EncadreurDashboard';

function ProtectedDashboard() {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>Chargement...</div>;
  if (!user) return <Navigate to="/" replace />;
  if (user.role === 'student') return <StudentDashboard />;
  if (user.role === 'company') return <CompanyDashboard />;
  if (user.role === 'professor') return <ProfessorDashboard />;
  if (user.role === 'encadreur') return <EncadreurDashboard />;
  return <Navigate to="/" replace />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
