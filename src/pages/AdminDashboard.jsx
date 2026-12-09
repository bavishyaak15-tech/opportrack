import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, Check, Plus, ShieldCheck, Trash2, UsersRound, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';
import api, { getApiError } from '../services/api';
import { formatDate } from '../utils/formatDate';

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [pending, setPending] = useState([]);
  const [verified, setVerified] = useState([]);
  const [users, setUsers] = useState([]);
  const [roleChanges, setRoleChanges] = useState({});
  const [rejectionReasons, setRejectionReasons] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    const results = await Promise.allSettled([
      api.get('/admin/dashboard'),
      api.get('/admin/opportunities/pending'),
      api.get('/admin/users', { params: { limit: 100 } }),
      api.get('/opportunities', { params: { limit: 20, sort: 'newest' } }),
    ]);
    const errors = [];
    if (results[0].status === 'fulfilled') setDashboard(results[0].value.data);
    else errors.push(getApiError(results[0].reason));
    if (results[1].status === 'fulfilled') setPending(results[1].value.data.opportunities || []);
    else errors.push(getApiError(results[1].reason));
    if (results[2].status === 'fulfilled') {
      const list = results[2].value.data.users || [];
      setUsers(list);
      setRoleChanges(Object.fromEntries(list.map((user) => [user._id, user.role])));
    } else errors.push(getApiError(results[2].reason));
    if (results[3].status === 'fulfilled') setVerified(results[3].value.data.opportunities || []);
    else errors.push(getApiError(results[3].reason));
    if (errors.length) setNotice(errors.join(' '));
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function moderate(opportunityId, action) {
    setBusyId(opportunityId);
    setNotice('');
    try {
      const path = `/admin/opportunities/${opportunityId}/${action}`;
      await api.put(path, action === 'reject' ? { reason: rejectionReasons[opportunityId] || '' } : {});
      setPending((current) => current.filter((item) => item._id !== opportunityId));
      setNotice(action === 'approve' ? 'Opportunity approved and published.' : 'Opportunity rejected.');
      const { data } = await api.get('/admin/dashboard');
      setDashboard(data);
    } catch (error) {
      setNotice(getApiError(error));
    } finally {
      setBusyId('');
    }
  }

  async function saveRole(userId) {
    setBusyId(userId);
    setNotice('');
    try {
      const { data } = await api.put(`/admin/users/${userId}/role`, { role: roleChanges[userId] });
      setUsers((current) => current.map((user) => user._id === userId ? data.user : user));
      setNotice('User role updated.');
    } catch (error) {
      setNotice(getApiError(error));
    } finally {
      setBusyId('');
    }

    async function deleteOpportunity(opportunityId) {
      setBusyId(opportunityId);
      setNotice('');
      try {
        await api.delete(`/admin/opportunities/${opportunityId}`);
        setVerified((current) => current.filter((item) => item._id !== opportunityId));
        setNotice('Opportunity deleted.');
        const { data } = await api.get('/admin/dashboard');
        setDashboard(data);
      } catch (error) {
        setNotice(getApiError(error));
      } finally {
        setBusyId('');
      }
    }
  }

  const categories = Object.entries(dashboard?.categories || {}).map(([category, total]) => ({ category, total }));
  const stats = [
    { label: 'Registered users', value: dashboard?.users?.total ?? '—', icon: UsersRound, note: `${dashboard?.users?.students ?? 0} students · ${dashboard?.users?.faculty ?? 0} faculty` },
    { label: 'Active listings', value: dashboard?.opportunities?.verified ?? '—', icon: BriefcaseBusiness, note: `${dashboard?.opportunities?.total ?? 0} total listings` },
    { label: 'Pending review', value: dashboard?.opportunities?.pending ?? '—', icon: ShieldCheck, note: 'awaiting moderation' },
    { label: 'Applications', value: dashboard?.applications?.total ?? '—', icon: ArrowUpRight, note: 'tracked by students' },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Workspace management</p><h1 className="mt-2 text-3xl font-extrabold">Admin dashboard</h1><p className="mt-2 text-sm text-slate-500">Moderate opportunities and manage your community.</p></div><Link to="/opportunities/new" className="btn-primary !py-2.5"><Plus size={17} /> Add opportunity</Link></div>
      {notice && <p role="status" className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{notice}</p>}
      {loading ? <LoadingSpinner label="Loading admin dashboard" /> : <>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({ label, value, icon: Icon, note }) => <div className="card p-5" key={label}><div className="flex items-center justify-between"><span className="text-sm text-slate-500">{label}</span><span className="grid h-10 w-10 place-items-center rounded-xl bg-mint-50 text-teal-800"><Icon size={19} /></span></div><p className="mt-3 text-2xl font-extrabold">{value}</p><p className="mt-1 text-xs text-slate-500">{note}</p></div>)}</div>
        <div className="mt-5 grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
          <section className="card p-5"><h2 className="text-lg font-bold">Verified listings by category</h2><p className="mt-1 text-xs text-slate-500">Live category totals</p><div className="mt-5 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={categories} margin={{ left: -20, right: 6 }}><CartesianGrid vertical={false} stroke="#edf1ed" /><XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#718179' }} interval={0} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#8b9b92' }} /><Tooltip /><Bar dataKey="total" fill="#176a5d" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div><div className="mt-4 border-t border-slate-100 pt-4"><p className="text-sm font-bold">Application statuses</p><div className="mt-2 flex flex-wrap gap-2">{Object.entries(dashboard?.applications?.byStatus || {}).map(([status, count]) => <span key={status} className="rounded-full bg-[#f5f7f3] px-3 py-1 text-xs text-slate-600">{status}: {count}</span>)}</div></div></section>
          <section className="card overflow-hidden"><div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="text-lg font-bold">Pending opportunities</h2><p className="mt-1 text-xs text-slate-500">Review before they become visible to students</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">{pending.length} pending</span></div>{pending.length ? <div className="divide-y divide-slate-100">{pending.map((item) => <div key={item._id} className="p-5"><div className="min-w-0"><p className="font-bold">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.organizer} · {item.category} · deadline {formatDate(item.registrationDeadline)}</p><p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.description}</p>{item.sourceAnnouncement && <details className="mt-3 text-xs text-slate-500"><summary className="cursor-pointer font-semibold">Review source announcement</summary><p className="mt-2 whitespace-pre-wrap">{item.sourceAnnouncement}</p></details>}</div><div className="mt-4 flex flex-wrap items-end gap-2"><label className="min-w-[220px] flex-1 text-xs font-semibold text-slate-500">Rejection reason<input className="field mt-1 !py-2 text-sm font-normal" value={rejectionReasons[item._id] || ''} onChange={(event) => setRejectionReasons((current) => ({ ...current, [item._id]: event.target.value }))} placeholder="Optional feedback" /></label><button className="btn-primary !bg-teal-800 !px-3 !py-2 text-xs" disabled={busyId === item._id} onClick={() => moderate(item._id, 'approve')}><Check size={15} /> Approve</button><button className="btn-secondary !px-3 !py-2 text-xs !text-rose-700" disabled={busyId === item._id} onClick={() => moderate(item._id, 'reject')}><X size={15} /> Reject</button></div></div>)}</div> : <p className="p-6 text-sm text-slate-500">There are no opportunities waiting for review.</p>}</section>
        </div>
        <section className="card mt-5 overflow-hidden"><div className="border-b border-slate-100 p-5"><h2 className="text-lg font-bold">Published opportunities</h2><p className="mt-1 text-xs text-slate-500">Remove listings that should no longer be available.</p></div>{verified.length ? <div className="divide-y divide-slate-100">{verified.map((item) => <div key={item._id} className="flex flex-wrap items-center gap-3 px-5 py-4"><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.organizer} · {item.category} · {formatDate(item.registrationDeadline)}</p></div><Link to={`/opportunities/${item._id}`} className="text-xs font-bold text-teal-800 hover:underline">View</Link><button className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline" disabled={busyId === item._id} onClick={() => deleteOpportunity(item._id)}><Trash2 size={14} /> Delete</button></div>)}</div> : <p className="p-6 text-sm text-slate-500">No verified opportunities are published.</p>}</section>
        <section className="card mt-5 overflow-hidden"><div className="border-b border-slate-100 p-5"><h2 className="text-lg font-bold">Manage user roles</h2><p className="mt-1 text-xs text-slate-500">Only administrators can change roles. Public registrations always create student accounts.</p></div>{users.length ? <div className="divide-y divide-slate-100">{users.map((user) => <div key={user._id} className="flex flex-wrap items-center gap-3 px-5 py-4"><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div><select className="field !w-36 !py-2 text-sm" value={roleChanges[user._id] || user.role} onChange={(event) => setRoleChanges((current) => ({ ...current, [user._id]: event.target.value }))}><option value="student">Student</option><option value="faculty">Faculty</option><option value="admin">Admin</option></select><button className="btn-secondary !px-3 !py-2 text-xs" disabled={busyId === user._id || roleChanges[user._id] === user.role} onClick={() => saveRole(user._id)}>Save role</button></div>)}</div> : <p className="p-6 text-sm text-slate-500">No users found.</p>}</section>
      </>}
    </div>
  );
}
