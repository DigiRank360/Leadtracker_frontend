import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Pipeline from './pages/Pipeline';
import FollowUps from './pages/FollowUps';
import Integrations from './pages/Integrations';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import WhatsApp from './pages/WhatsApp';
import AuthPage from './pages/AuthPage';
import { useAuth } from './context/AuthContext';
import { LeadsProvider } from './context/LeadsContext';

export default function App() {
  const { user, checking } = useAuth();
  if (checking) return <div className="authLoading"><span className="brandmark">L</span><span>Opening your workspace…</span></div>;
  return <Routes><Route path="/login" element={user ? <Navigate to="/" replace/> : <AuthPage/>}/><Route path="/register" element={user ? <Navigate to="/" replace/> : <AuthPage register/>}/><Route element={user ? <LeadsProvider accountId={user.id}><AppLayout/></LeadsProvider> : <Navigate to="/login" replace/>}>
    <Route path="/" element={<Dashboard/>}/>
    <Route path="/leads" element={<Leads/>}/>
    <Route path="/pipeline" element={<Pipeline/>}/>
    <Route path="/follow-ups" element={<FollowUps/>}/>
    <Route path="/integrations" element={<Integrations/>}/>
    <Route path="/whatsapp" element={<WhatsApp/>}/>
    <Route path="/reports" element={<Reports/>}/>
    <Route path="/settings" element={<Settings/>}/>
    <Route path="*" element={<Dashboard/>}/>
  </Route></Routes>;
}
