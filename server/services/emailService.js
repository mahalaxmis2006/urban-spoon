import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  return transporter;
};

const renderEmailHtml = ({ title, greeting, bodyLines, reservation, accentNote }) => {
  const rows = [
    ['Reference ID', reservation.referenceId],
    ['Date', reservation.reservationDate],
    ['Time', reservation.preferredTime],
    ['Guests', `${reservation.guestCount}`],
    ['Seating', reservation.seatingPreference || 'No preference'],
    ['Status', reservation.status],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 0;color:#95879A;font-size:13px;border-bottom:1px solid #2e1d2e;">${label}</td><td style="padding:8px 0;color:#F6F0E7;font-size:14px;font-weight:600;text-align:right;border-bottom:1px solid #2e1d2e;">${value}</td></tr>`
    )
    .join('');

  return `
    <div style="background:#211421;color:#F6F0E7;font-family:'Helvetica Neue',Arial,sans-serif;padding:36px 24px;">
      <div style="max-width:560px;margin:0 auto;border:1px solid rgba(246,240,231,0.16);padding:32px;background:#251727;">
        <p style="margin:0 0 8px;letter-spacing:0.22em;font-size:11px;color:#D6FF52;text-transform:uppercase;">URBAN SPOON — CULINARY EXPERIENCES</p>
        <h1 style="margin:0 0 18px;font-size:26px;font-weight:600;color:#F6F0E7;line-height:1.2;">${title}</h1>
        <p style="margin:0 0 14px;color:#F6F0E7;font-size:15px;line-height:1.6;">${greeting}</p>
        ${bodyLines.map((line) => `<p style="margin:0 0 12px;color:#B8A3C9;font-size:14px;line-height:1.6;">${line}</p>`).join('')}
        ${
          accentNote
            ? `<div style="margin:20px 0;padding:14px 16px;border-left:3px solid #D6FF52;background:#211421;color:#F6F0E7;font-size:14px;">${accentNote}</div>`
            : ''
        }
        <table style="width:100%;border-collapse:collapse;margin-top:20px;">${rows}</table>
        <p style="margin:24px 0 0;color:#95879A;font-size:12px;">Keep your Reference ID handy to track or modify your inquiry anytime.</p>
      </div>
    </div>
  `;
};

const EVENT_COPY = {
  inquiry_submitted: (r) => ({
    subject: `Urban Spoon — Inquiry Received (${r.referenceId})`,
    title: 'Your request has been received.',
    greeting: `Hello ${r.customerName},`,
    bodyLines: [
      'Every great evening begins somewhere. We have received your table inquiry and our hospitality team will review it shortly.',
    ],
    accentNote: `Your Reference ID: <strong>${r.referenceId}</strong>`,
  }),
  reservation_confirmed: (r) => ({
    subject: `Urban Spoon — Table Confirmed (${r.referenceId})`,
    title: 'Your table is waiting.',
    greeting: `Hello ${r.customerName},`,
    bodyLines: [
      'Your table request has been confirmed. We look forward to welcoming you around our table.',
    ],
    accentNote: r.adminMessage ? `Note from our host: ${r.adminMessage}` : null,
  }),
  reservation_declined: (r) => ({
    subject: `Urban Spoon — Update on Inquiry ${r.referenceId}`,
    title: 'Regarding your table request.',
    greeting: `Hello ${r.customerName},`,
    bodyLines: [
      'We are unable to accommodate the exact date or time requested. Please visit the tracking page to view alternative suggestions or submit a new time.',
    ],
    accentNote: r.adminMessage ? `Host note: ${r.adminMessage}` : null,
  }),
  modification_requested: (r) => ({
    subject: `Urban Spoon — Modification Update (${r.referenceId})`,
    title: 'A change has been suggested or requested.',
    greeting: `Hello ${r.customerName},`,
    bodyLines: [
      'There is an update regarding a modification to your reservation inquiry. Please review the latest details using your Reference ID.',
    ],
    accentNote: r.adminMessage ? `Details: ${r.adminMessage}` : null,
  }),
  modification_approved: (r) => ({
    subject: `Urban Spoon — Modification Approved (${r.referenceId})`,
    title: 'Your updated details are confirmed.',
    greeting: `Hello ${r.customerName},`,
    bodyLines: [
      'Your requested changes have been approved and applied to your reservation.',
    ],
    accentNote: r.adminMessage ? `Host note: ${r.adminMessage}` : null,
  }),
  reservation_cancelled: (r) => ({
    subject: `Urban Spoon — Inquiry Cancelled (${r.referenceId})`,
    title: 'Your inquiry has been cancelled.',
    greeting: `Hello ${r.customerName},`,
    bodyLines: [
      'As requested, your reservation inquiry has been marked as cancelled. We hope to host you another evening soon.',
    ],
    accentNote: null,
  }),
};

export const sendReservationEmail = async (eventType, reservation) => {
  const builder = EVENT_COPY[eventType];
  if (!builder || !reservation?.email) return { sent: false, skipped: true };

  const copy = builder(reservation);
  const client = getTransporter();

  if (!client) {
    console.info(`[Email Preview - SMTP not configured] To: ${reservation.email} | Subject: ${copy.subject}`);
    return { sent: false, previewLogged: true, subject: copy.subject };
  }

  try {
    const info = await client.sendMail({
      from: process.env.EMAIL_FROM || 'Urban Spoon <concierge@urbanspoon.studio>',
      to: reservation.email,
      subject: copy.subject,
      html: renderEmailHtml({ ...copy, reservation }),
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error(`Email send failed (${eventType}):`, err.message);
    return { sent: false, error: err.message };
  }
};
