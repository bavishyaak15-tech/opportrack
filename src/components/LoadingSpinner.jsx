export default function LoadingSpinner({ label = 'Loading', fullScreen = false }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-sm font-medium text-teal-800 ${fullScreen ? 'min-h-[55vh]' : 'py-12'}`} role="status" aria-live="polite">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-200 border-t-teal-800" />
      {label}…
    </div>
  );
}
