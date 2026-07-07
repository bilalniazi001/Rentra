const nodemailer = require('nodemailer');
const db = require('./db');
const { emails } = require('../db/schema');

// Configure transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
  port: process.env.EMAIL_PORT || 587,
  auth: {
    user: process.env.EMAIL_USER || 'mock_user',
    pass: process.env.EMAIL_PASS || 'mock_pass',
  },
});

// ── Base HTML wrapper ────────────────────────────────────────────────────────
const htmlWrapper = (content) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Rentra</title>
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'Helvetica Neue',Arial,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);">
    
    <!-- Header -->
    <div style="background:#0f172a;padding:32px 40px;text-align:left;">
      <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:900;letter-spacing:-1px;">
        REN<span style="color:#f97316;">TRA.</span>
      </h1>
      <p style="margin:4px 0 0;color:rgba(255,255,255,0.4);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:2px;">
        Fleet Management System
      </p>
    </div>

    <!-- Content -->
    <div style="padding:40px;">
      ${content}
    </div>

    <!-- Footer -->
    <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 40px;text-align:center;">
      <p style="margin:0;color:#94a3b8;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">
        © 2026 Rentra Global Ops &nbsp;·&nbsp; rentra.io &nbsp;·&nbsp; accounts@rentra.com
      </p>
    </div>
  </div>
</body>
</html>
`;

// ── Info box helper ──────────────────────────────────────────────────────────
const infoRow = (label, value) => `
  <tr>
    <td style="padding:10px 0;border-bottom:1px solid #f1f5f9;">
      <span style="color:#94a3b8;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">${label}</span>
    </td>
    <td style="padding:10px 0;border-bottom:1px solid #f1f5f9;text-align:right;">
      <span style="color:#0f172a;font-size:13px;font-weight:800;">${value}</span>
    </td>
  </tr>
`;

// ── Button helper ────────────────────────────────────────────────────────────
const ctaButton = (text, href = '#') => `
  <a href="${href}" style="display:inline-block;background:#f97316;color:#ffffff;padding:14px 32px;border-radius:12px;text-decoration:none;font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:2px;margin-top:24px;">
    ${text}
  </a>
`;

// ── Alert badge ──────────────────────────────────────────────────────────────
const alertBadge = (text, color = '#f97316') => `
  <span style="display:inline-block;background:${color}22;color:${color};border:1px solid ${color}44;padding:4px 12px;border-radius:100px;font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:2px;margin-bottom:20px;">
    ${text}
  </span>
`;

/**
 * Core send function — logs to DB
 */
const sendEmail = async ({ to, subject, body, html, bookingId }) => {
  try {
    console.log(`[EMAIL] To: ${to} | Subject: ${subject}`);

    // Try actual send (will fail if no SMTP configured — that's fine)
    if (process.env.EMAIL_USER && process.env.EMAIL_USER !== 'mock_user') {
      await transporter.sendMail({
        from: `"Rentra Fleet" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text: body,
        html: html || body,
      });
    }

    // Always log to DB
    await db.insert(emails).values({
      recipient: to,
      subject,
      body: body || subject,
      bookingId: bookingId || null,
    });

    return { success: true };
  } catch (error) {
    console.error('[EMAIL_ERROR]', error.message);
    return { success: false, error: error.message };
  }
};

// ── HR Booking Alert ─────────────────────────────────────────────────────────
const sendHRBookingAlert = async (bookingData, customerData, carData) => {
  const subject = `New Booking #BK-${bookingData.id.toString().padStart(4, '0')} — Action Required`;

  const html = htmlWrapper(`
    ${alertBadge('New Booking Received', '#f97316')}
    <h2 style="margin:0 0 8px;color:#0f172a;font-size:22px;font-weight:900;">
      Booking #BK-${bookingData.id.toString().padStart(4, '0')}
    </h2>
    <p style="color:#64748b;font-size:14px;margin:0 0 28px;">
      A new rental booking has been submitted and requires driver assignment.
    </p>
    <table style="width:100%;border-collapse:collapse;">
      ${infoRow('Customer', customerData?.name || 'Guest')}
      ${infoRow('Phone', bookingData.clientPhone || '—')}
      ${infoRow('Vehicle', `${carData?.model} (${carData?.plateNo})`)}
      ${infoRow('Pickup', bookingData.clientAddress || '—')}
      ${infoRow('Start Date', new Date(bookingData.startDate).toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))}
      ${infoRow('Total Amount', `PKR ${parseFloat(bookingData.totalRent || 0).toLocaleString()}`)}
    </table>
    <p style="color:#94a3b8;font-size:12px;margin-top:24px;">
      Please log in to the admin panel to assign a driver.
    </p>
    ${ctaButton('Open Admin Panel', `${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/bookings`)}
  `);

  const body = `New booking #${bookingData.id} from ${customerData?.name}. Vehicle: ${carData?.model}. Please assign a driver.`;
  return await sendEmail({ to: process.env.HR_EMAIL || 'hr@rentra.com', subject, body, html, bookingId: bookingData.id });
};

// ── Driver Assignment Alert ──────────────────────────────────────────────────
const sendDriverAssignmentAlert = async (driverData, bookingData, carData) => {
  if (!driverData?.email) return { success: false };
  const subject = `Trip Assigned — #BK-${bookingData.id.toString().padStart(4, '0')}`;

  const html = htmlWrapper(`
    ${alertBadge('New Trip Assigned', '#3b82f6')}
    <h2 style="margin:0 0 8px;color:#0f172a;font-size:22px;font-weight:900;">
      Hello ${driverData.name},
    </h2>
    <p style="color:#64748b;font-size:14px;margin:0 0 28px;">
      A new trip has been assigned to you. Please report on time and contact the customer.
    </p>
    <table style="width:100%;border-collapse:collapse;">
      ${infoRow('Booking', `#BK-${bookingData.id.toString().padStart(4, '0')}`)}
      ${infoRow('Customer Phone', bookingData.clientPhone || '—')}
      ${infoRow('Vehicle', `${carData?.model} (${carData?.plateNo})`)}
      ${infoRow('Pickup Location', bookingData.clientAddress || 'Refer to admin')}
      ${infoRow('Trip Start', new Date(bookingData.startDate).toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))}
    </table>
    ${ctaButton('Open Driver Portal', `${process.env.FRONTEND_URL || 'http://localhost:3000'}/driver`)}
  `);

  const body = `Trip assigned: Booking #${bookingData.id}. Vehicle: ${carData?.model}. Customer phone: ${bookingData.clientPhone}.`;
  return await sendEmail({ to: driverData.email, subject, body, html, bookingId: bookingData.id });
};

// ── Customer Confirmation ────────────────────────────────────────────────────
const sendCustomerConfirmation = async (customerData, driverData, carData, bookingData) => {
  if (!customerData?.email) return { success: false };
  const subject = `Your Driver Is Assigned — Booking #BK-${bookingData.id.toString().padStart(4, '0')}`;

  const html = htmlWrapper(`
    ${alertBadge('Driver Assigned ✓', '#22c55e')}
    <h2 style="margin:0 0 8px;color:#0f172a;font-size:22px;font-weight:900;">
      Hello ${customerData.name},
    </h2>
    <p style="color:#64748b;font-size:14px;margin:0 0 28px;">
      Great news! A driver has been assigned for your upcoming trip. Here are the details:
    </p>
    <table style="width:100%;border-collapse:collapse;">
      ${infoRow('Driver', driverData?.name || '—')}
      ${infoRow('Driver Phone', driverData?.phone || '—')}
      ${infoRow('Vehicle', `${carData?.model} (${carData?.plateNo})`)}
      ${infoRow('Pickup', bookingData.clientAddress || '—')}
      ${infoRow('Trip Date', new Date(bookingData.startDate).toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))}
      ${infoRow('Total Amount', `PKR ${parseFloat(bookingData.totalRent || 0).toLocaleString()}`)}
    </table>
    <p style="color:#94a3b8;font-size:12px;margin-top:24px;">
      Track your booking status in real-time on your dashboard.
    </p>
    ${ctaButton('View My Booking', `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard`)}
  `);

  const body = `Driver ${driverData?.name} assigned for your booking #${bookingData.id}. Vehicle: ${carData?.model}.`;
  return await sendEmail({ to: customerData.email, subject, body, html, bookingId: bookingData.id });
};

module.exports = {
  sendEmail,
  sendHRBookingAlert,
  sendDriverAssignmentAlert,
  sendCustomerConfirmation,
};
