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
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
          Guest Directory
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold uppercase">Customers</h1>
      </div>

      {loading ? (
        <PanelSkeleton rows={5} />
      ) : (
        <div className="overflow-x-auto border border-[#F6F0E7]/12 bg-[#211421]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#F6F0E7]/12 text-[10px] uppercase tracking-[0.18em] text-[#95879A]">
                <th className="px-4 py-3.5">Guest</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Inquiries</th>
                <th className="px-4 py-3.5">Confirmed</th>
                <th className="px-4 py-3.5">Last Date</th>
                <th className="px-4 py-3.5">Occasions & Dietary Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F0E7]/10">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#95879A]">
                    No guest records yet.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.email} className="hover:bg-[#2A1A2B]/40">
                    <td className="px-4 py-3.5 font-medium text-[#F6F0E7]">{c.customerName}</td>
                    <td className="px-4 py-3.5 text-[#B8A3C9]">
                      <p>{c.email}</p>
                      <p className="text-[11px] text-[#95879A]">{c.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 font-display text-sm font-semibold">{c.totalInquiries}</td>
                    <td className="px-4 py-3.5 font-display text-sm font-semibold text-[#D6FF52]">
                      {c.confirmedCount}
                    </td>
                    <td className="px-4 py-3.5">{c.lastDate}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {(c.occasions || []).map((o) => (
                          <span key={o} className="border border-[#F6F0E7]/15 px-2 py-0.5 text-[10px]">
                            {o}
                          </span>
                        ))}
                        {(c.dietaryNotes || []).map((d) => (
                          <span key={d} className="border border-[#D6FF52]/40 px-2 py-0.5 text-[10px] text-[#D6FF52]">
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
