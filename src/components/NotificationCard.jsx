import { Bell, CheckCircle2, Info } from 'lucide-react';
import { formatDate } from '../utils/formatDate';

export default function NotificationCard({ notification, onMarkRead }) {
  const Icon = notification.type === 'success' ? CheckCircle2 : notification.type === 'info' ? Info : Bell;
  return (
    <article className={`flex gap-4 rounded-2xl border p-5 transition ${notification.read ? 'border-slate-100 bg-white' : 'border-mint-200 bg-mint-50/60'}`}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-teal-700 shadow-sm"><Icon size={18} /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="font-bold">{notification.title || 'Opportunity update'}</h3>
          <span className="text-xs text-slate-400">{formatDate(notification.createdAt || notification.date)}</span>
        </div>
        <p className="mt-1 text-sm leading-6 text-slate-600">{notification.message || notification.body}</p>
        {!notification.read && <button onClick={() => onMarkRead?.(notification)} className="mt-3 text-xs font-bold text-teal-800 hover:underline">Mark as read</button>}
      </div>
    </article>
  );
}
