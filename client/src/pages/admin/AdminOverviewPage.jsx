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
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
            Live Floor Summary
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold uppercase">Dashboard Overview</h1>
        </div>
        <Link
          to="/admin/reservations"
          className="inline-flex items-center gap-2 bg-[#D6FF52] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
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
                ? 'border-[#D6FF52]/50 bg-[#2A1A2B]'
                : 'border-[#F6F0E7]/12 bg-[#211421]'
            }`}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#95879A]">
              {c.label}
            </p>
            <p className={`mt-2 font-display text-3xl font-bold ${c.accent ? 'text-[#D6FF52]' : 'text-[#F6F0E7]'}`}>
              {c.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts + Today Schedule */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Weekly Demand Chart */}
        <div className="border border-[#F6F0E7]/12 bg-[#211421] p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Weekly Demand Distribution</h2>
            <Link to="/admin/analytics" className="text-xs text-[#D6FF52] hover:underline">
              Full Analytics →
            </Link>
          </div>

          <div className="mt-6 flex h-44 items-end gap-3 border-b border-[#F6F0E7]/12 pb-3">
            {popularDays.map((d) => {
              const heightPct = Math.round((d.count / maxDayCount) * 100);
              return (
                <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#F1EBDD]">{d.count}</span>
                  <div className="flex h-28 w-full items-end bg-[#180E18]">
                    <div
                      className="w-full bg-[#D6FF52] transition-all duration-300"
                      style={{ height: `${Math.max(heightPct, d.count > 0 ? 10 : 2)}%` }}
                    />
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#95879A]">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex gap-6 text-xs text-[#B8A3C9]">
            <span>
              Confirmation Rate:{' '}
              <strong className="text-[#D6FF52]">{analytics?.summary?.confirmationRate ?? 0}%</strong>
            </span>
            <span>
              Cancellation Rate:{' '}
              <strong className="text-[#F6F0E7]">{analytics?.summary?.cancellationRate ?? 0}%</strong>
            </span>
          </div>
        </div>

        {/* Today's Dining Schedule */}
        <div className="border border-[#F6F0E7]/12 bg-[#211421] p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-semibold">Today's Service Sheet</h2>
          <div className="mt-4 space-y-2.5">
            {(data?.todayReservations || []).length === 0 ? (
              <p className="py-8 text-center text-xs text-[#95879A]">
                No active bookings scheduled for today.
              </p>
            ) : (
              data.todayReservations.map((r) => (
                <Link
                  key={r._id}
                  to={`/admin/reservations?q=${encodeURIComponent(r.referenceId)}`}
                  className="flex flex-wrap items-center justify-between gap-2 border border-[#F6F0E7]/10 bg-[#180E18] px-4 py-3 text-xs hover:border-[#D6FF52]"
                >
                  <div>
                    <span className="font-display text-sm font-bold text-[#D6FF52]">{r.preferredTime}</span>
                    <span className="ml-3 font-medium text-[#F6F0E7]">{r.customerName}</span>
                    <span className="ml-2 text-[#95879A]">({r.guestCount} guests)</span>
                  </div>
                  <StatusBadge status={r.status} />
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Inquiries Table */}
      <div className="border border-[#F6F0E7]/12 bg-[#211421] p-6">
        <h2 className="font-display text-lg font-semibold">Recent Table Inquiries</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#F6F0E7]/12 text-[10px] uppercase tracking-[0.18em] text-[#95879A]">
                <th className="py-3 pr-4">Reference</th>
                <th className="py-3 pr-4">Guest</th>
                <th className="py-3 pr-4">Date & Time</th>
                <th className="py-3 pr-4">Party</th>
                <th className="py-3 pr-4">Priority</th>
                <th className="py-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F0E7]/10">
              {(data?.recentInquiries || []).map((r) => (
                <tr key={r._id} className="hover:bg-[#2A1A2B]/40">
                  <td className="py-3.5 pr-4 font-display font-bold text-[#D6FF52]">
                    <Link to={`/admin/reservations?q=${encodeURIComponent(r.referenceId)}`}>
                      {r.referenceId}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4">{r.customerName}</td>
                  <td className="py-3.5 pr-4 text-[#B8A3C9]">
                    {r.reservationDate} · {r.preferredTime}
                  </td>
                  <td className="py-3.5 pr-4">{r.guestCount}</td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {(r.priorityTags || []).map((tag) => (
                        <span
                          key={tag}
                          className="border border-[#B8A3C9]/40 px-2 py-0.5 text-[10px] text-[#B8A3C9]"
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
