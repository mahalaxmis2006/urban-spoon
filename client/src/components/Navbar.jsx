import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, ArrowUpRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { label: 'Discover', path: '/#discover', sectionId: 'discover' },
  { label: 'Menu', path: '/menu' },
  { label: 'Our Story', path: '/about' },
  { label: 'Experiences', path: '/experiences' },
  { label: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { surfaceMode, toggleSurfaceMode } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (isHome) {
        const sections = ['discover', 'signature-dishes', 'our-story', 'experiences'];
        let found = '';
        for (const id of sections) {
          const el = document.getElementById(id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= 160 && rect.bottom >= 160) {
              found = id;
              break;
            }
          }
        }
        setActiveSection(found);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleNavClick = (item, e) => {
    if (item.sectionId) {
      e.preventDefault();
      setMobileOpen(false);
      if (pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(item.sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(item.sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const navShellClass =
    isHome && !scrolled && !mobileOpen
      ? 'bg-transparent border-transparent text-[#F6F0E7]'
      : surfaceMode === 'porcelain'
        ? 'bg-[#F1EBDD]/95 backdrop-blur-md border-b border-[#251727]/15 text-[#251727]'
        : 'bg-[#211421]/95 backdrop-blur-md border-b border-[#F6F0E7]/14 text-[#F6F0E7]';

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${navShellClass}`}>
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 md:px-10">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-3 font-display text-lg font-semibold tracking-[0.16em] uppercase"
        >
          <span className="inline-block h-2.5 w-2.5 bg-[#D6FF52] transition-transform duration-300 group-hover:rotate-45" />
          <span>URBAN SPOON</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = item.sectionId
              ? isHome && activeSection === item.sectionId
              : pathname === item.path;

            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={(e) => handleNavClick(item, e)}
                className="group relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors hover:text-[#D6FF52]"
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#D6FF52] transition-transform duration-300 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </Link>
            );
          })}
          <Link
            to="/track-reservation"
            className={`relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors hover:text-[#D6FF52] ${
              pathname === '/track-reservation' ? 'text-[#D6FF52]' : 'opacity-80'
            }`}
          >
            Track Inquiry
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSurfaceMode}
            title={surfaceMode === 'plum' ? 'Switch to Porcelain reading surface' : 'Switch to Midnight Plum surface'}
            aria-label="Toggle surface contrast mode"
            className="hidden h-9 w-9 items-center justify-center border border-current/20 transition-colors hover:border-[#D6FF52] hover:text-[#D6FF52] sm:inline-flex"
          >
            {surfaceMode === 'plum' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/reserve"
            className="hidden items-center gap-2 bg-[#D6FF52] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#211421] transition-transform duration-200 hover:-translate-y-0.5 sm:inline-flex"
          >
            Reserve
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-current/25 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Editorial Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#F6F0E7]/15 bg-[#211421] px-6 py-8 text-[#F6F0E7] lg:hidden">
          <div className="flex flex-col gap-5">
            {NAV_ITEMS.map((item, idx) => (
              <Link
                key={item.label}
                to={item.path}
                onClick={(e) => handleNavClick(item, e)}
                className="flex items-baseline justify-between border-b border-[#F6F0E7]/10 pb-3 font-display text-2xl font-medium tracking-tight"
              >
                <span>{item.label}</span>
                <span className="text-xs font-normal tracking-[0.2em] text-[#95879A]">
                  0{idx + 1}
                </span>
              </Link>
            ))}
            <Link
              to="/track-reservation"
              className="flex items-baseline justify-between border-b border-[#F6F0E7]/10 pb-3 font-display text-xl text-[#B8A3C9]"
            >
              <span>Track Inquiry</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/feedback"
              className="flex items-baseline justify-between border-b border-[#F6F0E7]/10 pb-3 font-display text-xl text-[#B8A3C9]"
            >
              <span>Guest Notes & Reviews</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <div className="mt-2 flex items-center justify-between gap-4">
              <Link
                to="/reserve"
                className="flex-1 bg-[#D6FF52] py-3.5 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#211421]"
              >
                Reserve Your Experience
              </Link>
              <button
                type="button"
                onClick={toggleSurfaceMode}
                aria-label="Toggle surface contrast"
                className="flex h-12 w-12 items-center justify-center border border-[#F6F0E7]/20 text-[#F6F0E7]"
              >
                {surfaceMode === 'plum' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
