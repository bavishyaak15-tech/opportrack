import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white px-5 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
        <Link to="/" className="flex items-center gap-2 font-bold text-teal-900"><Compass size={18} /> OpporTrack</Link>
        <p>Find your next step. Make it count.</p>
        <span>© {new Date().getFullYear()} OpporTrack</span>
      </div>
    </footer>
  );
}
