import { useState } from 'react';
import { ArrowLeft, Compass, Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getApiError } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true);
    try { await login(form); navigate(location.state?.from?.pathname || '/dashboard', { replace: true }); }
    catch (requestError) { setError(getApiError(requestError)); }
    finally { setLoading(false); }
  }
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-teal-950 p-12 text-white lg:flex lg:flex-col lg:justify-between"><Link to="/" className="flex items-center gap-2 font-bold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-mint-200"><Compass /></span>opportrack</Link><div className="relative z-10 max-w-lg"><p className="eyebrow !text-mint-200">One step at a time</p><h1 className="mt-4 text-5xl font-extrabold leading-tight text-white">Your next opportunity is closer than you think.</h1><p className="mt-5 text-lg leading-8 text-white/65">Keep your plans in one place, stay on top of deadlines, and make space for what’s next.</p></div><p className="text-sm text-white/45">A little progress adds up.</p><div className="absolute -bottom-16 -right-20 h-80 w-80 rounded-full border border-white/10" /><div className="absolute -bottom-4 -right-8 h-56 w-56 rounded-full border border-white/10" /></section>
      <section className="flex min-h-screen items-center justify-center px-5 py-10"><div className="w-full max-w-md"><Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-teal-900"><ArrowLeft size={16} /> Back home</Link><p className="eyebrow">Welcome back</p><h2 className="mt-2 text-3xl font-extrabold">Log in to OpporTrack</h2><p className="mt-2 text-sm text-slate-500">Pick up right where you left off.</p>
        {error && <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
        <form className="mt-7 space-y-5" onSubmit={submit}><label className="block text-sm font-semibold">Email address<input required type="email" autoComplete="email" className="field mt-2" placeholder="you@college.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="block text-sm font-semibold">Password<span className="relative mt-2 block"><input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="field !pr-12" placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label><button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in…' : 'Log in'}</button></form>
        <p className="mt-6 text-center text-sm text-slate-500">New to OpporTrack? <Link to="/register" className="font-bold text-teal-800 hover:underline">Create an account</Link></p>
      </div></section>
    </main>
  );
}
