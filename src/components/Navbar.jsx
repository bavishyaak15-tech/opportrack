import { Bell, LogOut, Menu, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import brandMark from '../assets/brand-mark.svg';

export default function Navbar({ onMenuClick }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/'); };
  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7">
        <div className="flex items-center gap-3">
          {isAuthenticated && <button className="rounded-xl p-2 text-teal-900 hover:bg-mint-50 lg:hidden" onClick={onMenuClick} aria-label="Open menu"><Menu size={21} /></button>}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2 font-extrabold tracking-tight text-teal-950"><img className="h-9 w-9 rounded-xl" src={brandMark} alt="" /><span className="text-lg">oppor<span className="text-teal-700">track</span></span></Link>
        </div>
        {isAuthenticated ? (
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/notifications" className="relative rounded-xl p-2.5 text-slate-500 hover:bg-mint-50 hover:text-teal-900" aria-label="Notifications"><Bell size={19} /></Link>
            <Link to="/profile" className="flex items-center gap-2 rounded-full bg-[#f5f7f3] py-1.5 pl-1.5 pr-3 hover:bg-mint-50"><span className="grid h-8 w-8 place-items-center rounded-full bg-mint-200 text-sm font-bold text-teal-900">{(user?.name || user?.email || 'U')[0].toUpperCase()}</span><span className="hidden max-w-28 truncate text-sm font-semibold sm:block">{user?.name || 'My profile'}</span><UserRound className="hidden text-slate-400 sm:block" size={15} /></Link>
            <button onClick={signOut} title="Sign out" className="rounded-xl p-2.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"><LogOut size={18} /></button>
          </div>
        ) : <div className="flex items-center gap-2"><Link to="/login" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-teal-900 hover:bg-mint-50">Log in</Link><Link to="/register" className="btn-primary !px-4 !py-2.5 text-sm">Get started</Link></div>}
      </div>
    </header>
  );
}
