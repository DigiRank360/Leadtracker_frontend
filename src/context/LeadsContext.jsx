import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { demoLeads } from '../data/demoLeads';

const LeadsContext = createContext(null);
const apiBase = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/leads`;
const authHeaders = () => { const token = localStorage.getItem('leadflow.auth.token'); return token ? { Authorization: `Bearer ${token}` } : {}; };

function readSavedLeads(storageKey = 'leadflow.leads') {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : demoLeads;
  } catch {
    return demoLeads;
  }
}

function persistLeads(leads, storageKey = 'leadflow.leads') {
  localStorage.setItem(storageKey, JSON.stringify(leads));
}

async function responseJson(response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || 'The request could not be completed.');
  return body;
}

export function LeadsProvider({ children, accountId }) {
  const storageKey = accountId ? `leadflow.leads.${accountId}` : 'leadflow.leads';
  const [leads, setLeads] = useState(() => readSavedLeads(storageKey));
  const [mode, setMode] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(apiBase, { headers: authHeaders() })
      .then(responseJson)
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data) && data.length > 0 && data.every((lead) => !lead._id)) {
          setLeads(readSavedLeads(storageKey));
          setMode('demo');
          return;
        }
        setLeads(Array.isArray(data) ? data : []);
        setMode('api');
        setError('');
      })
      .catch(() => {
        if (!active) return;
        setMode('demo');
        setLeads(readSavedLeads(storageKey));
      });
    return () => { active = false; };
  }, [storageKey]);

  const value = useMemo(() => ({
    leads,
    mode,
    error,
    async createLead(input) {
      setError('');
      if (mode === 'api') {
        const created = await responseJson(await fetch(apiBase, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify(input),
        }));
        setLeads((current) => [created, ...current]);
        return created;
      }
      const created = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      setLeads((current) => {
        const next = [created, ...current];
        persistLeads(next, storageKey);
        return next;
      });
      return created;
    },
    async updateLead(lead, updates) {
      setError('');
      if (mode === 'api' && lead._id) {
        const updated = await responseJson(await fetch(`${apiBase}/${lead._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify(updates),
        }));
        setLeads((current) => current.map((item) => item._id === lead._id ? updated : item));
        return updated;
      }
      const key = lead._id || lead.id || lead.phone;
      setLeads((current) => {
        const next = current.map((item) => (item._id || item.id || item.phone) === key ? { ...item, ...updates } : item);
        persistLeads(next, storageKey);
        return next;
      });
    },
    async deleteLead(lead) {
      setError('');
      if (mode === 'api' && lead._id) {
        await responseJson(await fetch(`${apiBase}/${lead._id}`, { method: 'DELETE', headers: authHeaders() }));
        setLeads((current) => current.filter((item) => item._id !== lead._id));
        return;
      }
      const key = lead._id || lead.id || lead.phone;
      setLeads((current) => {
        const next = current.filter((item) => (item._id || item.id || item.phone) !== key);
        persistLeads(next, storageKey);
        return next;
      });
    },
    clearError() { setError(''); },
    reportError(message) { setError(message); },
  }), [error, leads, mode]);

  return <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>;
}

export function useLeads() {
  const context = useContext(LeadsContext);
  if (!context) throw new Error('useLeads must be used within a LeadsProvider.');
  return context;
}
