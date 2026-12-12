import { AlertCircle, ArrowUpRight, CheckCircle2, CircleDot, RefreshCw, Rocket, ShieldAlert } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const StatusChart = lazy(() => import('../components/StatusChart.jsx'));
const cardStyles = [
  { label: 'Total incidents', icon: ShieldAlert, field: 'total' },
  { label: 'Open', icon: CircleDot, field: 'open' },
  { label: 'In progress', icon: AlertCircle, field: 'inProgress' },
  { label: 'Resolved or closed', icon: CheckCircle2, field: 'resolved' },
  { label: 'Deployment success', icon: Rocket, field: 'deploymentSuccess' },
];

export default function DashboardPage() {
  const { session } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [incidentResult, deploymentResult] = await Promise.all([
        api('/incidents', { token: session.token }),
        api('/deployments', { token: session.token }),
      ]);
      setIncidents(incidentResult.incidents);
      setDeployments(deploymentResult.deployments);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const completed = deployments.filter((item) => item.status !== 'in_progress');
    const successful = completed.filter((item) => item.status === 'successful').length;
    return {
      total: incidents.length,
      open: incidents.filter((item) => item.status === 'open').length,
      inProgress: incidents.filter((item) => item.status === 'in_progress').length,
      resolved: incidents.filter((item) => ['resolved', 'closed'].includes(item.status)).length,
      deploymentSuccess: completed.length ? `${Math.round(successful / completed.length * 100)}%` : '—',
    };
  }, [incidents, deployments]);

  const chartData = [
    { name: 'Open', count: stats.open },
    { name: 'In progress', count: stats.inProgress },
    { name: 'Resolved', count: incidents.filter((item) => item.status === 'resolved').length },
    { name: 'Closed', count: incidents.filter((item) => item.status === 'closed').length },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Operational dashboard</p><h1 className="page-title">Good to see you, {session.user.name.split(' ')[0]}</h1><p className="mt-2 text-sm text-slate-400">Live counts from the operational records you can access.</p></div><button type="button" onClick={load} className="secondary-button" disabled={loading}><RefreshCw size={15} className={loading ? 'animate-spin' : ''}/>Refresh</button></div>
      {error && <p className="error-banner" role="alert">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{cardStyles.map(({ label, icon: Icon, field }) => <article key={field} className="stat-card"><div className="flex items-center justify-between"><p className="text-sm text-slate-400">{label}</p><Icon size={18} className="text-cyan-300"/></div><p className="mt-5 text-3xl font-semibold text-white">{loading ? '—' : stats[field]}</p><p className="mt-1 text-xs text-slate-500">{field === 'deploymentSuccess' ? 'Of completed deployments' : 'From Atlas incident records'}</p></article>)}</div>
      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <section className="panel"><div className="flex items-center justify-between"><div><h2 className="section-title">Incident status</h2><p className="mt-1 text-sm text-slate-500">Counts from the records returned by the API</p></div><Link className="inline-flex items-center gap-1 text-sm text-cyan-300 hover:text-cyan-200" to="/incidents">View incidents<ArrowUpRight size={15}/></Link></div>
          {loading ? <div className="grid h-64 place-items-center text-sm text-slate-500">Loading chart…</div> : incidents.length === 0 ? <div className="grid h-64 place-items-center text-center"><div><p className="text-slate-300">No incident data yet</p><p className="mt-1 text-sm text-slate-500">Create an incident to populate this chart.</p></div></div> : <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-slate-500">Loading chart…</div>}><StatusChart data={chartData}/></Suspense>}
        </section>
        <section className="panel"><div className="flex items-start justify-between"><div><h2 className="section-title">Recent incidents</h2><p className="mt-1 text-sm text-slate-500">Most recently updated</p></div><ShieldAlert size={18} className="text-cyan-300"/></div>
          {loading ? <p className="mt-8 text-sm text-slate-500">Loading incidents…</p> : incidents.length === 0 ? <div className="mt-8 rounded-xl border border-dashed border-slate-700 p-5 text-sm text-slate-500">Your incident list is empty.</div> : <ul className="mt-5 divide-y divide-slate-800">{[...incidents].sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0,5).map((item) => <li className="flex items-center justify-between gap-4 py-3" key={item._id}><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-200">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.service}</p></div><span className="status-badge">{item.status.replace('_', ' ')}</span></li>)}</ul>}
        </section>
      </div>
      <section className="panel"><div className="flex items-center justify-between"><div><h2 className="section-title">Recent deployments</h2><p className="mt-1 text-sm text-slate-500">Recorded releases across your environments</p></div><Link className="inline-flex items-center gap-1 text-sm text-cyan-300 hover:text-cyan-200" to="/deployments">View deployments<ArrowUpRight size={15}/></Link></div>
        {loading ? <p className="mt-5 text-sm text-slate-500">Loading deployments…</p> : deployments.length === 0 ? <div className="mt-5 rounded-xl border border-dashed border-slate-700 p-5 text-sm text-slate-500">No deployment records yet.</div> : <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{deployments.slice(0,6).map((deployment) => <li key={deployment._id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4"><div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-medium text-slate-200">{deployment.service} · {deployment.version}</p><span className="status-badge">{deployment.status.replace('_', ' ')}</span></div><p className="mt-2 text-xs capitalize text-slate-500">{deployment.environment} · {new Date(deployment.createdAt).toLocaleDateString()}</p></li>)}</ul>}
      </section>
    </div>
  );
}
