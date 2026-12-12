import { Plus, RefreshCw, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const initialForm = { title: '', description: '', service: '', priority: 'medium', assignedTo: '' };
const nextStatuses = {
  open: ['in_progress'],
  in_progress: ['resolved'],
  resolved: ['closed'],
  closed: [],
};

function priorityClass(priority) {
  return { critical: 'priority-critical', high: 'priority-high', medium: 'priority-medium', low: 'priority-low' }[priority] || 'priority-medium';
}

export default function IncidentsPage() {
  const { session } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pendingId, setPendingId] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const result = await api('/incidents', { token: session.token });
      setIncidents(result.incidents);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    if (session.user.role === 'admin') {
      api('/users/assignable', { token: session.token })
        .then((result) => setDevelopers(result.developers))
        .catch((requestError) => setError(requestError.message));
    }
  }, []);

  async function createIncident(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = { ...form, ...(session.user.role === 'admin' ? { assignedTo: form.assignedTo || null } : {}) };
      await api('/incidents', { token: session.token, method: 'POST', body: JSON.stringify(body) });
      setForm(initialForm);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(id, status) {
    setPendingId(id);
    setError('');
    try {
      await api(`/incidents/${id}`, { token: session.token, method: 'PATCH', body: JSON.stringify({ status }) });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPendingId('');
    }
  }

  async function changeAssignee(id, assignedTo) {
    setPendingId(id);
    setError('');
    try {
      await api(`/incidents/${id}`, { token: session.token, method: 'PATCH', body: JSON.stringify({ assignedTo: assignedTo || null }) });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPendingId('');
    }
  }

  async function removeIncident(incident) {
    if (!window.confirm(`Delete “${incident.title}”? This cannot be undone.`)) return;
    setPendingId(incident._id);
    setError('');
    try {
      await api(`/incidents/${incident._id}`, { token: session.token, method: 'DELETE' });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPendingId('');
    }
  }

  const visibleIncidents = filter === 'all' ? incidents : incidents.filter((item) => item.status === filter);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Incident management</p><h1 className="page-title">Incidents</h1><p className="mt-2 text-sm text-slate-400">Create incidents and move them through the resolution workflow.</p></div><button type="button" onClick={load} className="secondary-button" disabled={loading}><RefreshCw size={15} className={loading ? 'animate-spin' : ''} />Refresh</button></div>
      {error && <p className="error-banner" role="alert">{error}</p>}
      <section className="panel">
        <div className="mb-5 flex items-center gap-2"><Plus size={17} className="text-cyan-300"/><h2 className="section-title">Create an incident</h2></div>
        <form onSubmit={createIncident} className="grid gap-4 md:grid-cols-2">
          <label className="form-label">Title<input className="form-input mt-2" maxLength="160" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Production API unavailable" /></label>
          <label className="form-label">Service<input className="form-input mt-2" maxLength="120" required value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })} placeholder="Payments API" /></label>
          <label className="form-label">Priority<select className="form-input mt-2" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label>
          {session.user.role === 'admin' && <label className="form-label">Assign to developer<select className="form-input mt-2" value={form.assignedTo} onChange={(event) => setForm({ ...form, assignedTo: event.target.value })}><option value="">Unassigned</option>{developers.map((developer) => <option key={developer._id} value={developer._id}>{developer.name} · {developer.email}</option>)}</select></label>}
          <label className="form-label md:row-span-2">Description<textarea className="form-input mt-2 min-h-28 resize-y" maxLength="5000" required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe the impact and what is known so far." /></label>
          <div className="flex items-end"><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create incident'}<Plus size={16}/></button></div>
        </form>
      </section>
      <section className="panel overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4"><div className="flex items-center gap-2"><ShieldAlert size={17} className="text-cyan-300"/><h2 className="section-title">Incident records</h2><span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">{visibleIncidents.length}</span></div><label className="flex items-center gap-2 text-sm text-slate-400"><Search size={15}/><select aria-label="Filter by status" value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"><option value="all">All statuses</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label></div>
        {loading ? <p className="p-8 text-sm text-slate-500">Loading incidents…</p> : visibleIncidents.length === 0 ? <div className="p-10 text-center"><p className="font-medium text-slate-300">{filter === 'all' ? 'No incidents yet' : 'No incidents match this status'}</p><p className="mt-1 text-sm text-slate-500">{filter === 'all' ? 'Use the form above to record an operational issue.' : 'Choose another status filter to see more records.'}</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-slate-950/60 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3 font-medium">Incident</th><th className="px-4 py-3 font-medium">Priority</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Assignee</th><th className="px-4 py-3 font-medium">Created</th><th className="px-5 py-3 font-medium">Actions</th></tr></thead><tbody className="divide-y divide-slate-800">{visibleIncidents.map((item) => { const choices = item.status === 'closed' && session.user.role === 'admin' ? ['open'] : nextStatuses[item.status]; return <tr key={item._id} className="align-top hover:bg-slate-900/40"><td className="max-w-sm px-5 py-4"><p className="font-medium text-slate-100">{item.title}</p><p className="mt-1 text-xs text-slate-400">{item.service}</p><p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{item.description}</p></td><td className="px-4 py-4"><span className={`priority-badge ${priorityClass(item.priority)}`}>{item.priority}</span></td><td className="px-4 py-4"><span className="status-badge">{item.status.replace('_', ' ')}</span></td><td className="px-4 py-4">{session.user.role === 'admin' ? <select aria-label={'Assign ' + item.title} disabled={pendingId === item._id} className="max-w-44 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-200" value={item.assignedTo?._id || ''} onChange={(event) => changeAssignee(item._id, event.target.value)}><option value="">Unassigned</option>{developers.map((developer) => <option key={developer._id} value={developer._id}>{developer.name}</option>)}</select> : <span className="text-xs text-slate-400">{item.assignedTo?.name || 'Unassigned'}</span>}</td><td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><div className="flex items-center gap-2">{choices.length > 0 && <select aria-label={`Update ${item.title} status`} disabled={pendingId === item._id} className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-200" value="" onChange={(event) => event.target.value && changeStatus(item._id, event.target.value)}><option value="">Move to…</option>{choices.map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}</select>}{session.user.role === 'admin' && <button type="button" aria-label={`Delete ${item.title}`} disabled={pendingId === item._id} onClick={() => removeIncident(item)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={15}/></button>}</div></td></tr>; })}</tbody></table></div>}
      </section>
    </div>
  );
}
