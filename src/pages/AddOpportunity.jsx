import { useState } from 'react';
import { ArrowLeft, Sparkles, Send } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { OPPORTUNITY_CATEGORIES } from '../utils/constants';
import api, { getApiError } from '../services/api';

const emptyForm = {
  title: '',
  description: '',
  category: 'Internships',
  organizer: '',
  registrationDeadline: '',
  eventDate: '',
  eligibility: '',
  requiredSkills: '',
  teamSize: '',
  prizeOrStipend: '',
  participationFee: '',
  location: '',
  registrationUrl: '',
  sourceAnnouncement: '',
};

export default function AddOpportunity() {
  const [form, setForm] = useState(emptyForm);
  const [announcement, setAnnouncement] = useState('');
  const [extractionNotes, setExtractionNotes] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const navigate = useNavigate();

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function extractDetails() {
    setError('');
    setExtractionNotes([]);
    setExtracting(true);
    try {
      const { data } = await api.post('/ai/extract-announcement', { text: announcement });
      const opportunity = data.opportunity;
      setForm((current) => ({
        ...current,
        title: opportunity.title || current.title,
        description: opportunity.description || current.description,
        category: opportunity.category || current.category,
        organizer: opportunity.organizer || current.organizer,
        registrationDeadline: opportunity.registrationDeadline || current.registrationDeadline,
        eventDate: opportunity.eventDate || current.eventDate,
        eligibility: opportunity.eligibility || current.eligibility,
        requiredSkills: opportunity.requiredSkills?.join(', ') || current.requiredSkills,
        teamSize: opportunity.teamSize ? String(opportunity.teamSize) : current.teamSize,
        prizeOrStipend: opportunity.prizeOrStipend || current.prizeOrStipend,
        participationFee: opportunity.participationFee || current.participationFee,
        location: opportunity.location || current.location,
        registrationUrl: opportunity.registrationUrl || current.registrationUrl,
        sourceAnnouncement: announcement,
      }));
      setExtractionNotes(opportunity.notes || []);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setExtracting(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        requiredSkills: form.requiredSkills.split(',').map((skill) => skill.trim()).filter(Boolean),
        teamSize: form.teamSize ? Number(form.teamSize) : null,
        eventDate: form.eventDate || null,
      };
      await api.post('/opportunities', payload);
      setSuccess('Opportunity submitted for review. It will appear to students after approval.');
      setForm(emptyForm);
      setAnnouncement('');
      window.setTimeout(() => navigate('/opportunities'), 1200);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/opportunities" className="inline-flex items-center gap-2 text-sm font-bold text-teal-800"><ArrowLeft size={16} /> Back to opportunities</Link>
      <p className="eyebrow mt-6">Share something good</p>
      <h1 className="mt-2 text-3xl font-extrabold">Add an opportunity</h1>
      <p className="mt-2 text-sm text-slate-500">Submit a listing for administrator review before it is published.</p>

      <section className="card mt-6 p-5 sm:p-8">
        <div className="flex items-center gap-2"><Sparkles size={18} className="text-teal-700" /><h2 className="font-bold">Extract from an announcement</h2></div>
        <p className="mt-1 text-sm leading-6 text-slate-500">Paste the original message to prefill the form. Review every field; AI results are never published automatically.</p>
        <textarea className="field mt-4 min-h-28 resize-y" value={announcement} onChange={(event) => setAnnouncement(event.target.value)} maxLength={15000} placeholder="Paste an announcement here…" />
        <button type="button" className="btn-secondary mt-3" disabled={extracting || announcement.trim().length < 20} onClick={extractDetails}><Sparkles size={16} />{extracting ? 'Analyzing…' : 'Extract details'}</button>
        {extractionNotes.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-amber-800">{extractionNotes.map((note, index) => <li key={`${note}-${index}`}>{note}</li>)}</ul>}
      </section>

      <form className="card mt-5 space-y-5 p-5 sm:p-8" onSubmit={submit}>
        {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
        {success && <div role="status" className="rounded-xl border border-mint-200 bg-mint-50 p-3 text-sm text-teal-900">{success}</div>}
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold">Opportunity title<input className="field mt-2" name="title" required maxLength={180} value={form.title} onChange={updateField} placeholder="e.g. Summer research internship" /></label>
          <label className="text-sm font-semibold">Organizer<input className="field mt-2" name="organizer" required maxLength={180} value={form.organizer} onChange={updateField} placeholder="Organization name" /></label>
          <label className="text-sm font-semibold">Category<select className="field mt-2" name="category" value={form.category} onChange={updateField}>{OPPORTUNITY_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="text-sm font-semibold">Location<input className="field mt-2" name="location" maxLength={200} value={form.location} onChange={updateField} placeholder="Remote, city, or hybrid" /></label>
          <label className="text-sm font-semibold">Registration deadline<input className="field mt-2" name="registrationDeadline" type="date" required value={form.registrationDeadline} onChange={updateField} /></label>
          <label className="text-sm font-semibold">Event date<input className="field mt-2" name="eventDate" type="date" value={form.eventDate} onChange={updateField} /></label>
          <label className="text-sm font-semibold">Prize or stipend<input className="field mt-2" name="prizeOrStipend" maxLength={300} value={form.prizeOrStipend} onChange={updateField} placeholder="Optional" /></label>
          <label className="text-sm font-semibold">Participation fee<input className="field mt-2" name="participationFee" maxLength={200} value={form.participationFee} onChange={updateField} placeholder="Optional" /></label>
          <label className="text-sm font-semibold">Team size<input className="field mt-2" name="teamSize" type="number" min="1" max="1000" value={form.teamSize} onChange={updateField} placeholder="Optional" /></label>
          <label className="text-sm font-semibold">Registration URL<input className="field mt-2" name="registrationUrl" type="url" maxLength={2048} value={form.registrationUrl} onChange={updateField} placeholder="https://…" /></label>
        </div>
        <label className="block text-sm font-semibold">Description<textarea className="field mt-2 min-h-32 resize-y" name="description" required minLength={10} maxLength={10000} value={form.description} onChange={updateField} placeholder="Share what students should know…" /></label>
        <label className="block text-sm font-semibold">Eligibility<textarea className="field mt-2 min-h-20 resize-y" name="eligibility" maxLength={3000} value={form.eligibility} onChange={updateField} placeholder="Who can apply?" /></label>
        <label className="block text-sm font-semibold">Required skills <span className="font-normal text-slate-400">(comma separated)</span><input className="field mt-2" name="requiredSkills" value={form.requiredSkills} onChange={updateField} placeholder="Design, teamwork, Python" /></label>
        <label className="block text-sm font-semibold">Source announcement<textarea className="field mt-2 min-h-20 resize-y" name="sourceAnnouncement" maxLength={10000} value={form.sourceAnnouncement} onChange={updateField} placeholder="Optional source text or citation" /></label>
        <button className="btn-primary" disabled={loading}><Send size={16} />{loading ? 'Submitting…' : 'Submit for review'}</button>
      </form>
    </div>
  );
}
