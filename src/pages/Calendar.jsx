import { useEffect, useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { CalendarDays } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api, { getApiError } from '../services/api';

export default function CalendarPage() {
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    Promise.allSettled([api.get('/opportunities'), api.get('/applications/my')]).then(([opportunitiesResult, applicationsResult]) => {
      if (opportunitiesResult.status === 'fulfilled') {
        const data = opportunitiesResult.value.data;
        const list = Array.isArray(data) ? data : data?.opportunities;
        if (list) setOpportunities(list);
      }
      if (applicationsResult.status === 'fulfilled') {
        const data = applicationsResult.value.data;
        const list = Array.isArray(data) ? data : data?.applications;
        if (list) setApplications(list);
      }
      if (opportunitiesResult.status === 'rejected' || applicationsResult.status === 'rejected') {
        const error = opportunitiesResult.status === 'rejected' ? opportunitiesResult.reason : applicationsResult.reason;
        setNotice(getApiError(error));
      }
    });
  }, []);
  const events = useMemo(() => [
    ...opportunities.filter((item) => item.deadline).map((item) => ({ id: item._id || item.id, title: `${item.title} deadline`, date: item.deadline, backgroundColor: '#176a5d', borderColor: '#176a5d', extendedProps: { opportunityId: item._id || item.id } })),
    ...applications.filter((item) => item.date || item.createdAt).map((item, index) => ({ id: `application-${item._id || item.id || index}`, title: `Applied: ${item.title || item.opportunity?.title || 'Opportunity'}`, date: item.date || item.createdAt, backgroundColor: '#c88732', borderColor: '#c88732' })),
  ], [opportunities, applications]);
  return <div className="mx-auto max-w-7xl"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-mint-50 text-teal-800"><CalendarDays size={21} /></span><div><p className="eyebrow">Dates that matter</p><h1 className="mt-1 text-3xl font-extrabold">Your calendar</h1></div></div><p className="mt-3 text-sm text-slate-500">Application deadlines and activity, all in one view.</p>
    {notice && <p role="status" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</p>}
    <div className="card mt-6 p-3 sm:p-6"><FullCalendar plugins={[dayGridPlugin, interactionPlugin]} initialView="dayGridMonth" headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,dayGridWeek' }} events={events} height="auto" dayMaxEvents eventClick={(info) => { if (info.event.extendedProps.opportunityId) navigate(`/opportunities/${info.event.extendedProps.opportunityId}`); }} /></div>
    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-teal-700" /> Opportunity deadlines</span><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-amber-600" /> Application activity</span></div>
  </div>;
}
