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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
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
    <div className="flex min-h-screen bg-[#180E18] text-[#F6F0E7]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#F6F0E7]/12 bg-[#211421] lg:flex">
        <div className="border-b border-[#F6F0E7]/12 px-6 py-5">
          <Link to="/admin" className="flex items-center gap-2.5 font-display text-base font-bold tracking-[0.16em]">
            <span className="h-2.5 w-2.5 bg-[#D6FF52]" />
            URBAN SPOON
          </Link>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#95879A]">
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
                      ? 'bg-[#D6FF52] text-[#211421]'
                      : 'text-[#B8A3C9] hover:bg-[#2A1A2B] hover:text-[#F6F0E7]'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#F6F0E7]/12 p-4 space-y-2">
          <Link
            to="/"
            className="flex items-center justify-between border border-[#F6F0E7]/15 px-3 py-2.5 text-xs text-[#F1EBDD] hover:border-[#D6FF52]"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 border border-[#F6F0E7]/15 px-3 py-2.5 text-xs text-[#FF9AA6] hover:border-[#FF7A8A]"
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
            className="flex w-68 flex-col bg-[#211421] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F6F0E7]/12 pb-4">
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
                        isActive ? 'bg-[#D6FF52] text-[#211421]' : 'text-[#B8A3C9]'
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
              className="mt-4 flex items-center gap-2 border border-[#FF7A8A]/40 px-4 py-2.5 text-xs text-[#FF9AA6]"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#F6F0E7]/12 bg-[#211421] px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="border border-[#F6F0E7]/20 p-2 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D6FF52]">
                {admin?.role || 'Manager'} Workspace
              </p>
              <p className="text-sm text-[#F1EBDD]">Signed in as {admin?.name}</p>
            </div>
          </div>

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() => setNotifOpen((p) => !p)}
              aria-label="Notification Center"
              className="relative flex h-10 w-10 items-center justify-center border border-[#F6F0E7]/20 hover:border-[#D6FF52]"
            >
              <Bell className="h-4 w-4" />
              {alerts.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center bg-[#D6FF52] px-1 text-[10px] font-bold text-[#211421]">
                  {alerts.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-40 w-80 border border-[#F6F0E7]/20 bg-[#211421] p-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#F6F0E7]/12 pb-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D6FF52]">
                    Pending Attention
                  </span>
                  <button type="button" onClick={() => setNotifOpen(false)}>
                    <X className="h-3.5 w-3.5 text-[#95879A]" />
                  </button>
                </div>
                {alerts.length === 0 ? (
                  <p className="py-4 text-xs text-[#95879A]">All inquiries are currently up to date.</p>
                ) : (
                  <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                    {alerts.map((a) => (
                      <Link
                        key={a._id}
                        to={`/admin/reservations?q=${encodeURIComponent(a.referenceId)}`}
                        onClick={() => setNotifOpen(false)}
                        className="block border border-[#F6F0E7]/10 bg-[#180E18] p-2.5 text-xs hover:border-[#D6FF52]"
                      >
                        <div className="flex justify-between font-semibold text-[#D6FF52]">
                          <span>{a.referenceId}</span>
                          <span>{a.status}</span>
                        </div>
                        <p className="mt-1 text-[#F1EBDD]">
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
