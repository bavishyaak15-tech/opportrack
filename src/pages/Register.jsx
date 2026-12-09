import { useState } from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getApiError } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError('');
    if (form.password.length < 8) { setError('Use a password with at least 8 characters.'); return; }
    setLoading(true);
    try { await register(form); navigate('/dashboard', { replace: true }); }
    catch (requestError) { setError(getApiError(requestError)); }
    finally { setLoading(false); }
  }
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[.9fr_1.1fr]">
      <section className="hidden flex-col justify-between bg-[#f0f7f1] p-12 lg:flex"><Link to="/" className="flex items-center gap-2 font-bold text-teal-950"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-900 text-mint-100"><Compass /></span>opportrack</Link><div><span className="eyebrow">Build your own momentum</span><h1 className="mt-4 max-w-md text-5xl font-extrabold leading-tight">A place for your next big thing.</h1><p className="mt-5 max-w-md leading-7 text-slate-600">Organize the possibilities, the applications, and all the small steps in between.</p></div><span className="text-sm text-slate-500">Your journey, on your terms.</span></section>
      <section className="flex items-center justify-center px-5 py-10"><div className="w-full max-w-md"><Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-teal-900"><ArrowLeft size={16} /> Back home</Link><p className="eyebrow">Get started</p><h2 className="mt-2 text-3xl font-extrabold">Create your account</h2><p className="mt-2 text-sm text-slate-500">Your next step starts with one small step.</p>
        {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
        <form className="mt-6 space-y-4" onSubmit={submit}><label className="block text-sm font-semibold">Full name<input required autoComplete="name" className="field mt-2" placeholder="Alex Morgan" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="block text-sm font-semibold">Email address<input required type="email" autoComplete="email" className="field mt-2" placeholder="you@college.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="block text-sm font-semibold">Password<input required type="password" autoComplete="new-password" minLength={8} className="field mt-2" placeholder="At least 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label><button className="btn-primary mt-2 w-full" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button></form>
        <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-bold text-teal-800 hover:underline">Log in</Link></p>
      </div></section>
    </main>
  );
}
