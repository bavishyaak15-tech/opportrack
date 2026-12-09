import { SlidersHorizontal } from 'lucide-react';
import { OPPORTUNITY_CATEGORIES } from '../utils/constants';

export default function FilterSection({ category, onCategoryChange, status, onStatusChange, sort, onSortChange }) {
  return (
    <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <span className="flex items-center gap-2 text-sm font-semibold text-teal-900"><SlidersHorizontal size={16} /> Filters</span>
      <select className="field !w-full !py-2.5 sm:!w-52" value={category} onChange={(event) => onCategoryChange(event.target.value)} aria-label="Filter by opportunity category">
        <option value="All">All categories</option>
        {OPPORTUNITY_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
      </select>
      <select className="field !w-full !py-2.5 sm:!w-44" value={status} onChange={(event) => onStatusChange(event.target.value)} aria-label="Filter by deadline">
        <option value="All">All deadlines</option>
        <option value="upcoming">Upcoming</option>
        <option value="expired">Expired</option>
      </select>
      <select className="field !w-full !py-2.5 sm:!w-48 sm:ml-auto" value={sort} onChange={(event) => onSortChange(event.target.value)} aria-label="Sort opportunities">
        <option value="deadline">Closing soon</option>
        <option value="title">Title A–Z</option>
      </select>
    </div>
  );
}
