import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, ArrowUpRight, ShieldCheck } from 'lucide-react';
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
        ? 'bg-[#FAF6ED]/95 backdrop-blur-md border-b border-[#251727]/15 text-[#251727] shadow-sm'
        : 'bg-[#211421]/95 backdrop-blur-md border-b border-[#F6F0E7]/14 text-[#F6F0E7]';

  const onDarkHero = isHome && !scrolled && !mobileOpen;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${navShellClass}`}>
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-3.5 md:px-10">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-3 font-display text-lg font-semibold tracking-[0.16em] uppercase"
        >
          <span className="inline-block h-2.5 w-2.5 bg-[#D6FF52] ring-1 ring-[#211421]/30 transition-transform duration-300 group-hover:rotate-45" />
          <span>URBAN SPOON</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = item.sectionId
              ? isHome && activeSection === item.sectionId
              : pathname === item.path;

            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={(e) => handleNavClick(item, e)}
                className="group relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors hover:opacity-80"
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] transition-transform duration-300 origin-left ${
                    onDarkHero || surfaceMode === 'plum' ? 'bg-[#D6FF52]' : 'bg-[#211421]'
                  } ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                />
              </Link>
            );
          })}
          <Link
            to="/track-reservation"
            className={`relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors hover:opacity-80 ${
              pathname === '/track-reservation' ? 'font-bold underline underline-offset-4' : 'opacity-80'
            }`}
          >
            Track Inquiry
          </Link>
        </nav>

        {/* Right Actions: Theme, Reserve, Admin */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleSurfaceMode}
            title={surfaceMode === 'porcelain' ? 'Switch to Midnight Plum dark mode' : 'Switch to Warm Porcelain light mode'}
            aria-label="Toggle light/dark theme"
            className="hidden h-9 w-9 items-center justify-center border border-current/25 transition-colors hover:border-[#D6FF52] sm:inline-flex"
          >
            {surfaceMode === 'porcelain' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <Link
            to="/reserve"
            className="hidden items-center gap-2 bg-[#D6FF52] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421] shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:inline-flex"
          >
            Reserve
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <Link
            to="/admin/login"
            className={`hidden items-center gap-1.5 border px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-colors sm:inline-flex ${
              onDarkHero || surfaceMode === 'plum'
                ? 'border-[#F6F0E7]/30 text-[#F6F0E7] hover:border-[#D6FF52] hover:text-[#D6FF52]'
                : 'border-[#251727]/30 bg-[#211421] text-[#F6F0E7] hover:bg-[#251727]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#D6FF52]" />
            Admin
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
        <div
          className={`border-t px-6 py-8 lg:hidden ${
            surfaceMode === 'porcelain'
              ? 'border-[#251727]/15 bg-[#FAF6ED] text-[#251727]'
              : 'border-[#F6F0E7]/15 bg-[#211421] text-[#F6F0E7]'
          }`}
        >
          <div className="flex flex-col gap-5">
            {NAV_ITEMS.map((item, idx) => (
              <Link
                key={item.label}
                to={item.path}
                onClick={(e) => handleNavClick(item, e)}
                className="flex items-baseline justify-between border-b border-current/12 pb-3 font-display text-2xl font-medium tracking-tight"
              >
                <span>{item.label}</span>
                <span className="text-xs font-normal tracking-[0.2em] opacity-60">
                  0{idx + 1}
                </span>
              </Link>
            ))}
            <Link
              to="/track-reservation"
              className="flex items-baseline justify-between border-b border-current/12 pb-3 font-display text-xl"
            >
              <span>Track Inquiry</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/feedback"
              className="flex items-baseline justify-between border-b border-current/12 pb-3 font-display text-xl"
            >
              <span>Guest Notes & Reviews</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                to="/reserve"
                className="bg-[#D6FF52] py-3.5 text-center text-xs font-bold uppercase tracking-[0.18em] text-[#211421]"
              >
                Reserve Table
              </Link>
              <Link
                to="/admin/login"
                className="flex items-center justify-center gap-2 bg-[#211421] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F6F0E7]"
              >
                <ShieldCheck className="h-4 w-4 text-[#D6FF52]" />
                Admin Panel
              </Link>
            </div>
            <button
              type="button"
              onClick={toggleSurfaceMode}
              className="flex items-center justify-center gap-2 border border-current/20 py-3 text-xs uppercase tracking-[0.16em]"
            >
              {surfaceMode === 'porcelain' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              {surfaceMode === 'porcelain' ? 'Switch to Midnight Plum' : 'Switch to Light Porcelain'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
