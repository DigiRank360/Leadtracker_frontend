import { NavLink } from 'react-router-dom';
import { Activity, BarChart3, CalendarClock, LayoutDashboard, MessageCircle, Plug, Settings, Users, Kanban, X } from 'lucide-react';

const primaryItems = [['/', 'Overview', LayoutDashboard], ['/leads', 'Leads', Users], ['/pipeline', 'Pipeline', Kanban], ['/follow-ups', 'Follow-ups', CalendarClock]];
const channelItems = [['/whatsapp', 'WhatsApp', MessageCircle], ['/integrations', 'Integrations', Plug]];

function NavItems({ items, close }) { return items.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} onClick={close} className={({ isActive }) => `sideLink${isActive ? ' active' : ''}`}><span className="sideIcon"><Icon size={18}/></span><span className="sideLabel">{label}</span>{label === 'WhatsApp' && <i className="navConnected" title="Channel"/>}</NavLink>); }

export default function Sidebar({ open, setOpen, accountName }) {
  const close = () => setOpen(false);
  const displayName = accountName || 'Account';
  return <aside className={`sidebar ${open ? 'open' : ''}`}>
    <div className="brand"><span className="brandmark"><Activity size={18}/></span><span className="brandText"><b>LeadFlow</b><small>SALES WORKSPACE</small></span><button className="icon mobile sideClose" aria-label="Close navigation" onClick={close}><X size={19}/></button></div>
    <div className="workspacePicker accountPicker" aria-label={`Signed in as ${displayName}`}><span className="workspaceLogo">{displayName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span className="workspaceDetails"><small>LOGGED IN AS</small><b>{displayName}</b></span></div>
    <div className="sideSectionLabel">WORKSPACE</div><nav className="sideNav"><NavItems items={primaryItems} close={close}/></nav>
    <div className="sideSectionLabel channelsLabel">CHANNELS</div><nav className="sideNav"><NavItems items={channelItems} close={close}/></nav>
    <div className="sideSpacer"/><nav className="sideNav sideBottom"><NavItems items={[['/reports', 'Reports', BarChart3], ['/settings', 'Settings', Settings]]} close={close}/></nav>
    <div className="sidebarFoot brandAttribution"><span className="poweredMark"><Activity size={15}/></span><span><small>POWERED BY</small><b>DigiRank360</b></span></div>
  </aside>;
}
