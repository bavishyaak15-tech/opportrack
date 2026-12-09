import { ArrowUpRight, Bookmark, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { daysUntil, formatDate } from '../utils/formatDate';

const typeStyles = {
  Hackathons: 'bg-violet-50 text-violet-700',
  Internships: 'bg-blue-50 text-blue-700',
  'Paper Presentations': 'bg-amber-50 text-amber-800',
  Workshops: 'bg-mint-50 text-teal-800',
  'Online Courses': 'bg-blue-50 text-blue-700',
  Webinars: 'bg-rose-50 text-rose-700',
  Competitions: 'bg-rose-50 text-rose-700',
  'Other Opportunities': 'bg-slate-100 text-slate-700',
};

export default function OpportunityCard({ opportunity, onBookmark, bookmarked = false }) {
  const id = opportunity._id || opportunity.id;
  const deadlineDays = daysUntil(opportunity.deadline);
  return (
    <article className="card group flex h-full flex-col p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${typeStyles[opportunity.category || opportunity.type] || 'bg-slate-100 text-slate-700'}`}>{opportunity.category || opportunity.type || 'Opportunity'}</span>
          <h3 className="mt-3 text-lg font-bold leading-snug">{opportunity.title}</h3>
          <p className="mt-1 text-sm font-medium text-slate-500">{opportunity.company || 'Opportunity provider'}</p>
        </div>
        {onBookmark && <button onClick={() => onBookmark(opportunity)} className={`rounded-xl p-2 transition ${bookmarked ? 'bg-mint-100 text-teal-800' : 'bg-slate-50 text-slate-400 hover:bg-mint-50 hover:text-teal-800'}`} aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark opportunity'}><Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} /></button>}
      </div>
      <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">{opportunity.description || 'Explore this opportunity and take the next step in your journey.'}</p>
      <div className="mt-4 flex flex-wrap gap-2">{(opportunity.tags || []).slice(0, 3).map((tag) => <span className="rounded-full bg-[#f4f6f2] px-2.5 py-1 text-xs text-slate-600" key={tag}>{tag}</span>)}</div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span className="flex items-center gap-1"><MapPin size={14} />{opportunity.location || 'Location flexible'}</span>
        <span>{deadlineDays !== null && deadlineDays >= 0 ? `${deadlineDays} days left` : formatDate(opportunity.deadline)}</span>
      </div>
      <Link to={`/opportunities/${id}`} state={{ opportunity }} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-teal-800 transition group-hover:gap-2">View opportunity <ArrowUpRight size={16} /></Link>
    </article>
  );
}
