import { useEffect, useState } from 'react';
import { Check, KeyRound, Pencil, UserRound } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import api, { getApiError } from '../services/api';

function listToText(value) {
  return Array.isArray(value) ? value.join(', ') : value || '';
}

function asList(value) {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState('');
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    college: user?.college || '',
    major: user?.major || '',
    academicYear: user?.academicYear || '',
    skills: listToText(user?.skills),
    interests: listToText(user?.interests),
    emailNotifications: user?.emailNotifications !== false,
  });

  useEffect(() => {
    api.get('/auth/profile').then(({ data }) => {
      const current = data.user || data;
      updateUser(current);
      setForm({
        name: current.name || '',
        email: current.email || '',
        college: current.college || '',
        major: current.major || '',
        academicYear: current.academicYear || '',
        skills: listToText(current.skills),
        interests: listToText(current.interests),
        emailNotifications: current.emailNotifications !== false,
      });
    }).catch((error) => setNotice(getApiError(error)));
  }, [updateUser]);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const payload = {
        ...form,
        academicYear: form.academicYear ? Number(form.academicYear) : null,
        skills: asList(form.skills),
        interests: asList(form.interests),
      };
      const { data } = await api.put('/auth/profile', payload);
      const updated = data.user || data;
      updateUser(updated);
      setForm({
        ...updated,
        skills: listToText(updated.skills),
        interests: listToText(updated.interests),
        academicYear: updated.academicYear || '',
        emailNotifications: updated.emailNotifications !== false,
      });
      setEditing(false);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      setNotice(getApiError(error));
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordBusy(true);
    setNotice('');
    try {
      await api.put('/auth/change-password', passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setNotice('Password changed successfully.');
    } catch (error) {
      setNotice(getApiError(error));
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow">Your account</p><h1 className="mt-2 text-3xl font-extrabold">My profile</h1><p className="mt-2 text-sm text-slate-500">A little about you helps personalize your opportunity matches.</p>
      {notice && <p role="status" className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{notice}</p>}
      {saved && <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-mint-50 px-4 py-3 text-sm font-medium text-teal-900"><Check size={16} /> Profile updated.</p>}
      <section className="card mt-6 overflow-hidden"><div className="h-28 bg-gradient-to-r from-teal-950 via-teal-800 to-[#4a987b]" /><div className="px-5 pb-6 sm:px-8"><div className="-mt-10 flex flex-wrap items-end justify-between gap-4"><span className="grid h-20 w-20 place-items-center rounded-2xl border-4 border-white bg-mint-100 text-3xl font-extrabold text-teal-900"><UserRound size={31} /></span>{!editing && <button className="btn-secondary !py-2.5" onClick={() => setEditing(true)}><Pencil size={15} /> Edit profile</button>}</div>
        {editing ? <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold">Full name<input required maxLength={100} className="field mt-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="text-sm font-semibold">Email address<input required type="email" className="field mt-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="text-sm font-semibold">College or university<input className="field mt-2" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} placeholder="Your school" /></label><label className="text-sm font-semibold">Area of study<input className="field mt-2" value={form.major} onChange={(e) => setForm({ ...form, major: e.target.value })} placeholder="Your major" /></label><label className="text-sm font-semibold">Academic year<input className="field mt-2" type="number" min="1" max="10" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} placeholder="Optional" /></label><label className="text-sm font-semibold">Skills <span className="font-normal text-slate-400">(comma separated)</span><input className="field mt-2" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="Python, writing, design…" /></label><label className="text-sm font-semibold sm:col-span-2">Interests <span className="font-normal text-slate-400">(comma separated)</span><input className="field mt-2" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} placeholder="Hackathons, internships, workshops…" /></label><label className="flex items-center gap-3 text-sm font-medium sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-teal-800" checked={form.emailNotifications} onChange={(e) => setForm({ ...form, emailNotifications: e.target.checked })} /> Email me deadline reminders for bookmarked and tracked opportunities</label><div className="flex gap-3 sm:col-span-2"><button className="btn-primary !py-2.5" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button><button className="btn-secondary !py-2.5" type="button" onClick={() => setEditing(false)}>Cancel</button></div></form> : <div className="mt-4"><h2 className="text-2xl font-extrabold">{user?.name || 'Your name'}</h2><p className="mt-1 text-sm text-slate-500">{user?.email}</p><div className="mt-6 grid gap-4 sm:grid-cols-2">{[['College', user?.college], ['Area of study', user?.major], ['Academic year', user?.academicYear], ['Account type', user?.role], ['Skills', listToText(user?.skills)], ['Interests', listToText(user?.interests)]].map(([label, value]) => <div key={label} className="rounded-xl bg-[#f7faf6] p-4"><p className="text-xs font-semibold text-slate-400">{label}</p><p className="mt-1 text-sm font-semibold">{value || 'Not added yet'}</p></div>)}</div><p className="mt-4 text-xs text-slate-500">Email deadline reminders: {user?.emailNotifications === false ? 'Off' : 'On'}</p></div>}
      </div></section>
      <section className="card mt-5 p-5 sm:p-7"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-mint-50 text-teal-800"><KeyRound size={19} /></span><div><h2 className="font-bold">Change password</h2><p className="mt-1 text-xs text-slate-500">Choose a new password with at least 8 characters.</p></div></div><form onSubmit={changePassword} className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Current password<input className="field mt-2" type="password" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} /></label><label className="text-sm font-semibold">New password<input className="field mt-2" type="password" autoComplete="new-password" minLength={8} required value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} /></label><button className="btn-secondary w-fit !py-2.5" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Updating…' : 'Update password'}</button></form></section>
    </div>
  );
}
