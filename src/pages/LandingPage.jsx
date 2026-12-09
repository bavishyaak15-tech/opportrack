import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, CalendarDays, Compass, GraduationCap, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import OpportunityCard from '../components/OpportunityCard';
import api, { getApiError } from '../services/api';
import { formatDate } from '../utils/formatDate';
import useAuth from '../hooks/useAuth';

const benefits = [
  { icon: Compass, title: 'Find your direction', text: 'One place to discover opportunities that match what matters to you.' },
  { icon: CalendarDays, title: 'Stay one step ahead', text: 'Keep deadlines, applications, and important dates in view.' },
  { icon: Sparkles, title: 'Make it personal', text: 'Get a thoughtful starting point based on your interests and goals.' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/opportunities', { params: { limit: 3, sort: 'newest' } })
      .then(({ data }) => setOpportunities(data.opportunities || []))
      .catch((error) => setNotice(getApiError(error)))
      .finally(() => setLoading(false));
  }, []);

  const firstOpportunity = opportunities[0];
  const week = useMemo(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    monday.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_item, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      const hasDeadline = opportunities.some((item) => {
        if (!item.registrationDeadline) return false;
        const deadline = new Date(item.registrationDeadline);
        return deadline.getFullYear() === date.getFullYear() && deadline.getMonth() === date.getMonth() && deadline.getDate() === date.getDate();
      });
      return {
        label: new Intl.DateTimeFormat(undefined, { weekday: 'narrow' }).format(date),
        day: date.getDate(),
        today: date.toDateString() === today.toDateString(),
        hasDeadline,
      };
    });
  }, [opportunities]);

  return (
    <div className="page-shell">
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-[#fbfaf6] px-5 pb-20 pt-16 sm:pb-28 sm:pt-24">
          <div className="soft-grid absolute -right-10 top-4 h-72 w-72 rounded-full opacity-50 sm:right-10 sm:h-[440px] sm:w-[440px]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-mint-200 bg-white px-3 py-1.5 text-xs font-bold text-teal-800"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Your campus-to-career companion</span>
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl">Make room for <span className="text-teal-700">what’s next.</span></h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">Internships, scholarships, events, and possibilities — all in one calm, clear place to find your next step.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-primary">Start exploring <ArrowRight size={17} /></Link>
                <Link to="/opportunities" className="btn-secondary">Browse opportunities</Link>
              </div>
              <div className="mt-9 flex items-center gap-3 text-sm text-slate-500"><span className="grid h-9 w-9 place-items-center rounded-full bg-mint-100 text-teal-800"><Compass size={17} /></span><span><strong className="text-teal-900">One organized place</strong> to keep moving forward</span></div>
            </div>
            <div className="relative mx-auto w-full max-w-[530px]">
              <div className="absolute -left-7 top-16 h-28 w-28 rounded-full bg-mint-100 blur-2xl" />
              <div className="relative rounded-[30px] border border-white bg-white p-4 shadow-[0_30px_90px_rgba(11,61,59,.14)] sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><p className="text-xs font-semibold text-slate-400">YOUR OPPORTUNITY BOARD</p><p className="mt-1 font-bold">A little momentum, every day</p></div><div className="grid h-10 w-10 place-items-center rounded-xl bg-mint-50 text-teal-800"><BriefcaseBusiness size={19} /></div></div>
                <div className="mt-4 rounded-2xl bg-[#f7faf6] p-4">
                  <div className="flex items-center justify-between"><span className="text-sm font-bold">Your week at a glance</span><span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-teal-700">THIS WEEK</span></div>
                  <div className="mt-4 grid grid-cols-7 gap-1 text-center">{week.map((day, index) => <div key={`${day.label}-${index}`}><p className="mb-2 text-[10px] text-slate-400">{day.label}</p><span className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-semibold ${day.today ? 'bg-teal-900 text-white' : 'text-slate-600'}`}>{day.day}</span>{day.hasDeadline && <span className="mx-auto mt-1 block h-1 w-1 rounded-full bg-emerald-500" />}</div>)}</div>
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-100 p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff5e8] text-amber-700"><GraduationCap size={21} /></div><div className="min-w-0 flex-1"><p className="text-xs text-slate-400">Verified opportunity</p><p className="truncate text-sm font-bold">{firstOpportunity?.title || (loading ? 'Finding opportunities…' : 'Explore what’s available')}</p><p className="mt-1 truncate text-xs text-slate-500">{firstOpportunity ? `Deadline ${formatDate(firstOpportunity.registrationDeadline)}` : 'New listings are added regularly'}</p></div><BadgeCheck className="shrink-0 text-emerald-600" size={18} /></div>
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-teal-950 p-4 text-white"><div><p className="text-xs text-white/60">YOUR NEXT STEP</p><p className="mt-1 text-sm font-semibold">Your opportunities, organized.</p></div><ArrowUpRight size={20} className="text-mint-200" /></div>
              </div>
            </div>
          </div>
        </section>
        <section className="px-5 py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">{benefits.map(({ icon: Icon, title, text }) => <article className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm" key={title}><span className="grid h-11 w-11 place-items-center rounded-xl bg-mint-50 text-teal-800"><Icon size={20} /></span><h2 className="mt-5 text-lg font-bold">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></article>)}</div>
        </section>
        <section className="bg-white px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Good things are out there</p><h2 className="mt-2 text-3xl font-extrabold">Start with a possibility.</h2></div><Link to="/opportunities" className="inline-flex items-center gap-2 text-sm font-bold text-teal-800 hover:underline">See all opportunities <ArrowRight size={16} /></Link></div>
            {notice && <p role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</p>}
            {loading ? <p className="text-sm text-slate-500">Loading verified opportunities…</p> : opportunities.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{opportunities.map((opportunity) => <OpportunityCard key={opportunity._id} opportunity={opportunity} />)}</div> : !notice && <p className="rounded-2xl border border-slate-100 bg-[#f7faf6] p-6 text-sm text-slate-500">No verified opportunities have been published yet.</p>}
          </div>
        </section>
        <section className="px-5 py-16"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[28px] bg-teal-950 px-7 py-10 text-white sm:flex-row sm:items-center sm:px-12 sm:py-14"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-mint-200">Your future isn’t one-size-fits-all</p><h2 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight text-white">Find the opportunity that feels like yours.</h2></div><Link to="/register" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-teal-950 transition hover:bg-mint-100">Create your free account <ArrowRight size={17} /></Link></div></section>
      </main>
      <Footer />
    </div>
  );
}
