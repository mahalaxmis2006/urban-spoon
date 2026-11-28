import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 460);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed bottom-6 left-6 z-40 flex h-11 w-11 items-center justify-center border border-[#F6F0E7]/25 bg-[#211421]/90 text-[#F6F0E7] backdrop-blur-sm transition-colors hover:border-[#D6FF52] hover:text-[#D6FF52]"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
