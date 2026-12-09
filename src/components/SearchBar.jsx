import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search opportunities…' }) {
  return (
    <label className="relative block w-full">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
      <input className="field !pl-11 !pr-10" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label="Search" />
      {value && <button className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-teal-900" onClick={() => onChange('')} aria-label="Clear search"><X size={16} /></button>}
    </label>
  );
}
