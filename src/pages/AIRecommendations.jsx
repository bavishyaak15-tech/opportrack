import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import OpportunityCard from '../components/OpportunityCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import api, { getApiError } from '../services/api';

export default function AIRecommendations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    api.get('/ai/recommendations').then(({ data }) => setItems(Array.isArray(data) ? data : data?.recommendations || []))
      .catch((error) => { setItems([]); setNotice(getApiError(error)); })
      .finally(() => setLoading(false));
  }, []);
  return <div className="mx-auto max-w-7xl"><div className="rounded-3xl bg-teal-950 px-6 py-8 text-white sm:px-9 sm:py-10"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-mint-200"><Sparkles size={21} /></span><span className="eyebrow !text-mint-200">A little inspiration</span></div><h1 className="mt-4 text-3xl font-extrabold text-white">Made for your next step.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">Explore opportunities selected to help you find a direction. The more you share about your interests, the better your matches can become.</p></div>
    {notice && <div role="status" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</div>}
    {loading ? <LoadingSpinner label="Finding your matches" /> : items.length ? <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map((item, index) => <OpportunityCard key={item._id || item.id || index} opportunity={item} />)}</div> : <div className="mt-6"><EmptyState title="Your recommendations are on their way" description="There aren’t any matches available yet. Check back after your interests are added to your profile." /></div>}
  </div>;
}
