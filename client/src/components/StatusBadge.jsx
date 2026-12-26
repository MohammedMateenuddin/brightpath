const STYLES = {
  // Demo statuses
  New: 'bg-amber-100 text-amber-800 border-amber-200',
  Scheduled: 'bg-sky-100 text-sky-800 border-sky-200',
  Done: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Enrolled: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  // Attendance statuses
  Present: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Absent: 'bg-red-100 text-red-800 border-red-200',
  Late: 'bg-amber-100 text-amber-800 border-amber-200',
  // Homework statuses
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Submitted: 'bg-sky-100 text-sky-800 border-sky-200',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Missed: 'bg-red-100 text-red-800 border-red-200',
};

export default function StatusBadge({ status }) {
  const tone = STYLES[status] || 'bg-stone-100 text-stone-700 border-stone-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${tone}`}
    >
      {status}
    </span>
  );
}
