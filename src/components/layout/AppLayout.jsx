import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import LeadFormModal from '../leads/LeadFormModal';
import { useLeads } from '../../context/LeadsContext';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const { createLead, mode } = useLeads();
  const { user } = useAuth();
  return <div className="shell">
    <Sidebar open={open} setOpen={setOpen} accountName={user?.name}/>
    {open && <div className="backdrop" onClick={() => setOpen(false)}/>}
    <main>
      <Header setOpen={setOpen} onAddLead={() => setAddLeadOpen(true)} disabled={mode === 'loading'} user={user}/>
      {mode === 'demo' && <div className="modeNotice">Demo mode — changes are saved in this browser. Connect the API to sync your workspace.</div>}
      <div className="page"><Outlet/></div>
    </main>
    {addLeadOpen && <LeadFormModal onClose={() => setAddLeadOpen(false)} onSave={createLead}/>}
  </div>;
}
