import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import OpportunityCard from '../components/OpportunityCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import api, { getApiError } from '../services/api';

export default function Bookmarks() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.get('/bookmarks')
      .then(({ data }) => setItems((data.bookmarks || []).map((bookmark) => bookmark.opportunity)))
      .catch((error) => setNotice(getApiError(error)))
      .finally(() => setLoading(false));
  }, []);

  async function remove(item) {
    const id = item._id || item.id;
    try {
      await api.delete(`/bookmarks/${id}`);
      setItems((current) => current.filter((saved) => (saved._id || saved.id) !== id));
      setNotice('');
    } catch (error) {
      setNotice(getApiError(error));
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <p className="eyebrow">Keep the good ones close</p>
      <h1 className="mt-2 text-3xl font-extrabold">Your bookmarks</h1>
      <p className="mt-2 text-sm text-slate-500">The opportunities you want to come back to.</p>
      {notice && <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</p>}
      {loading ? <LoadingSpinner label="Loading bookmarks" /> : items.length
        ? <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map((item) => <OpportunityCard key={item._id || item.id} opportunity={item} bookmarked onBookmark={remove} />)}</div>
        : <div className="mt-6"><EmptyState title="Save a possibility for later" description="Bookmark an opportunity and it will be waiting here when you’re ready." action={<Link to="/opportunities" className="btn-primary"><Bookmark size={16} /> Explore opportunities</Link>} /></div>}
    </div>
  );
}
