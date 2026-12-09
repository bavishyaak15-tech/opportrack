import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, CalendarDays, CheckCircle2, ExternalLink, MapPin, Send } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import { formatDate } from '../utils/formatDate';
import api, { getApiError } from '../services/api';

export default function OpportunityDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageIsSuccess, setMessageIsSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    api.get(`/opportunities/${id}`, { signal: controller.signal }).then(({ data }) => setOpportunity(data.opportunity || data))
      .catch((error) => { if (error.code !== 'ERR_CANCELED') setMessage(getApiError(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);
  async function apply() {
    setBusy(true); setMessage(''); setMessageIsSuccess(false);
    try { await api.post('/applications', { opportunityId: id, status: 'Applied' }); setMessage('Your application has been submitted.'); setMessageIsSuccess(true); }
    catch (error) { setMessage(getApiError(error)); }
    finally { setBusy(false); }
  }
  async function markInterested() {
    setBusy(true); setMessage(''); setMessageIsSuccess(false);
    try { await api.post('/applications', { opportunityId: id, status: 'Interested' }); setMessage('Opportunity added to your application tracker as interested.'); setMessageIsSuccess(true); }
    catch (error) { setMessage(getApiError(error)); }
    finally { setBusy(false); }
  }
  async function bookmark() {
    setBusy(true); setMessage(''); setMessageIsSuccess(false);
    try { await api.post(`/bookmarks/${id}`); setMessage('Opportunity saved to your bookmarks.'); setMessageIsSuccess(true); }
    catch (error) { setMessage(getApiError(error)); }
    finally { setBusy(false); }
  }
  if (loading) return <LoadingSpinner label="Loading opportunity" />;
  if (!opportunity) return <div className="mx-auto max-w-3xl"><Link to="/opportunities" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-teal-800"><ArrowLeft size={16} /> All opportunities</Link><div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">{message || 'This opportunity could not be found.'}</div></div>;
  return (
    <div className="mx-auto max-w-4xl"><Link to="/opportunities" className="inline-flex items-center gap-2 text-sm font-bold text-teal-800 hover:underline"><ArrowLeft size={16} /> Back to opportunities</Link>
      <article className="card mt-5 overflow-hidden"><div className="bg-teal-950 px-6 py-9 text-white sm:px-10"><span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-mint-100">{opportunity.type || 'Opportunity'}</span><h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">{opportunity.title}</h1><p className="mt-2 text-white/70">{opportunity.company || 'Opportunity provider'}</p></div>
        <div className="grid gap-8 p-6 sm:grid-cols-[1fr_260px] sm:p-10"><div><h2 className="text-xl font-bold">About this opportunity</h2><p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">{opportunity.description || 'More details will be shared by the opportunity provider.'}</p>{opportunity.requirements && <><h2 className="mt-8 text-lg font-bold">What you’ll need</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{opportunity.requirements}</p></>}<div className="mt-6 flex flex-wrap gap-2">{(opportunity.tags || []).map((tag) => <span key={tag} className="rounded-full bg-mint-50 px-3 py-1.5 text-xs font-semibold text-teal-800">{tag}</span>)}</div></div>
          <aside className="h-fit rounded-2xl bg-[#f7faf6] p-5"><div className="space-y-4 text-sm"><div className="flex items-start gap-3"><MapPin size={17} className="mt-0.5 text-teal-700" /><div><p className="font-semibold">Location</p><p className="mt-1 text-slate-500">{opportunity.location || 'Flexible'}</p></div></div><div className="flex items-start gap-3"><CalendarDays size={17} className="mt-0.5 text-teal-700" /><div><p className="font-semibold">Deadline</p><p className="mt-1 text-slate-500">{formatDate(opportunity.registrationDeadline || opportunity.deadline)}</p></div></div><div className="flex items-start gap-3"><CheckCircle2 size={17} className="mt-0.5 text-teal-700" /><div><p className="font-semibold">Prize or stipend</p><p className="mt-1 text-slate-500">{opportunity.prizeOrStipend || opportunity.stipend || 'Not specified'}</p></div></div><div><p className="font-semibold">Participation fee</p><p className="mt-1 text-slate-500">{opportunity.participationFee || 'Not specified'}</p></div></div>{opportunity.registrationUrl && <a className="btn-secondary mt-5 w-full" href={opportunity.registrationUrl} target="_blank" rel="noreferrer">Open registration page <ExternalLink size={15} /></a>}{user?.role === 'student' && <><button onClick={markInterested} disabled={busy} className="btn-secondary mt-3 w-full">Mark as interested</button><button onClick={apply} disabled={busy} className="btn-primary mt-2.5 w-full"><Send size={16} /> {busy ? 'Please wait…' : 'Mark as applied'}</button><button onClick={bookmark} disabled={busy} className="btn-secondary mt-2.5 w-full"><Bookmark size={16} /> Save for later</button></>}</aside>
        </div>
      </article>
      {message && <p role={messageIsSuccess ? 'status' : 'alert'} className={`mt-4 rounded-xl px-4 py-3 text-sm ${messageIsSuccess ? 'border border-mint-200 bg-mint-50 text-teal-900' : 'border border-rose-200 bg-rose-50 text-rose-800'}`}>{message}</p>}
    </div>
  );
}
