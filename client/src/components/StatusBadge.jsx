const STATUS_STYLES = {
  'Pending Review': {
    bg: 'bg-[#F1EBDD]/10 border-[#F1EBDD]/40 text-[#F1EBDD]',
    dot: 'bg-[#F1EBDD]',
  },
  Confirmed: {
    bg: 'bg-[#D6FF52]/15 border-[#D6FF52] text-[#D6FF52]',
    dot: 'bg-[#D6FF52]',
  },
  'Modification Requested': {
    bg: 'bg-[#B8A3C9]/15 border-[#B8A3C9] text-[#B8A3C9]',
    dot: 'bg-[#B8A3C9]',
  },
  Declined: {
    bg: 'bg-[#FF7A8A]/15 border-[#FF7A8A] text-[#FF9AA6]',
    dot: 'bg-[#FF7A8A]',
  },
  Cancelled: {
    bg: 'bg-[#95879A]/15 border-[#95879A]/50 text-[#95879A]',
    dot: 'bg-[#95879A]',
  },
  Completed: {
    bg: 'bg-[#F6F0E7]/10 border-[#F6F0E7]/60 text-[#F6F0E7]',
    dot: 'bg-[#F6F0E7]',
  },
};

export default function StatusBadge({ status, lightSurface = false }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES['Pending Review'];

  const lightOverride =
    lightSurface && status === 'Confirmed'
      ? 'bg-[#211421] border-[#211421] text-[#D6FF52]'
      : lightSurface && status === 'Pending Review'
        ? 'bg-[#251727]/10 border-[#251727]/35 text-[#251727]'
        : style.bg;

  return (
    <span
      className={`inline-flex items-center gap-2 border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${lightOverride}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
