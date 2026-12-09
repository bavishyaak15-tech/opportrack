import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import OpportunityCard from '../components/OpportunityCard';
import SearchBar from '../components/SearchBar';
import FilterSection from '../components/FilterSection';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import api, { getApiError } from '../services/api';
import useAuth from '../hooks/useAuth';

export default function Opportunities() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('deadline');
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      api.get('/opportunities', {
        params: { search: search || undefined, category: category === 'All' ? undefined : category, status: status === 'All' ? undefined : status, sort },
        signal: controller.signal,
      }).then(({ data }) => {
        setItems(Array.isArray(data) ? data : data?.opportunities || []);
        setNotice('');
      }).catch((error) => {
        if (error.code !== 'ERR_CANCELED') {
          setItems([]);
          setNotice(getApiError(error));
        }
      }).finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, status, sort]);

  useEffect(() => {
    if (user?.role !== 'student') return;
    api.get('/bookmarks')
      .then(({ data }) => setSaved((data.bookmarks || []).map((bookmark) => bookmark.opportunity)))
      .catch((error) => setNotice((current) => current || `Could not load saved opportunities: ${getApiError(error)}`));
  }, [user?.role]);

  async function toggleBookmark(opportunity) {
    const id = opportunity._id || opportunity.id;
    const exists = saved.some((item) => (item._id || item.id) === id);
    try {
      if (exists) {
        await api.delete(`/bookmarks/${id}`);
        setSaved((current) => current.filter((item) => (item._id || item.id) !== id));
      } else {
        await api.post(`/bookmarks/${id}`);
        setSaved((current) => [...current, opportunity]);
      }
      setNotice('');
    } catch (error) {
      setNotice(getApiError(error));
    }
  }

  const filtered = items;
  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Discover what’s possible</p><h1 className="mt-2 text-3xl font-extrabold">Browse opportunities</h1><p className="mt-2 text-sm text-slate-500">Find internships, funding, events, and experiences for your next step.</p></div>
        {['faculty', 'admin'].includes(user?.role) && <Link to="/opportunities/new" className="btn-primary !py-2.5"><Plus size={17} /> Share opportunity</Link>}
      </div>
      <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_auto]">
        <SearchBar value={search} onChange={setSearch} />
        <FilterSection category={category} onCategoryChange={setCategory} status={status} onStatusChange={setStatus} sort={sort} onSortChange={setSort} />
      </div>
      {notice && <div role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</div>}
      <div className="mb-4 mt-6 text-sm text-slate-500">{loading ? 'Finding opportunities…' : <>{filtered.length} {filtered.length === 1 ? 'opportunity' : 'opportunities'} to explore</>}</div>
      {loading ? <LoadingSpinner /> : filtered.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{filtered.map((item) => <OpportunityCard key={item._id || item.id} opportunity={item} onBookmark={user?.role === 'student' ? toggleBookmark : undefined} bookmarked={saved.some((savedItem) => (savedItem._id || savedItem.id) === (item._id || item.id))} />)}</div> : <EmptyState title="No opportunities found" description="Try a different search or remove a filter to see more results." action={<button className="btn-secondary" onClick={() => { setSearch(''); setCategory('All'); setStatus('All'); }}>Clear filters</button>} />}
    </div>
  );
}
