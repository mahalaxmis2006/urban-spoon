import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Download,
  Calendar as CalendarIcon,
  List,
  AlertTriangle,
  X,
  Check,
  Trash2,
} from 'lucide-react';
import { adminApi, getApiErrorMessage } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { PanelSkeleton } from '../../components/EditorialSkeleton';

const STATUSES = [
  'All',
  'Pending Review',
  'Confirmed',
  'Modification Requested',
  'Declined',
  'Cancelled',
  'Completed',
];

export default function AdminReservationsPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'calendar'
  const [calendarScope, setCalendarScope] = useState('weekly'); // 'daily' | 'weekly' | 'monthly'
  const [calendarAnchor, setCalendarAnchor] = useState(() => new Date().toISOString().slice(0, 10));
  const [calendarItems, setCalendarItems] = useState([]);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [minGuests, setMinGuests] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [selectedId, setSelectedId] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Action form state inside drawer
  const [nextStatus, setNextStatus] = useState('Confirmed');
  const [adminMessage, setAdminMessage] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [altDatesText, setAltDatesText] = useState('');
  const [altTimesText, setAltTimesText] = useState('');
  const [savingAction, setSavingAction] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.reservations({
        q,
        status: statusFilter,
        date: dateFilter,
        minGuests: minGuests || undefined,
        sort,
        page,
        limit: 10,
      });
      setRows(res.reservations || []);
      setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch reservations.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, dateFilter, minGuests, sort, page, showToast]);

  const calendarRange = useMemo(() => {
    const base = new Date(`${calendarAnchor}T12:00:00Z`);
    if (calendarScope === 'daily') {
      return { start: calendarAnchor, end: calendarAnchor };
    }
    if (calendarScope === 'weekly') {
      const start = new Date(base);
      start.setUTCDate(base.getUTCDate() - base.getUTCDay());
      const end = new Date(start);
      end.setUTCDate(start.getUTCDate() + 6);
      return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
    }
    const start = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), 1));
    const end = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0));
    return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
  }, [calendarAnchor, calendarScope]);

  const fetchCalendar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.calendar(calendarRange);
      setCalendarItems(res.reservations || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load calendar.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [calendarRange, showToast]);

  useEffect(() => {
    if (viewMode === 'list') fetchList();
    else fetchCalendar();
  }, [viewMode, fetchList, fetchCalendar]);

  const openDetail = async (id) => {
    setSelectedId(id);
    setDetailLoading(true);
    try {
      const res = await adminApi.reservationById(id);
      setDetailData(res);
      setNextStatus(res.reservation.status);
      setAdminMessage(res.reservation.adminMessage || '');
      setAdminNotes(res.reservation.adminNotes || '');
      setAltDatesText((res.reservation.suggestedAlternatives?.dates || []).join(', '));
      setAltTimesText((res.reservation.suggestedAlternatives?.times || []).join(', '));
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not load reservation details.'), 'error');
      setSelectedId(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusSave = async (overrideStatus = null) => {
    if (!detailData?.reservation?._id) return;
    setSavingAction(true);
    try {
      const targetStatus = overrideStatus || nextStatus;
      const dates = altDatesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const times = altTimesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await adminApi.updateStatus(detailData.reservation._id, {
        status: targetStatus,
        adminMessage,
        adminNotes,
        suggestedAlternatives: { dates, times },
      });

      setDetailData((prev) => ({ ...prev, reservation: res.reservation }));
      setNextStatus(res.reservation.status);
      showToast(`Updated ${res.reservation.referenceId} to ${targetStatus}.`, 'success');
      if (viewMode === 'list') fetchList();
      else fetchCalendar();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Status update failed.'), 'error');
    } finally {
      setSavingAction(false);
    }
  };

  const handleResolveMod = async (requestId, action) => {
    setSavingAction(true);
    try {
      const res = await adminApi.resolveModification(detailData.reservation._id, {
        requestId,
        action,
        adminResponse: adminMessage,
      });
      setDetailData((prev) => ({ ...prev, reservation: res.reservation }));
      setNextStatus(res.reservation.status);
      showToast(`Modification ${action}d.`, 'success');
      if (viewMode === 'list') fetchList();
      else fetchCalendar();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to resolve modification.'), 'error');
    } finally {
      setSavingAction(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this inquiry record?')) return;
    try {
      await adminApi.deleteReservation(id);
      showToast('Inquiry deleted.', 'info');
      setSelectedId(null);
      setDetailData(null);
      if (viewMode === 'list') fetchList();
      else fetchCalendar();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete record.'), 'error');
    }
  };

  const handleExportCsv = async () => {
    try {
      const blob = await adminApi.exportReservationsCsv();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'urban-spoon-reservations.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Reservations CSV downloaded.', 'success');
    } catch {
      showToast('CSV export failed.', 'error');
    }
  };

  const groupedCalendar = useMemo(() => {
    const map = {};
    for (const item of calendarItems) {
      map[item.reservationDate] = map[item.reservationDate] || [];
      map[item.reservationDate].push(item);
    }
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [calendarItems]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-block bg-[#211421] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6FF52]">
            Inquiry Desk
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase">Reservations</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
              viewMode === 'list'
                ? 'bg-[#D6FF52] text-[#211421] ring-1 ring-[#211421]/20'
                : 'us-card us-border border'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
              viewMode === 'calendar'
                ? 'bg-[#D6FF52] text-[#211421] ring-1 ring-[#211421]/20'
                : 'us-card us-border border'
            }`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            Calendar
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="us-card us-border inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      {viewMode === 'list' ? (
        <div className="us-card us-border grid grid-cols-1 gap-3 border p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="us-text-muted pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Search Ref ID, guest name, email..."
              className="us-input w-full border py-2 pl-9 pr-3 text-xs focus:border-[#211421] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="us-input border px-3 py-2 text-xs"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Filter date"
            value={dateFilter}
            onChange={(e) => {
              setPage(1);
              setDateFilter(e.target.value);
            }}
            className="us-input border px-3 py-2 text-xs"
          />

          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              placeholder="Min Guests"
              value={minGuests}
              onChange={(e) => {
                setPage(1);
                setMinGuests(e.target.value);
              }}
              className="us-input w-24 border px-2.5 py-2 text-xs"
            />
            <select
              aria-label="Sort reservations"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="us-input flex-1 border px-2.5 py-2 text-xs"
            >
              <option value="newest">Newest</option>
              <option value="date_asc">Soonest Dining</option>
              <option value="date_desc">Latest Dining</option>
              <option value="guests_desc">Largest Party</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="us-card us-border flex flex-wrap items-center justify-between gap-3 border p-4">
          <div className="flex gap-2">
            {['daily', 'weekly', 'monthly'].map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setCalendarScope(sc)}
                className={`px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] ${
                  calendarScope === sc
                    ? 'bg-[#D6FF52] text-[#211421]'
                    : 'us-border border'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="us-text-muted">
              Showing {calendarRange.start} → {calendarRange.end}
            </span>
            <input
              type="date"
              value={calendarAnchor}
              onChange={(e) => setCalendarAnchor(e.target.value)}
              className="us-input border px-3 py-1.5"
            />
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <PanelSkeleton rows={5} />
      ) : viewMode === 'list' ? (
        <div className="us-card us-border border">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="us-border us-text-muted border-b text-[10px] uppercase tracking-[0.18em]">
                  <th className="px-4 py-3.5">Ref ID</th>
                  <th className="px-4 py-3.5">Guest</th>
                  <th className="px-4 py-3.5">Schedule</th>
                  <th className="px-4 py-3.5">Party</th>
                  <th className="px-4 py-3.5">Priorities & Conflict</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-current/10">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="us-text-muted py-12 text-center">
                      No inquiries match those filters.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r._id} className="hover:bg-[#D6FF52]/10">
                      <td className="px-4 py-3.5 font-display font-bold">
                        <span className="bg-[#211421] px-2 py-0.5 text-[#D6FF52]">{r.referenceId}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium">{r.customerName}</p>
                        <p className="us-text-muted text-[11px]">{r.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p>{r.reservationDate}</p>
                        <p className="us-text-muted">{r.preferredTime} · {r.seatingPreference}</p>
                      </td>
                      <td className="px-4 py-3.5 font-display text-sm font-semibold">{r.guestCount}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {r.hasConflict && (
                            <span className="inline-flex items-center gap-1 border border-[#B4233B] bg-[#B4233B]/10 px-2 py-0.5 text-[10px] text-[#B4233B]">
                              <AlertTriangle className="h-3 w-3" /> Capacity Alert
                            </span>
                          )}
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
                      <td className="px-4 py-3.5">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openDetail(r._id)}
                          className="us-border border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-[#211421]"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="us-border us-text-muted flex items-center justify-between border-t px-4 py-3 text-xs">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="us-border border px-3 py-1 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="us-border border px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Calendar View */
        <div className="space-y-4">
          {groupedCalendar.length === 0 ? (
            <div className="us-card us-border us-text-muted border p-10 text-center text-sm">
              No reservations scheduled in this {calendarScope} window.
            </div>
          ) : (
            groupedCalendar.map(([dateStr, items]) => (
              <div key={dateStr} className="us-card us-border border p-5">
                <div className="us-border flex items-center justify-between border-b pb-3">
                  <h3 className="us-accent-ink font-display text-lg font-semibold">{dateStr}</h3>
                  <span className="us-text-muted text-xs">{items.length} bookings</span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => openDetail(item._id)}
                      className="us-muted-box us-border border p-4 text-left hover:border-[#211421]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-base font-bold">
                          {item.preferredTime} · {item.guestCount}g
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="mt-2 text-sm font-medium">{item.customerName}</p>
                      <p className="us-text-muted mt-0.5 text-xs">
                        {item.referenceId} · {item.seatingPreference}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Detail & Action Modal Drawer */}
      {selectedId && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="h-full w-full max-w-xl overflow-y-auto border-l border-[#F6F0E7]/20 bg-[#211421] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F6F0E7]/14 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#95879A]">Inquiry Dossier</p>
                <h2 className="font-display text-2xl font-bold text-[#D6FF52]">
                  {detailData?.reservation?.referenceId || 'Loading...'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close drawer"
                className="border border-[#F6F0E7]/20 p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailLoading || !detailData ? (
              <div className="mt-6">
                <PanelSkeleton rows={4} />
              </div>
            ) : (
              <div className="mt-6 space-y-6 text-xs">
                {/* Conflict Detection Banner */}
                {detailData.conflictReport?.hasConflict && (
                  <div className="border border-[#FF7A8A] bg-[#2E131D]/70 p-4 text-[#FF9AA6]">
                    <p className="flex items-center gap-2 font-semibold uppercase tracking-[0.14em]">
                      <AlertTriangle className="h-4 w-4" />
                      Slot Capacity / Conflict Warning
                    </p>
                    <p className="mt-1">{detailData.conflictReport.reasons.join(' ')}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 bg-[#180E18] p-4">
                  <div>
                    <p className="text-[#95879A]">Guest</p>
                    <p className="mt-0.5 text-sm font-semibold">{detailData.reservation.customerName}</p>
                    <p className="text-[#B8A3C9]">{detailData.reservation.email}</p>
                    <p className="text-[#B8A3C9]">{detailData.reservation.phone}</p>
                  </div>
                  <div>
                    <p className="text-[#95879A]">Booking</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {detailData.reservation.reservationDate} · {detailData.reservation.preferredTime}
                    </p>
                    <p className="text-[#B8A3C9]">
                      {detailData.reservation.guestCount} guests · {detailData.reservation.seatingPreference}
                    </p>
                    <p className="text-[#D6FF52]">{detailData.reservation.occasion}</p>
                  </div>
                </div>

                {(detailData.reservation.dietaryRequirements ||
                  detailData.reservation.specialRequests ||
                  detailData.reservation.celebrationDetails) && (
                  <div className="space-y-2 border border-[#F6F0E7]/12 p-4 text-[#F1EBDD]">
                    {detailData.reservation.dietaryRequirements && (
                      <p><strong>Dietary:</strong> {detailData.reservation.dietaryRequirements}</p>
                    )}
                    {detailData.reservation.celebrationDetails && (
                      <p><strong>Celebration:</strong> {detailData.reservation.celebrationDetails}</p>
                    )}
                    {detailData.reservation.specialRequests && (
                      <p><strong>Requests:</strong> {detailData.reservation.specialRequests}</p>
                    )}
                  </div>
                )}

                {/* Pending Guest Modification Requests */}
                {detailData.reservation.modificationRequests?.some((m) => m.status === 'Pending') && (
                  <div className="border border-[#B8A3C9] bg-[#2A1A2B] p-4">
                    <p className="font-semibold uppercase tracking-[0.16em] text-[#B8A3C9]">
                      Pending Guest Modification Request
                    </p>
                    {detailData.reservation.modificationRequests
                      .filter((m) => m.status === 'Pending')
                      .map((m) => (
                        <div key={m._id} className="mt-3 space-y-2">
                          <p className="text-[#F6F0E7]">
                            New: {m.requestedDate} at {m.requestedTime} · {m.requestedGuestCount} guests ·{' '}
                            {m.requestedSeatingPreference}
                          </p>
                          {m.reason && <p className="text-[#B8A3C9]">Reason: {m.reason}</p>}
                          <div className="flex gap-2 pt-1">
                            <button
                              type="button"
                              disabled={savingAction}
                              onClick={() => handleResolveMod(m._id, 'approve')}
                              className="inline-flex items-center gap-1 bg-[#D6FF52] px-3 py-1.5 font-bold uppercase text-[#211421]"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve & Confirm
                            </button>
                            <button
                              type="button"
                              disabled={savingAction}
                              onClick={() => handleResolveMod(m._id, 'reject')}
                              className="border border-[#FF7A8A] px-3 py-1.5 font-semibold uppercase text-[#FF9AA6]"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {/* Quick Status Buttons */}
                <div className="space-y-4 border-t border-[#F6F0E7]/14 pt-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={savingAction}
                      onClick={() => handleStatusSave('Confirmed')}
                      className="bg-[#D6FF52] px-3.5 py-2 font-bold uppercase tracking-[0.14em] text-[#211421]"
                    >
                      Confirm Table
                    </button>
                    <button
                      type="button"
                      disabled={savingAction}
                      onClick={() => handleStatusSave('Modification Requested')}
                      className="bg-[#B8A3C9] px-3.5 py-2 font-bold uppercase tracking-[0.14em] text-[#211421]"
                    >
                      Suggest Modification
                    </button>
                    <button
                      type="button"
                      disabled={savingAction}
                      onClick={() => handleStatusSave('Declined')}
                      className="border border-[#FF7A8A] px-3.5 py-2 font-semibold uppercase tracking-[0.14em] text-[#FF9AA6]"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      disabled={savingAction}
                      onClick={() => handleStatusSave('Completed')}
                      className="border border-[#F6F0E7]/30 px-3.5 py-2 font-semibold uppercase tracking-[0.14em]"
                    >
                      Mark Completed
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">
                      Status
                    </label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2.5"
                    >
                      {STATUSES.filter((s) => s !== 'All').map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">
                      Customer-Facing Message (Shown on Tracker & Email)
                    </label>
                    <textarea
                      rows={2}
                      value={adminMessage}
                      onChange={(e) => setAdminMessage(e.target.value)}
                      placeholder="e.g. Confirmed at Corner Window Table 4."
                      className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">
                        Suggested Alt Dates (comma YYYY-MM-DD)
                      </label>
                      <input
                        type="text"
                        value={altDatesText}
                        onChange={(e) => setAltDatesText(e.target.value)}
                        placeholder="2026-12-01, 2026-12-02"
                        className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">
                        Suggested Alt Times (comma HH:mm)
                      </label>
                      <input
                        type="text"
                        value={altTimesText}
                        onChange={(e) => setAltTimesText(e.target.value)}
                        placeholder="18:30, 20:30"
                        className="mt-1.5 w-full border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#95879A]">
                      Internal Host Notes (Private)
                    </label>
                    <textarea
                      rows={2}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="mt-1.5 w-full border border-[#F6F0E7]/20 bg-[#180E18] px-3 py-2"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => handleStatusSave()}
                      disabled={savingAction}
                      className="bg-[#D6FF52] px-5 py-2.5 font-bold uppercase tracking-[0.16em] text-[#211421]"
                    >
                      {savingAction ? 'Saving...' : 'Save Status & Notes'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(detailData.reservation._id)}
                      className="inline-flex items-center gap-1.5 text-[#FF9AA6] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
