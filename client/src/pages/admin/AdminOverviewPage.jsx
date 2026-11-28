import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { adminApi } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { PanelSkeleton } from '../../components/EditorialSkeleton';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [ov, an] = await Promise.all([adminApi.overview(), adminApi.analytics()]);
        if (!active) return;
        setData(ov);
        setAnalytics(an);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PanelSkeleton rows={6} />;

  const stats = data?.stats || {};
  const statCards = [
    { label: 'Total Inquiries', value: stats.totalInquiries ?? 0, accent: false },
    { label: 'Pending Review', value: stats.pendingInquiries ?? 0, accent: true },
    { label: 'Confirmed', value: stats.confirmedInquiries ?? 0, accent: false },
    { label: 'Mod Requests', value: stats.modificationRequestedInquiries ?? 0, accent: false },
    { label: 'Cancelled', value: stats.cancelledInquiries ?? 0, accent: false },
    { label: "Today's Tables", value: stats.todayCount ?? 0, accent: true },
    { label: 'Upcoming Active', value: stats.upcomingCount ?? 0, accent: false },
  ];

  const popularDays = analytics?.popularDays || [];
  const maxDayCount = Math.max(1, ...popularDays.map((d) => d.count));

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-block bg-[#211421] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
            Live Floor Summary
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase">Dashboard Overview</h1>
        </div>
        <Link
          to="/admin/reservations"
          className="inline-flex items-center gap-2 bg-[#D6FF52] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421] ring-1 ring-[#211421]/20"
        >
          Manage All Reservations
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Real Database Stat Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {statCards.map((c) => (
          <div
            key={c.label}
            className={`border p-4 ${
              c.accent
                ? 'border-[#211421]/30 bg-[#D6FF52]/30 text-[#211421]'
                : 'us-card us-border'
            }`}
          >
            <p className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${c.accent ? 'text-[#211421]/75' : 'us-text-muted'}`}>
              {c.label}
            </p>
            <p className="mt-2 font-display text-3xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Charts + Today Schedule */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Weekly Demand Chart */}
        <div className="us-card us-border border p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Weekly Demand Distribution</h2>
            <Link to="/admin/analytics" className="us-accent-ink text-xs font-semibold hover:underline">
              Full Analytics →
            </Link>
          </div>

          <div className="us-border mt-6 flex h-44 items-end gap-3 border-b pb-3">
            {popularDays.map((d) => {
              const heightPct = Math.round((d.count / maxDayCount) * 100);
              return (
                <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-semibold">{d.count}</span>
                  <div className="us-muted-box flex h-28 w-full items-end">
                    <div
                      className="w-full bg-[#211421] transition-all duration-300"
                      style={{ height: `${Math.max(heightPct, d.count > 0 ? 10 : 2)}%` }}
                    />
                  </div>
                  <span className="us-text-muted text-[10px] uppercase tracking-[0.14em]">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="us-text-muted mt-4 flex gap-6 text-xs">
            <span>
              Confirmation Rate:{' '}
              <strong className="us-accent-ink">{analytics?.summary?.confirmationRate ?? 0}%</strong>
            </span>
            <span>
              Cancellation Rate:{' '}
              <strong>{analytics?.summary?.cancellationRate ?? 0}%</strong>
            </span>
          </div>
        </div>

        {/* Today's Dining Schedule */}
        <div className="us-card us-border border p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-semibold">Today's Service Sheet</h2>
          <div className="mt-4 space-y-2.5">
            {(data?.todayReservations || []).length === 0 ? (
              <p className="us-text-muted py-8 text-center text-xs">
                No active bookings scheduled for today.
              </p>
            ) : (
              data.todayReservations.map((r) => (
                <Link
                  key={r._id}
                  to={`/admin/reservations?q=${encodeURIComponent(r.referenceId)}`}
                  className="us-muted-box us-border flex flex-wrap items-center justify-between gap-2 border px-4 py-3 text-xs hover:border-[#211421]"
                >
                  <div>
                    <span className="bg-[#211421] px-2 py-0.5 font-display text-xs font-bold text-[#D6FF52]">
                      {r.preferredTime}
                    </span>
                    <span className="ml-3 font-medium">{r.customerName}</span>
                    <span className="us-text-muted ml-2">({r.guestCount} guests)</span>
                  </div>
                  <StatusBadge status={r.status} />
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Inquiries Table */}
      <div className="us-card us-border border p-6">
        <h2 className="font-display text-lg font-semibold">Recent Table Inquiries</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="us-border us-text-muted border-b text-[10px] uppercase tracking-[0.18em]">
                <th className="py-3 pr-4">Reference</th>
                <th className="py-3 pr-4">Guest</th>
                <th className="py-3 pr-4">Date & Time</th>
                <th className="py-3 pr-4">Party</th>
                <th className="py-3 pr-4">Priority</th>
                <th className="py-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {(data?.recentInquiries || []).map((r) => (
                <tr key={r._id} className="hover:bg-[#D6FF52]/10">
                  <td className="py-3.5 pr-4 font-display font-bold">
                    <Link
                      to={`/admin/reservations?q=${encodeURIComponent(r.referenceId)}`}
                      className="bg-[#211421] px-2 py-0.5 text-[#D6FF52]"
                    >
                      {r.referenceId}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4 font-medium">{r.customerName}</td>
                  <td className="us-text-muted py-3.5 pr-4">
                    {r.reservationDate} · {r.preferredTime}
                  </td>
                  <td className="py-3.5 pr-4">{r.guestCount}</td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {(r.priorityTags || []).map((tag) => (
                        <span
                          key={tag}
                          className="us-border border px-2 py-0.5 text-[10px]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
