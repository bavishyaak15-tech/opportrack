import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, CalendarDays, CircleCheck, Compass, Plus, Send, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import OpportunityCard from '../components/OpportunityCard';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import api, { getApiError } from '../services/api';
import { daysUntil, formatDate } from '../utils/formatDate';

function getActivity(applications) {
  const today = new Date();
  return Array.from({ length: 7 }, (_item, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = date.toDateString();
    return {
      day: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date),
      count: applications.filter((item) => new Date(item.createdAt || item.appliedAt).toDateString() === key).length,
    };
  });
}

export default function Dashboard() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const requests = [api.get('/opportunities'), api.get('/applications/my')];
    if (user?.role === 'student') requests.push(api.get('/bookmarks'));
    Promise.allSettled(requests).then((results) => {
      if (!active) return;
      const [opportunityResult, applicationResult, bookmarkResult] = results;
      if (opportunityResult.status === 'fulfilled') {
        const data = opportunityResult.value.data;
        setOpportunities(Array.isArray(data) ? data : data?.opportunities || []);
      }
      if (applicationResult.status === 'fulfilled') {
        const data = applicationResult.value.data;
        setApplications(Array.isArray(data) ? data : data?.applications || []);
      }
      if (bookmarkResult?.status === 'fulfilled') setBookmarks(bookmarkResult.value.data?.bookmarks || []);
      const failedResult = results.find((result) => result.status === 'rejected');
      if (failedResult) setNotice(getApiError(failedResult.reason));
      setLoading(false);
    });
    return () => { active = false; };
  }, [user?.role]);

  const upcoming = useMemo(() => opportunities
    .filter((item) => item.registrationDeadline && new Date(item.registrationDeadline) >= new Date())
    .sort((a, b) => new Date(a.registrationDeadline) - new Date(b.registrationDeadline))[0], [opportunities]);
  const activity = useMemo(() => getActivity(applications), [applications]);
  const remainingDays = upcoming ? daysUntil(upcoming.registrationDeadline) : null;
  const stats = [
    { label: 'Opportunities', value: opportunities.length, icon: Compass, note: 'verified listings' },
    { label: 'Applications', value: applications.length, icon: Send, note: 'in progress' },
    { label: 'Saved', value: bookmarks.length, icon: Bookmark, note: 'bookmarked listings' },
    { label: 'Next deadline', value: remainingDays === null ? '—' : `${remainingDays} day${remainingDays === 1 ? '' : 's'}`, icon: CalendarDays, note: upcoming?.title || 'No upcoming deadlines' },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Your workspace</p><h1 className="mt-2 text-3xl font-extrabold">Good to see you, {user?.name?.split(' ')[0] || 'there'}.</h1><p className="mt-2 text-sm text-slate-500">A few focused steps can take you somewhere new.</p></div><Link to="/opportunities" className="btn-primary !py-2.5"><Plus size={17} /> Find an opportunity</Link></div>
      {notice && <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">{notice}</p>}
      {loading ? <LoadingSpinner label="Loading your dashboard" /> : <>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({ label, value, icon: Icon, note }) => <div className="card p-5" key={label}><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{label}</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-mint-50 text-teal-800"><Icon size={18} /></span></div><p className="mt-4 text-2xl font-extrabold">{value}</p><p className="mt-1 truncate text-xs text-slate-400" title={note}>{note}</p></div>)}</div>
        <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
          <section className="card p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-lg font-bold">Your momentum</h2><p className="mt-1 text-xs text-slate-500">Applications created over the last seven days</p></div><span className="rounded-lg bg-mint-50 px-2.5 py-1.5 text-xs font-bold text-teal-800">THIS WEEK</span></div><div className="mt-4 h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={activity} margin={{ left: -20, right: 6, top: 8 }}><defs><linearGradient id="activityFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2b8a72" stopOpacity={0.24} /><stop offset="100%" stopColor="#2b8a72" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#edf1ed" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8b9b92' }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#8b9b92' }} /><Tooltip /><Area type="monotone" dataKey="count" name="Applications" stroke="#176a5d" strokeWidth={2.5} fill="url(#activityFill)" /></AreaChart></ResponsiveContainer></div></section>
          <section className="card p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-lg font-bold">Recent applications</h2><p className="mt-1 text-xs text-slate-500">Your latest updates</p></div><Link to="/applications" className="text-xs font-bold text-teal-800 hover:underline">View all</Link></div><div className="mt-4 space-y-4">{applications.slice(0, 3).map((app) => <div key={app._id || app.id} className="flex items-start gap-3 border-b border-slate-100 pb-4 last:border-0"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f5f7f3] text-teal-700"><CircleCheck size={17} /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{app.title || app.opportunity?.title || 'Application'}</p><p className="mt-1 text-xs text-slate-500">{app.company || app.opportunity?.organizer} · {formatDate(app.date || app.createdAt)}</p></div><span className="rounded-full bg-mint-50 px-2 py-1 text-[10px] font-bold text-teal-800">{app.status}</span></div>)}{applications.length === 0 && <p className="py-5 text-sm text-slate-500">Your application activity will appear here.</p>}</div></section>
        </div>
        <section className="mt-8"><div className="mb-4 flex items-end justify-between"><div><p className="eyebrow">Picked for you</p><h2 className="mt-1 text-xl font-extrabold">Opportunities to explore</h2></div>{user?.role === 'student' && <Link to="/recommendations" className="flex items-center gap-1 text-sm font-bold text-teal-800 hover:underline"><Sparkles size={16} /> More for you <ArrowRight size={15} /></Link>}</div>{opportunities.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{opportunities.slice(0, 3).map((item) => <OpportunityCard key={item._id || item.id} opportunity={item} />)}</div> : <p className="card p-6 text-sm text-slate-500">There are no verified opportunities to show yet.</p>}</section>
      </>}
    </div>
  );
}
