import { Activity, Boxes, ChartNoAxesCombined, LogOut, ShieldAlert } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { label: 'Overview', path: '/', icon: ChartNoAxesCombined },
  { label: 'Incidents', path: '/incidents', icon: ShieldAlert },
  { label: 'Deployments', path: '/deployments', icon: Boxes },
];

export default function ProtectedLayout() {
  const { session, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 md:grid md:grid-cols-[250px_1fr]">
      <aside className="border-b border-slate-800 bg-slate-950 p-5 md:border-b-0 md:border-r md:p-6">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-cyan-300 text-slate-950"><Activity size={21} /></div>
          <div><p className="font-bold tracking-tight text-white">CloudOps</p><p className="text-xs text-slate-500">Operations workspace</p></div>
        </div>
        <nav className="mt-7 flex gap-2 overflow-x-auto md:flex-col" aria-label="Main navigation">
          {links.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-cyan-300/10 text-cyan-200' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}>
              <Icon size={17} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-8 hidden rounded-xl border border-slate-800 bg-slate-900/60 p-3 md:block">
          <p className="truncate text-sm font-medium text-slate-200">{session?.user?.name}</p>
          <p className="mt-1 truncate text-xs text-slate-500">{session?.user?.email}</p>
          <p className="mt-2 text-xs capitalize text-cyan-300">{session?.user?.role}</p>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-slate-800 px-5 py-4 md:px-8">
          <div><p className="text-sm font-medium text-white">Cloud Operations</p><p className="mt-0.5 text-xs text-slate-500">Monitor incidents and deployments</p></div>
          <button onClick={logout} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-900" type="button"><LogOut size={15} />Sign out</button>
        </header>
        <main className="mx-auto max-w-7xl p-5 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
