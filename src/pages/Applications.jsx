import { useEffect, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Save, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import api, { getApiError } from '../services/api';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate } from '../utils/formatDate';

const statusClass = {
  Interested: 'bg-blue-50 text-blue-700',
  Applied: 'bg-amber-50 text-amber-800',
  Participating: 'bg-mint-50 text-teal-800',
  Completed: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-rose-50 text-rose-700',
};

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.get('/applications/my')
      .then(({ data }) => {
        const items = data.applications || [];
        setApplications(items);
        setNotes(Object.fromEntries(items.map((item) => [item._id, item.notes || ''])));
      })
      .catch((error) => setNotice(getApiError(error)))
      .finally(() => setLoading(false));
  }, []);

  async function updateApplication(application, updates, successMessage) {
    const id = application._id || application.id;
    setBusyId(id);
    setNotice('');
    try {
      const { data } = await api.put(`/applications/${id}`, updates);
      setApplications((current) => current.map((item) => (item._id || item.id) === id ? data.application : item));
      setNotes((current) => ({ ...current, [id]: data.application.notes || '' }));
      setNotice(successMessage);
    } catch (error) {
      setNotice(getApiError(error));
    } finally {
      setBusyId('');
    }
  }

  async function remove(application) {
    const id = application._id || application.id;
    setBusyId(id);
    setNotice('');
    try {
      await api.delete(`/applications/${id}`);
      setApplications((current) => current.filter((item) => (item._id || item.id) !== id));
      setNotice('Application removed.');
    } catch (error) {
      setNotice(getApiError(error));
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <p className="eyebrow">Keep track of your progress</p>
      <h1 className="mt-2 text-3xl font-extrabold">My applications</h1>
      <p className="mt-2 text-sm text-slate-500">Update statuses and notes as your opportunities move forward.</p>
      {notice && <p role="status" className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{notice}</p>}
      {loading ? <LoadingSpinner label="Loading applications" /> : applications.length
        ? <div className="mt-6 space-y-4">{applications.map((application) => {
          const id = application._id || application.id;
          const opportunity = application.opportunity || {};
          const title = application.title || opportunity.title || 'Opportunity';
          const organizer = application.company || opportunity.organizer || opportunity.company || 'Organization';
          const status = application.status || 'Interested';
          return (
            <article key={id} className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mint-50 text-teal-800"><BriefcaseBusiness size={19} /></span>
                  <div className="min-w-0"><h2 className="truncate font-bold">{title}</h2><p className="mt-1 text-sm text-slate-500">{organizer}</p></div>
                </div>
                <span className="flex items-center gap-2 text-xs text-slate-500"><CalendarDays size={14} /> Added {formatDate(application.date || application.createdAt)}</span>
              </div>
              <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-[minmax(170px,.4fr)_1fr]">
                <label className="text-xs font-semibold text-slate-500">Application status
                  <select className={`field mt-2 !py-2.5 text-sm font-bold ${statusClass[status] || ''}`} value={status} disabled={busyId === id} onChange={(event) => updateApplication(application, { status: event.target.value }, 'Application status updated.')}>
                    {APPLICATION_STATUSES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-500">Personal notes
                  <span className="mt-2 flex gap-2"><input className="field !py-2.5 text-sm font-normal" maxLength={5000} value={notes[id] ?? ''} onChange={(event) => setNotes((current) => ({ ...current, [id]: event.target.value }))} placeholder="Add a reminder or next step…" /><button className="btn-secondary !px-3 !py-2.5" type="button" disabled={busyId === id} onClick={() => updateApplication(application, { notes: notes[id] || '' }, 'Notes saved.')} aria-label="Save notes"><Save size={16} /></button></span>
                </label>
              </div>
              <div className="mt-4 flex items-center justify-between">
                {application.opportunityId && <Link to={`/opportunities/${application.opportunityId}`} className="text-xs font-bold text-teal-800 hover:underline">View opportunity</Link>}
                <button className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline" disabled={busyId === id} onClick={() => remove(application)}><Trash2 size={14} /> Remove</button>
              </div>
            </article>
          );
        })}</div>
        : <div className="mt-6"><EmptyState title="Your next application starts here" description="When you apply to an opportunity, you can follow every update here." action={<Link to="/opportunities" className="btn-primary">Explore opportunities</Link>} /></div>}
    </div>
  );
}
