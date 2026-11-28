import { useEffect, useState } from 'react';

export default function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovered, setHovered] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target?.closest?.('a, button, [data-cursor="active"]');
      setHovered(Boolean(target));
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] hidden lg:block transition-transform duration-150 ease-out"
      style={{
        transform: `translate3d(${pos.x - (hovered ? 18 : 7)}px, ${pos.y - (hovered ? 18 : 7)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full border transition-all duration-200 ${
          hovered
            ? 'h-9 w-9 border-[#D6FF52] bg-[#D6FF52]/10'
            : 'h-3.5 w-3.5 border-[#D6FF52]/70 bg-[#D6FF52]/70'
        }`}
      />
    </div>
  );
}
