const nodemailer = require('nodemailer');
const db = require('./db');
const { emails } = require('../db/schema');

// Configure transporter (using dummy credentials for now, can be updated via .env)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
  port: process.env.EMAIL_PORT || 587,
  auth: {
    user: process.env.EMAIL_USER || 'mock_user',
    pass: process.env.EMAIL_PASS || 'mock_pass',
  },
});

/**
 * Sends an email and logs it to the database
 */
const sendEmail = async ({ to, subject, body, bookingId }) => {
  try {
    // Send email
    // Note: In real scenarios, use transporter.sendMail
    console.log(`[EMAIL_SERVICE] Sending to: ${to} | Subject: ${subject}`);
    console.log(`[EMAIL_SERVICE] Content: ${body}`);

    // Log to database
    await db.insert(emails).values({
      recipient: to,
      subject,
      body,
      bookingId: bookingId || null,
    });

    return { success: true };
  } catch (error) {
    console.error('[EMAIL_SERVICE_ERROR]', error);
    return { success: false, error: error.message };
  }
};

/**
 * Alert HR when a ride is booked
 */
const sendHRBookingAlert = async (bookingData, customerData, carData) => {
  const subject = `🚨 NEW RIDE BOOKED: #${bookingData.id}`;
  const body = `
Dear HR Team,

A new ride has been booked by ${customerData.name}.
Car: ${carData.model} (${carData.plateNo})
Pickup: ${bookingData.clientAddress}
Time: ${new Date(bookingData.startDate).toLocaleString()}

Please assign a driver to this booking via the Admin Panel.

Best regards,
Rentra Automation
  `;
  
  // Send to HR (replace with actual HR email from config if possible)
  return await sendEmail({ to: 'hr@rentra.com', subject, body, bookingId: bookingData.id });
};

/**
 * Notify Driver when assigned
 */
const sendDriverAssignmentAlert = async (driverData, bookingData, carData) => {
  const subject = `🚗 [DUTY ASSIGNED] - Booking #${bookingData.id}`;
  const body = `
Hello ${driverData.name},

Apko iss customer (${bookingData.clientPhone || 'Premium Client'}) ky liye iss car (${carData.model} - ${carData.plateNo}) ky sath duty assign ki gae hy. 

ACTION REQUIRED:
Ap car ly kar customer ko pick karen pickup location (${bookingData.clientAddress || 'Refer to Admin'}) sy.

Trip Start Timestamp: ${new Date(bookingData.startDate).toLocaleString()}

Best regards,
Rentra Fleet Management
  `;
  
  return await sendEmail({ to: driverData.email, subject, body, bookingId: bookingData.id });
};

/**
 * Notify Customer when driver is assigned
 */
const sendCustomerConfirmation = async (customerData, driverData, carData, bookingData) => {
  const subject = `✅ DRIVER ASSIGNED: Your Rentra Trip #${bookingData.id}`;
  const body = `
Hello ${customerData.name},

We have assigned a driver for your upcoming trip.
Driver: ${driverData.name} (${driverData.phone})
Car: ${carData.model} (${carData.plateNo})
Pickup point: ${bookingData.clientAddress}

Total Price: PKR ${bookingData.totalRent}

Have a safe journey!
Rentra Team
  `;
  
  return await sendEmail({ to: customerData.email, subject, body, bookingId: bookingData.id });
};

module.exports = {
  sendEmail,
  sendHRBookingAlert,
  sendDriverAssignmentAlert,
  sendCustomerConfirmation
};
