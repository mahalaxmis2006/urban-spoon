import { useEffect, useState } from 'react';
import { Download, Save } from 'lucide-react';
import { adminApi, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PanelSkeleton } from '../../components/EditorialSkeleton';

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    maxSeatingCapacity: 68,
    maxGuestsPerSlot: 22,
    bookingCutoffHours: 2,
    slotsText: '17:30, 18:00, 18:30, 19:00, 19:30, 20:00, 20:30, 21:00, 21:30, 22:00',
    closedDatesText: '',
  });

  const [subscribers, setSubscribers] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [setRes, subRes, logRes] = await Promise.all([
          adminApi.settings(),
          adminApi.subscribers(),
          adminApi.logs(),
        ]);
        if (!active) return;
        const s = setRes.settings;
        setForm({
          maxSeatingCapacity: s.maxSeatingCapacity,
          maxGuestsPerSlot: s.maxGuestsPerSlot,
          bookingCutoffHours: s.bookingCutoffHours,
          slotsText: (s.availableTimeSlots || []).join(', '),
          closedDatesText: (s.closedDates || []).join(', '),
        });
        setSubscribers(subRes.subscribers || []);
        setLogs(logRes.logs || []);
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Failed to load settings.'), 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({
        maxSeatingCapacity: Number(form.maxSeatingCapacity),
        maxGuestsPerSlot: Number(form.maxGuestsPerSlot),
        bookingCutoffHours: Number(form.bookingCutoffHours),
        availableTimeSlots: form.slotsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        closedDates: form.closedDatesText
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean),
      });
      showToast('Capacity and service hours saved.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update settings.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportSubscribers = async () => {
    try {
      const blob = await adminApi.exportSubscribersCsv();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'urban-spoon-subscribers.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Subscribers CSV exported.', 'success');
    } catch {
      showToast('Export failed.', 'error');
    }
  };

  if (loading) return <PanelSkeleton rows={6} />;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
          Floor & Operations
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold uppercase">
          Capacity, Newsletter & Audit Log
        </h1>
      </div>

      {/* Capacity Settings */}
      <form
        onSubmit={handleSave}
        className="space-y-5 border border-[#F6F0E7]/12 bg-[#211421] p-6"
      >
        <h2 className="font-display text-xl font-semibold">Seating Capacity & Service Rules</h2>

        <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
          <div>
            <label className="block uppercase tracking-[0.16em] text-[#95879A]">
              Max Seating Capacity
            </label>
            <input
              type="number"
              min={10}
              max={500}
              value={form.maxSeatingCapacity}
              onChange={(e) => setForm((f) => ({ ...f, maxSeatingCapacity: e.target.value }))}
              className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.16em] text-[#95879A]">
              Max Guests Per Time Slot
            </label>
            <input
              type="number"
              min={2}
              max={200}
              value={form.maxGuestsPerSlot}
              onChange={(e) => setForm((f) => ({ ...f, maxGuestsPerSlot: e.target.value }))}
              className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.16em] text-[#95879A]">
              Booking Cutoff (Hours Before)
            </label>
            <input
              type="number"
              min={0}
              max={72}
              value={form.bookingCutoffHours}
              onChange={(e) => setForm((f) => ({ ...f, bookingCutoffHours: e.target.value }))}
              className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="block uppercase tracking-[0.16em] text-[#95879A]">
              Available Time Slots (comma-separated HH:mm)
            </label>
            <input
              type="text"
              value={form.slotsText}
              onChange={(e) => setForm((f) => ({ ...f, slotsText: e.target.value }))}
              className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block uppercase tracking-[0.16em] text-[#95879A]">
              Closed Dates / Holidays (comma-separated YYYY-MM-DD)
            </label>
            <input
              type="text"
              value={form.closedDatesText}
              onChange={(e) => setForm((f) => ({ ...f, closedDatesText: e.target.value }))}
              placeholder="2026-12-25, 2027-01-01"
              className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#D6FF52] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Operational Settings'}
        </button>
      </form>

      {/* Newsletter Subscribers */}
      <div className="border border-[#F6F0E7]/12 bg-[#211421] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold">
              Newsletter Subscribers ({subscribers.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={handleExportSubscribers}
            className="inline-flex items-center gap-2 border border-[#F6F0E7]/25 px-4 py-2 text-xs uppercase tracking-[0.14em] hover:border-[#D6FF52]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Subscribers CSV
          </button>
        </div>
        <div className="mt-4 max-h-56 overflow-y-auto divide-y divide-[#F6F0E7]/10 text-xs">
          {subscribers.map((sub) => (
            <div key={sub._id} className="flex justify-between py-2.5">
              <span>{sub.email}</span>
              <span className="text-[#95879A]">
                {sub.status} · {new Date(sub.subscribedAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Log */}
      <div className="border border-[#F6F0E7]/12 bg-[#211421] p-6">
        <h2 className="font-display text-xl font-semibold">Recent Activity Log</h2>
        <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto text-xs">
          {logs.map((log) => (
            <div key={log._id} className="flex flex-wrap justify-between gap-2 border-b border-[#F6F0E7]/10 pb-2.5">
              <div>
                <span className="font-semibold text-[#D6FF52]">{log.adminName}</span>
                <span className="mx-2 text-[#95879A]">·</span>
                <span className="text-[#F1EBDD]">{log.details}</span>
              </div>
              <span className="text-[#95879A]">{new Date(log.timestamp).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
