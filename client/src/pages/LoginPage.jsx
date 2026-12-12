import { Activity, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login({ email, password });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-shell relative isolate grid min-h-screen place-items-center overflow-hidden px-5 py-10 text-slate-100">
      <div className="login-ambient" aria-hidden="true">
        <div className="login-grid" />
        <div className="login-orb login-orb-cyan" />
        <div className="login-orb login-orb-blue" />
      </div>
      <section className="login-card relative z-10 w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-7 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-9">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-cyan-300 text-slate-950"><Activity size={22} /></div>
          <div><p className="text-lg font-bold">CloudOps</p><p className="text-sm text-slate-500">Incident and deployment workspace</p></div>
        </div>
        <h1 className="text-2xl font-semibold text-white">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-400">Sign in with your CloudOps account.</p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <label className="block text-sm text-slate-300" htmlFor="login-email">Email
            <input id="login-email" className="form-input mt-2" autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <div>
            <label className="block text-sm text-slate-300" htmlFor="login-password">Password</label>
            <div className="relative mt-2">
              <input id="login-password" className="form-input pr-12" autoComplete="current-password" type={showPassword ? 'text' : 'password'} required value={password} onChange={(event) => setPassword(event.target.value)} />
              <button
                className="absolute inset-y-0 right-2 grid w-9 place-items-center rounded-lg text-slate-400 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {error && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200" role="alert">{error}</p>}
          <button className="primary-button w-full" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<ArrowRight size={16} /></button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">Need a developer account? <Link className="font-medium text-cyan-300 hover:text-cyan-200" to="/register">Create one</Link></p>
      </section>
    </main>
  );
}
