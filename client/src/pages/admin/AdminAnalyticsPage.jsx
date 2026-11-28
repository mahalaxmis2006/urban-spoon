import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { PanelSkeleton } from '../../components/EditorialSkeleton';

function HorizontalBars({ title, items, accentColor = '#211421' }) {
  const maxVal = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="us-card us-border border p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <div className="mt-5 space-y-3">
        {items.length === 0 ? (
          <p className="us-text-muted text-xs">No data recorded yet.</p>
        ) : (
          items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>{item.label}</span>
                <span className="us-accent-ink font-display font-semibold">{item.count}</span>
              </div>
              <div className="us-muted-box h-2.5 w-full">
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
        <p className="inline-block bg-[#211421] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
          Real Database Metrics
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase">Analytics</h1>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ['Total Inquiries', data.summary.totalInquiries],
          ['Confirmation Rate', `${data.summary.confirmationRate}%`],
          ['Cancellation Rate', `${data.summary.cancellationRate}%`],
          ['Avg Party Size', `${data.summary.avgPartySize} guests`],
        ].map(([label, val]) => (
          <div key={label} className="us-card us-border border p-5">
            <p className="us-text-muted text-[10px] uppercase tracking-[0.18em]">{label}</p>
            <p className="us-accent-ink mt-2 font-display text-3xl font-bold">{val}</p>
          </div>
        ))}
      </div>

      {/* Inquiry Trends */}
      <div className="us-card us-border border p-6">
        <h2 className="font-display text-lg font-semibold">Recent Inquiry Volume Trend</h2>
        <div className="us-border mt-6 flex h-44 items-end gap-2 border-b pb-3">
          {(data.inquiryTrends || []).map((t) => (
            <div key={t.date} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-[10px] font-semibold">{t.count}</span>
              <div className="us-muted-box flex h-28 w-full items-end">
                <div
                  className="w-full bg-[#B8A3C9]"
                  style={{ height: `${Math.max(12, Math.round((t.count / trendMax) * 100))}%` }}
                />
              </div>
              <span className="us-text-muted text-[9px]">{t.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Grids */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <HorizontalBars title="Most Popular Days" items={data.popularDays || []} accentColor="#211421" />
        <HorizontalBars title="Most Requested Times" items={data.popularTimes || []} accentColor="#B8A3C9" />
        <HorizontalBars title="Guest Count Distribution" items={data.guestCountDistribution || []} accentColor="#211421" />
        <HorizontalBars title="Occasions Breakdown" items={data.occasionBreakdown || []} accentColor="#65576B" />
      </div>

      {/* Menu Category Popularity */}
      <div className="us-card us-border border p-6">
        <h2 className="font-display text-lg font-semibold">Menu Categories Overview</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(data.popularMenuCategories || []).map((c) => (
            <div key={c.category} className="us-muted-box us-border border p-4">
              <p className="us-text-muted text-xs uppercase tracking-[0.16em]">{c.category}</p>
              <p className="mt-2 font-display text-2xl font-bold">{c.count} dishes</p>
              <p className="us-accent-ink mt-1 text-xs font-semibold">
                Avg popularity score: {c.avgPopularity}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
