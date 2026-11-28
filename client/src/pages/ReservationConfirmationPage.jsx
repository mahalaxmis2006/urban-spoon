import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { Copy, Check, Download, Search, ArrowLeft } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';

export const downloadConfirmationPdf = (reservation) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  doc.setFillColor(33, 20, 33);
  doc.rect(0, 0, 595, 140, 'F');

  doc.setTextColor(214, 255, 82);
  doc.setFontSize(10);
  doc.text('URBAN SPOON — CULINARY EXPERIENCES', 48, 48);

  doc.setTextColor(246, 240, 231);
  doc.setFontSize(22);
  doc.text('RESERVATION INQUIRY DOSSIER', 48, 82);

  doc.setTextColor(184, 163, 201);
  doc.setFontSize(11);
  doc.text(`Reference ID: ${reservation.referenceId}`, 48, 110);

  let y = 185;
  const rows = [
    ['Reference ID', reservation.referenceId],
    ['Guest Name', reservation.customerName],
    ['Reservation Date', reservation.reservationDate],
    ['Preferred Time', reservation.preferredTime],
    ['Guest Count', `${reservation.guestCount} guests`],
    ['Occasion', reservation.occasion || 'Casual dining'],
    ['Seating Preference', reservation.seatingPreference || 'No preference'],
    ['Inquiry Status', reservation.status],
  ];

  doc.setFontSize(11);
  rows.forEach(([label, value]) => {
    doc.setTextColor(149, 135, 154);
    doc.text(label.toUpperCase(), 48, y);
    doc.setTextColor(37, 23, 39);
    doc.text(String(value), 240, y);
    doc.setDrawColor(230, 222, 201);
    doc.line(48, y + 10, 547, y + 10);
    y += 34;
  });

  if (reservation.dietaryRequirements) {
    doc.setTextColor(149, 135, 154);
    doc.text('DIETARY NOTES', 48, y);
    doc.setTextColor(37, 23, 39);
    doc.text(reservation.dietaryRequirements, 240, y, { maxWidth: 300 });
    y += 36;
  }

  if (reservation.adminMessage) {
    doc.setTextColor(149, 135, 154);
    doc.text('HOST MESSAGE', 48, y);
    doc.setTextColor(37, 23, 39);
    doc.text(reservation.adminMessage, 240, y, { maxWidth: 300 });
    y += 40;
  }

  doc.setTextColor(149, 135, 154);
  doc.setFontSize(9);
  doc.text(
    '14 Lavelle Courtyard, Indiranagar, Bengaluru 560038 · Track status anytime at /track-reservation',
    48,
    780
  );

  doc.save(`Urban-Spoon-${reservation.referenceId}.pdf`);
};

export default function ReservationConfirmationPage() {
  const { state } = useLocation();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [reservation, setReservation] = useState(state?.reservation || null);

  useEffect(() => {
    if (!reservation) {
      const saved = sessionStorage.getItem('us_last_reservation');
      if (saved) {
        try {
          setReservation(JSON.parse(saved));
        } catch {
          setReservation(null);
        }
      }
    }
  }, [reservation]);

  const handleCopy = async () => {
    if (!reservation?.referenceId) return;
    try {
      await navigator.clipboard.writeText(reservation.referenceId);
      setCopied(true);
      showToast('Reference ID copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Copy failed — please highlight and copy manually.', 'error');
    }
  };

  if (!reservation) {
    return (
      <div className="pt-36 pb-28 text-center">
        <div className="mx-auto max-w-lg px-5">
          <h1 className="font-display text-3xl font-bold uppercase">No Recent Inquiry Found</h1>
          <p className="mt-3 text-sm text-[#B8A3C9]">
            Start a new table inquiry or look up an existing booking with your Reference ID.
          </p>
          <div className="mt-7 flex justify-center gap-4">
            <Link to="/reserve" className="bg-[#D6FF52] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]">
              Reserve a Table
            </Link>
            <Link to="/track-reservation" className="border border-[#F6F0E7]/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em]">
              Track Inquiry
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-4xl px-5 md:px-10">
        <div className="border border-[#F6F0E7]/20 bg-[#2A1A2B]/50 p-7 sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
            Inquiry Logged
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold uppercase leading-tight sm:text-5xl">
            YOUR REQUEST HAS BEEN RECEIVED.
          </h1>
          <p className="mt-4 max-w-xl font-serif text-xl italic text-[#F1EBDD]">
            Every great evening begins somewhere. We have your request and our team will review it shortly.
          </p>

          {state?.availabilityNote && (
            <p className="mt-4 border-l-2 border-[#D6FF52] bg-[#211421] px-4 py-3 text-xs text-[#F1EBDD]">
              {state.availabilityNote}
            </p>
          )}

          {/* Highlighted Reference ID Box */}
          <div className="mt-8 flex flex-col justify-between gap-4 border border-[#D6FF52] bg-[#211421] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#95879A]">
                Unique Reference ID
              </p>
              <p className="mt-1 font-display text-3xl font-bold tracking-[0.1em] text-[#D6FF52] sm:text-4xl">
                {reservation.referenceId}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 bg-[#D6FF52] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#211421]"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'COPIED' : 'COPY REFERENCE ID'}
              </button>
              <button
                type="button"
                onClick={() => downloadConfirmationPdf(reservation)}
                className="inline-flex items-center gap-2 border border-[#F6F0E7]/30 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F6F0E7] hover:border-[#D6FF52]"
              >
                <Download className="h-4 w-4" />
                PDF
              </button>
            </div>
          </div>

          {/* Summary Grid */}
          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#F6F0E7]/14 pt-8 sm:grid-cols-2">
            {[
              ['Customer Name', reservation.customerName],
              ['Date', reservation.reservationDate],
              ['Time', reservation.preferredTime],
              ['Guest Count', `${reservation.guestCount} guests`],
              ['Occasion', reservation.occasion],
              ['Seating Preference', reservation.seatingPreference],
            ].map(([label, val]) => (
              <div key={label} className="border-b border-[#F6F0E7]/10 pb-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#95879A]">{label}</p>
                <p className="mt-1 font-display text-base font-medium text-[#F6F0E7]">{val}</p>
              </div>
            ))}
            <div className="sm:col-span-2 flex items-center justify-between pt-2">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#95879A]">
                Inquiry Status
              </span>
              <StatusBadge status={reservation.status} />
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="mt-10 flex flex-wrap gap-4 border-t border-[#F6F0E7]/14 pt-7">
            <Link
              to={`/track-reservation?ref=${encodeURIComponent(reservation.referenceId)}`}
              className="inline-flex items-center gap-2 bg-[#F1EBDD] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#211421] hover:bg-[#D6FF52]"
            >
              <Search className="h-4 w-4" />
              CHECK INQUIRY STATUS
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 border border-[#F6F0E7]/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F6F0E7] hover:border-[#D6FF52]"
            >
              <ArrowLeft className="h-4 w-4" />
              BACK TO HOME
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
