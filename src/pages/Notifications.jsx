import { useEffect, useState } from 'react';
import { CheckCheck } from 'lucide-react';
import NotificationCard from '../components/NotificationCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import api, { getApiError } from '../services/api';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.get('/notifications')
      .then(({ data }) => setItems(data.notifications || []))
      .catch((error) => setNotice(getApiError(error)))
      .finally(() => setLoading(false));
  }, []);

  async function markRead(item) {
    const id = item._id || item.id;
    try {
      await api.put(`/notifications/${id}/read`);
      setItems((current) => current.map((notification) => (notification._id || notification.id) === id ? { ...notification, read: true } : notification));
      setNotice('');
    } catch (error) {
      setNotice(getApiError(error));
    }
  }

  async function markAllRead() {
    const unreadItems = items.filter((item) => !item.read);
    setSaving(true);
    const results = await Promise.allSettled(unreadItems.map((item) => api.put(`/notifications/${item._id || item.id}/read`)));
    const readIds = new Set(unreadItems.filter((_item, index) => results[index].status === 'fulfilled').map((item) => item._id || item.id));
    setItems((current) => current.map((item) => readIds.has(item._id || item.id) ? { ...item, read: true } : item));
    const failed = results.find((result) => result.status === 'rejected');
    setNotice(failed ? getApiError(failed.reason) : '');
    setSaving(false);
  }

  const unread = items.filter((item) => !item.read).length;
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Stay in the loop</p><h1 className="mt-2 text-3xl font-extrabold">Notifications</h1><p className="mt-2 text-sm text-slate-500">{unread ? `${unread} unread update${unread > 1 ? 's' : ''}` : 'You’re all caught up.'}</p></div>
        {unread > 0 && <button className="btn-secondary !py-2.5" disabled={saving} onClick={markAllRead}><CheckCheck size={16} />{saving ? 'Saving…' : 'Mark all read'}</button>}
      </div>
      {notice && <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</p>}
      {loading ? <LoadingSpinner label="Loading notifications" /> : items.length
        ? <div className="mt-6 space-y-3">{items.map((item) => <NotificationCard key={item._id || item.id} notification={item} onMarkRead={markRead} />)}</div>
        : <div className="mt-6"><EmptyState title="All quiet for now" description="Updates about your opportunities and applications will show up here." /></div>}
    </div>
  );
}
