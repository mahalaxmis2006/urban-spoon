import { useEffect, useState } from 'react';
import { adminApi, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PanelSkeleton } from '../../components/EditorialSkeleton';

export default function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await adminApi.customers();
        if (active) setCustomers(res.customers || []);
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Could not load guest directory.'), 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [showToast]);

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-block bg-[#211421] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
          Guest Directory
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase">Customers</h1>
      </div>

      {loading ? (
        <PanelSkeleton rows={5} />
      ) : (
        <div className="us-card us-border overflow-x-auto border">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="us-border us-text-muted border-b text-[10px] uppercase tracking-[0.18em]">
                <th className="px-4 py-3.5">Guest</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Inquiries</th>
                <th className="px-4 py-3.5">Confirmed</th>
                <th className="px-4 py-3.5">Last Date</th>
                <th className="px-4 py-3.5">Occasions & Dietary Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="us-text-muted py-10 text-center">
                    No guest records yet.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.email} className="hover:bg-[#D6FF52]/10">
                    <td className="px-4 py-3.5 font-medium">{c.customerName}</td>
                    <td className="px-4 py-3.5">
                      <p>{c.email}</p>
                      <p className="us-text-muted text-[11px]">{c.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 font-display text-sm font-semibold">{c.totalInquiries}</td>
                    <td className="us-accent-ink px-4 py-3.5 font-display text-sm font-semibold">
                      {c.confirmedCount}
                    </td>
                    <td className="px-4 py-3.5">{c.lastDate}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {(c.occasions || []).map((o) => (
                          <span key={o} className="us-border border px-2 py-0.5 text-[10px]">
                            {o}
                          </span>
                        ))}
                        {(c.dietaryNotes || []).map((d) => (
                          <span key={d} className="bg-[#D6FF52] px-2 py-0.5 text-[10px] font-semibold text-[#211421]">
                            {d}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
