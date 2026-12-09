import { Bookmark, Bell, CalendarDays, Compass, LayoutDashboard, Send, Sparkles, ShieldCheck, UserRound, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const icons = { LayoutDashboard, Compass, Send, Bookmark, CalendarDays, Bell, Sparkles };
const links = [
  { label: 'Overview', path: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Opportunities', path: '/opportunities', icon: 'Compass' },
  { label: 'Applications', path: '/applications', icon: 'Send' },
  { label: 'Bookmarks', path: '/bookmarks', icon: 'Bookmark' },
  { label: 'Calendar', path: '/calendar', icon: 'CalendarDays' },
  { label: 'Notifications', path: '/notifications', icon: 'Bell' },
  { label: 'For you', path: '/recommendations', icon: 'Sparkles' },
];

export default function Sidebar({ open = false, onClose }) {
  const { user } = useAuth();
  const isAdmin = String(user?.role || '').toLowerCase() === 'admin';
  const visibleLinks = links.filter(({ path }) => !['/bookmarks', '/recommendations'].includes(path) || user?.role === 'student');
  return (
    <>
      {open && <button className="fixed inset-0 z-40 bg-teal-950/30 lg:hidden" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`fixed bottom-0 left-0 top-[68px] z-50 flex w-[260px] flex-col border-r border-slate-100 bg-white px-4 py-6 transition-transform lg:sticky lg:top-[68px] lg:z-10 lg:h-[calc(100vh-68px)] lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-4 flex items-center justify-between px-3 lg:hidden"><span className="eyebrow">Menu</span><button onClick={onClose} className="p-2 text-slate-500" aria-label="Close menu"><X size={18} /></button></div>
        <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</p>
        <nav className="space-y-1">
          {visibleLinks.map(({ label, path, icon }) => {
            const Icon = icons[icon];
            return <NavLink key={path} to={path} onClick={onClose} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-mint-50 text-teal-900' : 'text-slate-500 hover:bg-[#f7f9f6] hover:text-teal-900'}`}><Icon size={18} strokeWidth={1.8} />{label}</NavLink>;
          })}
          {isAdmin && <NavLink to="/admin" onClick={onClose} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-mint-50 text-teal-900' : 'text-slate-500 hover:bg-[#f7f9f6]'}`}><ShieldCheck size={18} />Admin dashboard</NavLink>}
          <NavLink to="/profile" onClick={onClose} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-mint-50 text-teal-900' : 'text-slate-500 hover:bg-[#f7f9f6]'}`}><UserRound size={18} />My profile</NavLink>
        </nav>
        <div className="mt-auto rounded-2xl bg-teal-950 p-4 text-white">
          <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-mint-200"><Sparkles size={18} /></div>
          <p className="text-sm font-bold">Your next chapter</p>
          <p className="mt-1 text-xs leading-5 text-white/65">Small steps today can open big doors tomorrow.</p>
          <NavLink onClick={onClose} to="/recommendations" className="mt-3 inline-block text-xs font-bold text-mint-200 hover:underline">Explore your matches →</NavLink>
        </div>
      </aside>
    </>
  );
}
