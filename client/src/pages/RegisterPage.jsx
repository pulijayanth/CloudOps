import { Activity, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-5 py-10 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-7 shadow-2xl shadow-black/30 sm:p-9">
        <div className="mb-8 flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-cyan-300 text-slate-950"><Activity size={22} /></div><div><p className="text-lg font-bold">CloudOps</p><p className="text-sm text-slate-500">Create a developer account</p></div></div>
        <h1 className="text-2xl font-semibold text-white">Join your workspace</h1>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <label className="block text-sm text-slate-300">Name<input className="form-input mt-2" name="name" autoComplete="name" maxLength="80" required value={form.name} onChange={change} /></label>
          <label className="block text-sm text-slate-300">Email<input className="form-input mt-2" name="email" autoComplete="email" type="email" required value={form.email} onChange={change} /></label>
          <label className="block text-sm text-slate-300">Password<input className="form-input mt-2" name="password" autoComplete="new-password" type="password" minLength="8" required value={form.password} onChange={change} /></label>
          <label className="block text-sm text-slate-300">Confirm password<input className="form-input mt-2" name="confirmPassword" autoComplete="new-password" type="password" minLength="8" required value={form.confirmPassword} onChange={change} /></label>
          {error && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200" role="alert">{error}</p>}
          <button className="primary-button w-full" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create developer account'}<ArrowRight size={16} /></button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link className="font-medium text-cyan-300 hover:text-cyan-200" to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
