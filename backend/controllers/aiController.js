import Opportunity from '../models/Opportunity.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { serializeOpportunity } from '../utils/serializers.js';
import { extractAnnouncement } from '../services/aiService.js';

export async function extractOpportunityAnnouncement(req, res) {
  const extracted = await extractAnnouncement(req.body.text);
  return apiResponse(res, 200, 'Announcement analyzed. Review every field before submitting.', { opportunity: extracted });
}

function words(value) {
  return new Set(String(value || '').toLowerCase().split(/[^a-z0-9+#.]+/).filter((word) => word.length > 1));
}

function academicYearScore(year, eligibility = '') {
  if (!year) return 0;
  const text = eligibility.toLowerCase();
  const range = text.match(/\byears?\s*(\d{1,2})\s*(?:to|-|through)\s*(\d{1,2})\b/);
  if (range) return year >= Number(range[1]) && year <= Number(range[2]) ? 3 : -1;

  const yearNumbers = new Set([...text.matchAll(/\b(?:year|years|year of study)\s*(\d{1,2})\b/g)].map((match) => Number(match[1])));
  const ordinals = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, '1st': 1, '2nd': 2, '3rd': 3, '4th': 4, '5th': 5 };
  for (const [word, value] of Object.entries(ordinals)) {
    if (new RegExp(`\\b${word}\\s+year\\b`).test(text)) yearNumbers.add(value);
  }
  if (yearNumbers.size === 0) return 0;
  return yearNumbers.has(year) ? 3 : -1;
}

export async function getRecommendations(req, res) {
  const opportunities = await Opportunity.find({
    verificationStatus: 'verified',
    registrationDeadline: { $gte: new Date() },
  }).sort({ registrationDeadline: 1 }).limit(200);
  const profileTerms = words([
    ...req.user.skills,
    ...req.user.interests,
    req.user.major,
  ].join(' '));
  const interestText = String(req.user.interests.join(' ')).toLowerCase();
  const ranked = opportunities.map((opportunity) => {
    const categoryMatch = Boolean(interestText) && interestText.includes(opportunity.category.toLowerCase());
    const matchingSkills = opportunity.requiredSkills.filter((skill) => profileTerms.has(skill.toLowerCase()));
    const yearScore = academicYearScore(req.user.academicYear, opportunity.eligibility);
    const score = matchingSkills.length * 3 + (categoryMatch ? 2 : 0) + yearScore;
    const reason = matchingSkills.length
      ? `Matches your skills: ${matchingSkills.join(', ')}`
      : categoryMatch ? `Matches your interest in ${opportunity.category.toLowerCase()}`
        : yearScore > 0 ? `Matches the eligibility for your academic year (${req.user.academicYear})`
        : 'A verified opportunity you may want to explore';
    return { ...serializeOpportunity(opportunity), score, recommendationReason: reason };
  }).sort((a, b) => b.score - a.score || new Date(a.registrationDeadline) - new Date(b.registrationDeadline));
  return apiResponse(res, 200, 'Recommendations loaded.', { recommendations: ranked.slice(0, 30) });
}
