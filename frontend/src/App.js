import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider } from './context/ThemeContext';
import './utils/i18n';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EnergyManagement from './pages/EnergyManagement';
import ChargingHistory from './pages/ChargingHistory';
import AIAnalytics from './pages/AIAnalytics';
import SystemStatus from './pages/SystemStatus';
import Settings from './pages/Settings';
import UserManagement from './pages/UserManagement';
import AlertsPanel from './pages/AlertsPanel';
import KPIDashboard from './pages/KPIDashboard';
import SCADADiagram from './pages/SCADADiagram';
import HeatmapCalendar from './pages/HeatmapCalendar';
import AuditLog from './pages/AuditLog';
import Layout from './components/Layout';
import PWAInstallPrompt from './components/PWAInstallPrompt';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <Toaster position="top-right" toastOptions={{
              style: { background: '#162033', color: '#fff', border: '1px solid rgba(0,191,255,0.2)' }
            }} />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="kpi" element={<KPIDashboard />} />
                <Route path="energy" element={<EnergyManagement />} />
                <Route path="history" element={<ChargingHistory />} />
                <Route path="analytics" element={<AIAnalytics />} />
                <Route path="scada" element={<SCADADiagram />} />
                <Route path="heatmap" element={<HeatmapCalendar />} />
                <Route path="system" element={<SystemStatus />} />
                <Route path="alerts" element={<AlertsPanel />} />
                <Route path="settings" element={<PrivateRoute roles={['admin','operator']}><Settings /></PrivateRoute>} />
                <Route path="users" element={<PrivateRoute roles={['admin']}><UserManagement /></PrivateRoute>} />
                <Route path="audit" element={<PrivateRoute roles={['admin']}><AuditLog /></PrivateRoute>} />
              </Route>
            </Routes>
            <PWAInstallPrompt />
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
