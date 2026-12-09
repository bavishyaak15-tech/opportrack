import Bookmark from '../models/Bookmark.js';
import Opportunity from '../models/Opportunity.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { serializeOpportunity } from '../utils/serializers.js';

export async function listBookmarks(req, res) {
  const bookmarks = await Bookmark.find({ student: req.user.id })
    .sort({ createdAt: -1 })
    .populate({ path: 'opportunity', match: { verificationStatus: 'verified' } });
  return apiResponse(res, 200, 'Bookmarks loaded.', {
    bookmarks: bookmarks.filter((bookmark) => bookmark.opportunity).map((bookmark) => ({
      ...bookmark.toJSON(),
      id: String(bookmark._id),
      opportunity: serializeOpportunity(bookmark.opportunity),
    })),
  });
}

export async function addBookmark(req, res) {
  const opportunity = await Opportunity.findOne({ _id: req.params.opportunityId, verificationStatus: 'verified' });
  if (!opportunity) throw new ApiError(404, 'Verified opportunity not found.');
  const bookmark = await Bookmark.findOneAndUpdate(
    { student: req.user.id, opportunity: opportunity.id },
    { $setOnInsert: { student: req.user.id, opportunity: opportunity.id } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  return apiResponse(res, 200, 'Opportunity saved.', { bookmark: bookmark.toJSON() });
}

export async function removeBookmark(req, res) {
  const result = await Bookmark.findOneAndDelete({ student: req.user.id, opportunity: req.params.opportunityId });
  if (!result) throw new ApiError(404, 'Bookmark not found.');
  return apiResponse(res, 200, 'Bookmark removed.');
}
