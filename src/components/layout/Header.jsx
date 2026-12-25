import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Check, ChevronRight, Command, Menu, Plus, Search, UserRoundPlus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLeads } from '../../context/LeadsContext';

const pageNames = { '/': 'Overview', '/leads': 'Leads', '/pipeline': 'Pipeline', '/follow-ups': 'Follow-ups', '/whatsapp': 'WhatsApp', '/integrations': 'Integrations', '/reports': 'Reports', '/settings': 'Settings' };
const leadKey = (lead) => String(lead._id || lead.id || lead.phone || lead.name || 'lead');
const readKey = (userId) => `leadflow.notifications.read.${userId || 'account'}`;

export default function Header({ setOpen, onAddLead, disabled = false, user }) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [readIds, setReadIds] = useState(() => { try { return JSON.parse(localStorage.getItem(readKey(user?.id)) || '[]'); } catch { return []; } });
  const searchRef = useRef(null);
  const searchAreaRef = useRef(null);
  const noticeAreaRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  const { leads } = useLeads();

  useEffect(() => {
    setQuery(location.pathname === '/leads' ? new URLSearchParams(location.search).get('q') || '' : '');
    setSearchOpen(false);
    setNoticeOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchRef.current?.focus(); setSearchOpen(true); }
      if (event.key === 'Escape') { setSearchOpen(false); setNoticeOpen(false); searchRef.current?.blur(); }
    };
    const onPointerDown = (event) => {
      if (!searchAreaRef.current?.contains(event.target)) setSearchOpen(false);
      if (!noticeAreaRef.current?.contains(event.target)) setNoticeOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('pointerdown', onPointerDown); };
  }, []);

  useEffect(() => {
    try { setReadIds(JSON.parse(localStorage.getItem(readKey(user?.id)) || '[]')); } catch { setReadIds([]); }
  }, [user?.id]);

  const suggestions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return leads.filter((lead) => `${lead.name || ''} ${lead.phone || ''} ${lead.email || ''} ${lead.source || ''} ${lead.campaign || ''}`.toLowerCase().includes(needle)).slice(0, 5);
  }, [leads, query]);

  const notifications = useMemo(() => {
    const now = Date.now();
    const overdue = leads.filter((lead) => lead.nextFollowUp && !['Converted', 'Lost'].includes(lead.status) && new Date(lead.nextFollowUp).getTime() < now).map((lead) => ({ id: `overdue-${leadKey(lead)}`, type: 'overdue', title: 'Follow-up is overdue', detail: `${lead.name || 'A lead'} needs a reply`, lead }));
    const fresh = leads.filter((lead) => lead.status === 'New').map((lead) => ({ id: `new-${leadKey(lead)}`, type: 'new', title: 'New lead added', detail: `${lead.name || 'New contact'} · ${lead.source || 'Manual'}`, lead }));
    return [...overdue, ...fresh].slice(0, 8);
  }, [leads]);
  const unreadCount = notifications.filter((item) => !readIds.includes(item.id)).length;

  function goToSearch(term = query) {
    const value = term.trim();
    navigate(`/leads${value ? `?q=${encodeURIComponent(value)}` : ''}`);
    setSearchOpen(false);
    searchRef.current?.blur();
  }

  function markAllRead() {
    const next = [...new Set([...readIds, ...notifications.map((item) => item.id)])];
    setReadIds(next);
    localStorage.setItem(readKey(user?.id), JSON.stringify(next));
  }

  function openNotification(item) {
    const next = [...new Set([...readIds, item.id])];
    setReadIds(next); localStorage.setItem(readKey(user?.id), JSON.stringify(next));
    setNoticeOpen(false);
    if (item.type === 'overdue') navigate('/follow-ups');
    else navigate(`/leads?q=${encodeURIComponent(item.lead.name || '')}`);
  }

  const pageName = pageNames[location.pathname] || 'Overview';
  const initials = (user?.name || 'User').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  return <header className="topbar">
    <div className="topbarContext"><button className="icon mobile menuButton" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20}/></button><span className="crumbWorkspace">{user?.name || 'Account'}</span><ChevronRight size={14} className="crumbArrow"/><span className="crumbCurrent">{pageName}</span></div>
    <div className="topSearchWrap" ref={searchAreaRef}>
      <form className="search topSearch" role="search" onSubmit={(event) => { event.preventDefault(); goToSearch(); }}>
        <Search size={16}/><input ref={searchRef} aria-label="Search leads" value={query} onFocus={() => setSearchOpen(true)} onChange={(event) => { setQuery(event.target.value); setSearchOpen(true); }} placeholder="Search leads, phone or campaign..."/><kbd><Command size={11}/> K</kbd>
        {query && <button className="searchClear" type="button" aria-label="Clear search" onClick={() => { setQuery(''); setSearchOpen(true); searchRef.current?.focus(); }}><X size={13}/></button>}
      </form>
      {searchOpen && query.trim() && <div className="topSearchResults"><div className="searchResultsHead"><span>Matching leads</span><small>{suggestions.length} found</small></div>{suggestions.length ? suggestions.map((lead) => <button key={leadKey(lead)} onClick={() => goToSearch(lead.name || query)}><span className="searchResultAvatar">{(lead.name || '?').slice(0, 1).toUpperCase()}</span><span><b>{lead.name || 'Unnamed lead'}</b><small>{lead.phone || lead.email || lead.source || 'Lead record'}</small></span><ChevronRight size={14}/></button>) : <div className="searchNoResults">No matching leads. Press Enter to open filtered leads.</div>}<div className="searchResultsFoot">Press <kbd>Enter</kbd> to view all results</div></div>}
    </div>
    <div className="headActions">
      <div className="notificationWrap" ref={noticeAreaRef}>
        <button className={`icon notificationButton${noticeOpen ? ' isOpen' : ''}`} aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={noticeOpen} onClick={() => setNoticeOpen((open) => !open)}><Bell size={18}/>{unreadCount > 0 && <i/>}</button>
        {noticeOpen && <div className="notificationPanel"><div className="notificationPanelHead"><span><b>Notifications</b><small>{unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}</small></span>{unreadCount > 0 && <button onClick={markAllRead}>Mark all read</button>}</div><div className="notificationList">{notifications.length ? notifications.map((item) => <button key={item.id} className={`notificationItem ${readIds.includes(item.id) ? 'read' : 'unread'}`} onClick={() => openNotification(item)}><span className={`notificationType ${item.type}`}>{item.type === 'overdue' ? <Bell size={15}/> : <UserRoundPlus size={15}/>}</span><span className="notificationCopy"><b>{item.title}</b><small>{item.detail}</small></span>{!readIds.includes(item.id) && <i className="unreadDot"/>}</button>) : <div className="notificationsEmpty"><span><Check size={17}/></span><b>No notifications yet</b><small>New leads and overdue follow-ups will appear here.</small></div>}</div><button className="notificationFooter" onClick={() => { setNoticeOpen(false); navigate('/follow-ups'); }}>View follow-ups <ChevronRight size={14}/></button></div>}
      </div>
      <span className="headDivider"/>
      <button className="primary addLeadButton" onClick={onAddLead} disabled={disabled}><Plus size={16}/> Add lead</button>
      <button className="profileButton" onClick={signOut} title="Sign out" aria-label={`${user?.name || 'User'} · sign out`}><span className="avatar">{initials}</span><span className="profileCopy"><b>{user?.name || 'User'}</b><small>Sign out</small></span><ChevronRight size={14}/></button>
    </div>
  </header>;
}
