import { Boxes, Check, CircleAlert, Plus, RefreshCw, Rocket, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const initialForm = { service: '', version: '', environment: 'development', status: 'successful', commitHash: '', notes: '', failureReason: '' };
const environments = ['development', 'staging', 'production'];
const statuses = ['in_progress', 'successful', 'failed'];

function statusStyle(status) {
  return { in_progress: 'text-cyan-200 bg-cyan-400/10', successful: 'text-emerald-200 bg-emerald-400/10', failed: 'text-rose-200 bg-rose-400/10' }[status] || 'text-slate-300 bg-slate-700';
}

export default function DeploymentsPage() {
  const { session } = useAuth();
  const [deployments, setDeployments] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [environmentFilter, setEnvironmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const result = await api('/deployments', { token: session.token });
      setDeployments(result.deployments);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function createDeployment(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api('/deployments', { token: session.token, method: 'POST', body: JSON.stringify(form) });
      setForm(initialForm);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function finishDeployment(deployment, status) {
    let failureReason;
    if (status === 'failed') {
      failureReason = window.prompt('Briefly describe why the deployment failed:');
      if (!failureReason?.trim()) return;
    }
    setPendingId(deployment._id);
    setError('');
    try {
      const update = status === 'failed' ? { status, failureReason } : { status };
      await api(`/deployments/${deployment._id}`, { token: session.token, method: 'PATCH', body: JSON.stringify(update) });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPendingId('');
    }
  }

  async function removeDeployment(deployment) {
    if (!window.confirm(`Delete deployment ${deployment.version} for ${deployment.service}?`)) return;
    setPendingId(deployment._id);
    setError('');
    try {
      await api(`/deployments/${deployment._id}`, { token: session.token, method: 'DELETE' });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPendingId('');
    }
  }

  const visibleDeployments = deployments.filter((deployment) =>
    (environmentFilter === 'all' || deployment.environment === environmentFilter)
    && (statusFilter === 'all' || deployment.status === statusFilter));

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Release history</p><h1 className="page-title">Deployments</h1><p className="mt-2 text-sm text-slate-400">Record real deployment outcomes across your environments.</p></div><button type="button" onClick={load} className="secondary-button" disabled={loading}><RefreshCw size={15} className={loading ? 'animate-spin' : ''}/>Refresh</button></div>
      {error && <p className="error-banner" role="alert">{error}</p>}
      <section className="panel">
        <div className="mb-5 flex items-center gap-2"><Plus size={17} className="text-cyan-300"/><h2 className="section-title">Record a deployment</h2></div>
        <form onSubmit={createDeployment} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <label className="form-label">Service<input className="form-input mt-2" maxLength="120" required value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })} placeholder="Payments API"/></label>
          <label className="form-label">Version or release<input className="form-input mt-2" maxLength="80" required value={form.version} onChange={(event) => setForm({ ...form, version: event.target.value })} placeholder="v1.4.2"/></label>
          <label className="form-label">Environment<select className="form-input mt-2" value={form.environment} onChange={(event) => setForm({ ...form, environment: event.target.value })}>{environments.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="form-label">Outcome<select className="form-input mt-2" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{statuses.map((item) => <option key={item} value={item}>{item.replace('_', ' ')}</option>)}</select></label>
          <label className="form-label">Commit hash <span className="font-normal text-slate-500">(optional)</span><input className="form-input mt-2" maxLength="64" value={form.commitHash} onChange={(event) => setForm({ ...form, commitHash: event.target.value })} placeholder="a1b2c3d"/></label>
          {form.status === 'failed' && <label className="form-label">Failure reason<input className="form-input mt-2" maxLength="2000" required value={form.failureReason} onChange={(event) => setForm({ ...form, failureReason: event.target.value })} placeholder="Health check timed out"/></label>}
          <label className="form-label sm:col-span-2 xl:col-span-3">Release notes <span className="font-normal text-slate-500">(optional)</span><textarea className="form-input mt-2 min-h-20 resize-y" maxLength="2000" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="What changed in this release?"/></label>
          <div className="sm:col-span-2 xl:col-span-3"><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save deployment'}<Rocket size={16}/></button></div>
        </form>
      </section>
      <section className="panel overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4"><div className="flex items-center gap-2"><Boxes size={17} className="text-cyan-300"/><h2 className="section-title">Deployment history</h2><span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">{visibleDeployments.length}</span></div><div className="flex gap-2"><select aria-label="Filter by environment" value={environmentFilter} onChange={(event) => setEnvironmentFilter(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"><option value="all">All environments</option>{environments.map((item) => <option key={item} value={item}>{item}</option>)}</select><select aria-label="Filter by outcome" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"><option value="all">All outcomes</option>{statuses.map((item) => <option key={item} value={item}>{item.replace('_', ' ')}</option>)}</select></div></div>
        {loading ? <p className="p-8 text-sm text-slate-500">Loading deployment history…</p> : visibleDeployments.length === 0 ? <div className="p-10 text-center"><p className="font-medium text-slate-300">No deployments recorded</p><p className="mt-1 text-sm text-slate-500">Record a deployment above to begin the release history.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="bg-slate-950/60 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3 font-medium">Release</th><th className="px-4 py-3 font-medium">Environment</th><th className="px-4 py-3 font-medium">Outcome</th><th className="px-4 py-3 font-medium">Recorded by</th><th className="px-4 py-3 font-medium">Date</th><th className="px-5 py-3 font-medium">Actions</th></tr></thead><tbody className="divide-y divide-slate-800">{visibleDeployments.map((deployment) => <tr key={deployment._id} className="align-top hover:bg-slate-900/40"><td className="max-w-xs px-5 py-4"><p className="font-medium text-slate-100">{deployment.service} <span className="text-slate-400">{deployment.version}</span></p>{deployment.commitHash && <p className="mt-1 font-mono text-xs text-slate-500">{deployment.commitHash}</p>}{deployment.notes && <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{deployment.notes}</p>}{deployment.failureReason && <p className="mt-2 flex gap-1.5 text-xs text-rose-300"><CircleAlert size={13} className="mt-0.5 shrink-0"/>{deployment.failureReason}</p>}</td><td className="px-4 py-4 capitalize text-slate-300">{deployment.environment}</td><td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyle(deployment.status)}`}>{deployment.status === 'successful' ? <Check size={13}/> : deployment.status === 'failed' ? <CircleAlert size={13}/> : <RefreshCw size={13} />}{deployment.status.replace('_', ' ')}</span></td><td className="px-4 py-4 text-xs text-slate-400">{deployment.deployedBy?.name || '—'}</td><td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">{new Date(deployment.createdAt).toLocaleString()}</td><td className="px-5 py-4"><div className="flex items-center gap-2">{deployment.status === 'in_progress' && <><button type="button" disabled={pendingId === deployment._id} onClick={() => finishDeployment(deployment, 'successful')} className="rounded-lg border border-emerald-500/20 px-2.5 py-1.5 text-xs text-emerald-200 hover:bg-emerald-400/10">Complete</button><button type="button" disabled={pendingId === deployment._id} onClick={() => finishDeployment(deployment, 'failed')} className="rounded-lg border border-rose-500/20 px-2.5 py-1.5 text-xs text-rose-200 hover:bg-rose-400/10">Fail</button></>}{session.user.role === 'admin' && <button type="button" aria-label={`Delete ${deployment.version}`} disabled={pendingId === deployment._id} onClick={() => removeDeployment(deployment)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={15}/></button>}</div></td></tr>)}</tbody></table></div>}
      </section>
    </div>
  );
}

