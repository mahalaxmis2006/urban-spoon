import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  UtensilsCrossed,
  Users,
  MessageSquareQuote,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { adminApi } from '../services/api';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/reservations', label: 'Reservations', icon: CalendarCheck },
  { to: '/admin/menu', label: 'Menu Management', icon: UtensilsCrossed },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const { surfaceMode, toggleSurfaceMode } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    let active = true;
    const loadAlerts = async () => {
      try {
        const res = await adminApi.overview();
        if (!active) return;
        const pending = (res.recentInquiries || []).filter((r) =>
          ['Pending Review', 'Modification Requested'].includes(r.status)
        );
        setAlerts(pending);
      } catch {
        // Ignore silent refresh error
      }
    };
    loadAlerts();
    const timer = setInterval(loadAlerts, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="us-surface flex min-h-screen transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside className="us-card us-border hidden w-64 shrink-0 flex-col border-r lg:flex">
        <div className="us-border border-b px-6 py-5">
          <Link to="/admin" className="flex items-center gap-2.5 font-display text-base font-bold tracking-[0.16em]">
            <span className="h-2.5 w-2.5 bg-[#D6FF52] ring-1 ring-[#211421]/30" />
            URBAN SPOON
          </Link>
          <p className="us-text-muted mt-1 text-[10px] uppercase tracking-[0.2em]">
            Host & Kitchen Console
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${
                    isActive
                      ? 'bg-[#D6FF52] text-[#211421] ring-1 ring-[#211421]/20'
                      : 'us-text-muted hover:bg-[#D6FF52]/20 hover:text-current'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="us-border space-y-2 border-t p-4">
          <Link
            to="/"
            className="us-border flex items-center justify-between border px-3 py-2.5 text-xs font-medium hover:border-[#211421]"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 border border-[#B4233B]/40 px-3 py-2.5 text-xs font-semibold text-[#B4233B] hover:border-[#B4233B]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="us-card flex w-72 flex-col p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="us-border flex items-center justify-between border-b pb-4">
              <span className="font-display text-sm font-bold tracking-[0.16em]">URBAN SPOON</span>
              <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] ${
                        isActive ? 'bg-[#D6FF52] text-[#211421]' : 'us-text-muted'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex items-center gap-2 border border-[#B4233B]/40 px-4 py-2.5 text-xs font-semibold text-[#B4233B]"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="us-card us-border flex items-center justify-between border-b px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="us-border border p-2 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="inline-block bg-[#211421] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6FF52]">
                {admin?.role || 'Manager'} Workspace
              </p>
              <p className="mt-1 text-sm font-medium">Signed in as {admin?.name}</p>
            </div>
          </div>

          <div className="relative flex items-center gap-2.5">
            {/* Admin Dark / Light Theme Controller */}
            <button
              type="button"
              onClick={toggleSurfaceMode}
              title={surfaceMode === 'porcelain' ? 'Switch Admin to Dark Mode' : 'Switch Admin to Light Mode'}
              aria-label="Toggle admin dark/light theme"
              className="us-border inline-flex h-10 items-center gap-2 border px-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:border-[#211421]"
            >
              {surfaceMode === 'porcelain' ? (
                <>
                  <Moon className="h-4 w-4" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4 text-[#D6FF52]" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((p) => !p)}
              aria-label="Notification Center"
              className="us-border relative flex h-10 w-10 items-center justify-center border hover:border-[#211421]"
            >
              <Bell className="h-4 w-4" />
              {alerts.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center bg-[#D6FF52] px-1 text-[10px] font-bold text-[#211421] ring-1 ring-[#211421]/30">
                  {alerts.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="us-card us-border absolute right-0 top-12 z-40 w-80 border p-4 shadow-2xl">
                <div className="us-border flex items-center justify-between border-b pb-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                    Pending Attention
                  </span>
                  <button type="button" onClick={() => setNotifOpen(false)}>
                    <X className="us-text-muted h-3.5 w-3.5" />
                  </button>
                </div>
                {alerts.length === 0 ? (
                  <p className="us-text-muted py-4 text-xs">All inquiries are currently up to date.</p>
                ) : (
                  <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                    {alerts.map((a) => (
                      <Link
                        key={a._id}
                        to={`/admin/reservations?q=${encodeURIComponent(a.referenceId)}`}
                        onClick={() => setNotifOpen(false)}
                        className="us-muted-box us-border block border p-2.5 text-xs hover:border-[#211421]"
                      >
                        <div className="flex justify-between font-semibold">
                          <span className="bg-[#211421] px-1.5 py-0.5 text-[#D6FF52]">{a.referenceId}</span>
                          <span>{a.status}</span>
                        </div>
                        <p className="mt-1.5">
                          {a.customerName} · {a.guestCount} guests · {a.reservationDate}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
