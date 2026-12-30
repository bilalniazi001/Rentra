const db = require('../lib/db');
const { users, payrolls, transactions, bookings } = require('../db/schema');
const { eq, desc, and } = require('drizzle-orm');
const bcrypt = require('bcryptjs');

// Toggle online/offline status
exports.toggleOnlineStatus = async (req, res) => {
  try {
    const { isOnline } = req.body;
    const [updated] = await db.update(users)
      .set({ isOnline: isOnline === true, updatedAt: new Date() })
      .where(eq(users.id, req.user.id))
      .returning();
    res.json({ isOnline: updated.isOnline, message: isOnline ? 'You are now online.' : 'You are now offline.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get earnings (payroll records for this driver)
exports.getEarnings = async (req, res) => {
  try {
    const data = await db.query.payrolls.findMany({
      where: eq(payrolls.employeeId, req.user.id),
      orderBy: [desc(payrolls.createdAt)],
    });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get earnings summary
exports.getEarningsSummary = async (req, res) => {
  try {
    const data = await db.query.payrolls.findMany({
      where: eq(payrolls.employeeId, req.user.id),
    });
    const now = new Date();
    const thisMonth = data.filter(p => p.month === now.getMonth() + 1 && p.year === now.getFullYear());
    const lastMonth = data.filter(p => {
      const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return p.month === lm.getMonth() + 1 && p.year === lm.getFullYear();
    });
    const totalEarned = data.reduce((acc, p) => acc + parseFloat(p.totalPaid || 0), 0);
    const thisMonthEarned = thisMonth.reduce((acc, p) => acc + parseFloat(p.totalPaid || 0), 0);
    const lastMonthEarned = lastMonth.reduce((acc, p) => acc + parseFloat(p.totalPaid || 0), 0);
    const completedTrips = await db.query.bookings.findMany({
      where: and(eq(bookings.assignedDriverId, req.user.id), eq(bookings.status, 'COMPLETED')),
    });
    res.json({ totalEarned, thisMonthEarned, lastMonthEarned, totalTrips: completedTrips.length, payrollCount: data.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Request payout (creates a pending payroll request)
exports.requestPayout = async (req, res) => {
  try {
    const user = await db.query.users.findFirst({ where: eq(users.id, req.user.id) });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { amount, accountDetails } = req.body;
    if (!amount || parseFloat(amount) <= 0) return res.status(400).json({ error: 'Valid amount required.' });
    // Create a payroll with REQUESTED status
    const now = new Date();
    const [record] = await db.insert(payrolls).values({
      employeeId: req.user.id,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      baseSalary: parseFloat(amount),
      totalPaid: parseFloat(amount),
      status: 'REQUESTED',
      payoutType: 'DRIVER',
      creatorId: req.user.id,
    }).returning();
    res.json({ message: 'Payout request submitted successfully.', record });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get payout requests for this driver
exports.getPayoutRequests = async (req, res) => {
  try {
    const data = await db.query.payrolls.findMany({
      where: and(eq(payrolls.employeeId, req.user.id), eq(payrolls.status, 'REQUESTED')),
      orderBy: [desc(payrolls.createdAt)],
    });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Admin: get online drivers
exports.getOnlineDrivers = async (req, res) => {
  try {
    const data = await db.query.users.findMany({
      where: and(eq(users.role, 'DRIVER'), eq(users.isOnline, true)),
    });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Driver responds to trip assignment (accept/reject)
exports.respondToTrip = async (req, res) => {
  const { bookingId } = req.params;
  const { action, reason } = req.body; // action: 'accept' | 'reject'
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(bookingId)),
      with: { vehicle: true, customer: true }
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.assignedDriverId !== req.user.id) {
      return res.status(403).json({ error: 'This trip is not assigned to you.' });
    }
    if (booking.status !== 'ACTIVE' && booking.status !== 'DRAFT') {
      return res.status(400).json({ error: 'Cannot respond to this booking status.' });
    }
    if (action === 'accept') {
      // Just acknowledge — booking stays assigned
      const { createNotification, notifyAdmins } = require('./notification.controller');
      await notifyAdmins({
        title: 'Driver Accepted Trip',
        message: `Driver ${req.user.name} accepted booking #BK-${booking.id.toString().padStart(4,'0')}.`,
        type: 'SUCCESS', link: '/admin/bookings', bookingId: booking.id,
      });
      return res.json({ message: 'Trip accepted successfully.', accepted: true });
    } else if (action === 'reject') {
      // Remove driver assignment
      const [updated] = await db.update(bookings)
        .set({ assignedDriverId: null, updatedAt: new Date() })
        .where(eq(bookings.id, parseInt(bookingId)))
        .returning();
      const { notifyAdmins } = require('./notification.controller');
      await notifyAdmins({
        title: 'Driver Rejected Trip',
        message: `Driver ${req.user.name} rejected booking #BK-${booking.id.toString().padStart(4,'0')}. Reason: ${reason || 'Not provided'}. Please reassign.`,
        type: 'ALERT', link: '/admin/bookings', bookingId: booking.id,
      });
      return res.json({ message: 'Trip rejected. Admin has been notified to reassign.', rejected: true });
    }
    return res.status(400).json({ error: 'Invalid action. Use accept or reject.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
