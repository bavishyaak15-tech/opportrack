export function serializeOpportunity(opportunity) {
  const item = typeof opportunity?.toJSON === 'function' ? opportunity.toJSON() : opportunity;
  if (!item) return item;
  return {
    ...item,
    id: String(item._id),
    type: item.category,
    company: item.organizer,
    deadline: item.registrationDeadline,
    stipend: item.prizeOrStipend,
    tags: item.requiredSkills || [],
  };
}

export function serializeApplication(application) {
  const item = typeof application?.toJSON === 'function' ? application.toJSON() : application;
  if (!item) return item;
  const opportunity = item.opportunity && typeof item.opportunity === 'object'
    ? serializeOpportunity(item.opportunity)
    : item.opportunity;
  return {
    ...item,
    id: String(item._id),
    opportunity,
    title: opportunity?.title,
    company: opportunity?.organizer,
    date: item.appliedAt || item.createdAt,
    opportunityId: opportunity?._id || item.opportunity,
  };
}
