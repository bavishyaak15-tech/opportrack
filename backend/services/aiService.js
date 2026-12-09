import { GoogleGenAI } from '@google/genai';
import { OPPORTUNITY_CATEGORIES } from '../models/Opportunity.js';
import { ApiError } from '../utils/apiResponse.js';

let client;

const extractionPrompt = `Extract only facts explicitly stated in the announcement. Do not infer or invent missing dates, URLs, organizer names, eligibility, or other details. Return one JSON object with exactly these fields:
title (string or null), description (string or null), category (one exact value from this list or null: ${OPPORTUNITY_CATEGORIES.join('; ')}), organizer (string or null), registrationDeadline (ISO date YYYY-MM-DD or null), eventDate (ISO date YYYY-MM-DD or null), eligibility (string or null), requiredSkills (array of strings), teamSize (integer or null), prizeOrStipend (string or null), participationFee (string or null), location (string or null), registrationUrl (string or null), notes (array of strings).
If a value is uncertain or absent, use null (or [] for arrays) and explain uncertainty briefly in notes. Never make up a date from relative wording without an unambiguous reference date.`;

function getClient() {
  if (!process.env.GEMINI_API_KEY) throw new ApiError(503, 'Announcement extraction is unavailable until GEMINI_API_KEY is configured.');
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

function parseJson(text) {
  const cleaned = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { return JSON.parse(cleaned); }
  catch { throw new ApiError(502, 'The AI response was not valid JSON. Please retry or enter the details manually.'); }
}

function asDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : value;
}

function safeUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function extractAnnouncement(text) {
  if (typeof text !== 'string' || text.trim().length < 20) {
    throw new ApiError(400, 'Paste an announcement with at least 20 characters.');
  }
  if (text.length > 15000) throw new ApiError(413, 'Announcement text must be 15,000 characters or fewer.');

  const ai = getClient();
  let response;
  try {
    response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: `${extractionPrompt}\n\nAnnouncement:\n${text.trim()}`,
      config: { responseMimeType: 'application/json' },
    });
  } catch (error) {
    console.error('Gemini request failed:', error.message);
    throw new ApiError(502, 'The announcement could not be analyzed right now. Please try again later.');
  }

  const parsed = parseJson(response.text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ApiError(502, 'The AI response did not contain an opportunity object. Please retry or enter the details manually.');
  }
  const category = OPPORTUNITY_CATEGORIES.includes(parsed.category) ? parsed.category : null;
  const requiredSkills = Array.isArray(parsed.requiredSkills)
    ? parsed.requiredSkills.filter((skill) => typeof skill === 'string').map((skill) => skill.trim()).filter(Boolean).slice(0, 30)
    : [];
  const notes = Array.isArray(parsed.notes) ? parsed.notes.filter((note) => typeof note === 'string').slice(0, 20) : [];
  if (parsed.category && !category) notes.push('The category could not be matched to a supported category; select one manually.');
  if (parsed.registrationDeadline && !asDateOnly(parsed.registrationDeadline)) notes.push('The registration deadline was not an unambiguous date and has been omitted.');
  if (parsed.eventDate && !asDateOnly(parsed.eventDate)) notes.push('The event date was not an unambiguous date and has been omitted.');
  const registrationUrl = safeUrl(parsed.registrationUrl);
  if (parsed.registrationUrl && !registrationUrl) notes.push('The extracted registration URL was invalid and has been omitted.');

  return {
    title: typeof parsed.title === 'string' ? parsed.title.trim().slice(0, 180) : null,
    description: typeof parsed.description === 'string' ? parsed.description.trim().slice(0, 10000) : null,
    category,
    organizer: typeof parsed.organizer === 'string' ? parsed.organizer.trim().slice(0, 180) : null,
    registrationDeadline: asDateOnly(parsed.registrationDeadline),
    eventDate: asDateOnly(parsed.eventDate),
    eligibility: typeof parsed.eligibility === 'string' ? parsed.eligibility.trim().slice(0, 3000) : null,
    requiredSkills,
    teamSize: Number.isInteger(parsed.teamSize) && parsed.teamSize > 0 ? parsed.teamSize : null,
    prizeOrStipend: typeof parsed.prizeOrStipend === 'string' ? parsed.prizeOrStipend.trim().slice(0, 300) : null,
    participationFee: typeof parsed.participationFee === 'string' ? parsed.participationFee.trim().slice(0, 200) : null,
    location: typeof parsed.location === 'string' ? parsed.location.trim().slice(0, 200) : null,
    registrationUrl,
    notes,
  };
}
