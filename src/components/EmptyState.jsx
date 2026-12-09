import { SearchX } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', description = 'When there is something to see, it will show up here.', action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-mint-50 text-teal-700"><SearchX size={25} /></span>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
