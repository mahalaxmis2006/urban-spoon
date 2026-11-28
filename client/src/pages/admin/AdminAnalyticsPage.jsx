import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { PanelSkeleton } from '../../components/EditorialSkeleton';

function HorizontalBars({ title, items, accentColor = '#D6FF52' }) {
  const maxVal = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="border border-[#F6F0E7]/12 bg-[#211421] p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <div className="mt-5 space-y-3">
        {items.length === 0 ? (
          <p className="text-xs text-[#95879A]">No data recorded yet.</p>
        ) : (
          items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[#F1EBDD]">{item.label}</span>
                <span className="font-display font-semibold text-[#D6FF52]">{item.count}</span>
              </div>
              <div className="h-2.5 w-full bg-[#180E18]">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${Math.round((item.count / maxVal) * 100)}%`,
                    backgroundColor: accentColor,
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await adminApi.analytics();
        if (active) setData(res);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !data) return <PanelSkeleton rows={6} />;

  const trendMax = Math.max(1, ...(data.inquiryTrends || []).map((t) => t.count));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
          Real Database Metrics
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold uppercase">Analytics</h1>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ['Total Inquiries', data.summary.totalInquiries],
          ['Confirmation Rate', `${data.summary.confirmationRate}%`],
          ['Cancellation Rate', `${data.summary.cancellationRate}%`],
          ['Avg Party Size', `${data.summary.avgPartySize} guests`],
        ].map(([label, val]) => (
          <div key={label} className="border border-[#F6F0E7]/12 bg-[#211421] p-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">{label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#D6FF52]">{val}</p>
          </div>
        ))}
      </div>

      {/* Inquiry Trends */}
      <div className="border border-[#F6F0E7]/12 bg-[#211421] p-6">
        <h2 className="font-display text-lg font-semibold">Recent Inquiry Volume Trend</h2>
        <div className="mt-6 flex h-44 items-end gap-2 border-b border-[#F6F0E7]/12 pb-3">
          {(data.inquiryTrends || []).map((t) => (
            <div key={t.date} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-[10px] text-[#F1EBDD]">{t.count}</span>
              <div className="flex h-28 w-full items-end bg-[#180E18]">
                <div
                  className="w-full bg-[#B8A3C9]"
                  style={{ height: `${Math.max(12, Math.round((t.count / trendMax) * 100))}%` }}
                />
              </div>
              <span className="text-[9px] text-[#95879A]">{t.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Grids */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <HorizontalBars title="Most Popular Days" items={data.popularDays || []} />
        <HorizontalBars title="Most Requested Times" items={data.popularTimes || []} accentColor="#B8A3C9" />
        <HorizontalBars title="Guest Count Distribution" items={data.guestCountDistribution || []} />
        <HorizontalBars title="Occasions Breakdown" items={data.occasionBreakdown || []} accentColor="#F1EBDD" />
      </div>

      {/* Menu Category Popularity */}
      <div className="border border-[#F6F0E7]/12 bg-[#211421] p-6">
        <h2 className="font-display text-lg font-semibold">Menu Categories Overview</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(data.popularMenuCategories || []).map((c) => (
            <div key={c.category} className="border border-[#F6F0E7]/12 bg-[#180E18] p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-[#95879A]">{c.category}</p>
              <p className="mt-2 font-display text-2xl font-bold text-[#F6F0E7]">{c.count} dishes</p>
              <p className="mt-1 text-xs text-[#D6FF52]">Avg popularity score: {c.avgPopularity}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
