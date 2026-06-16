const db = require('../lib/db');
const { notifications, users, bookings } = require('../db/schema');
const { eq, and, desc, inArray } = require('drizzle-orm');

// Get notifications for logged-in user
exports.getMyNotifications = async (req, res) => {
  try {
    const data = await db.query.notifications.findMany({
      where: eq(notifications.userId, req.user.id),
      orderBy: [desc(notifications.createdAt)],
      limit: 30,
    });
    const unreadCount = data.filter(n => !n.isRead).length;
    res.json({ notifications: data, unreadCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Mark single notification as read
exports.markRead = async (req, res) => {
  const { id } = req.params;
  try {
    await db.update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, parseInt(id)), eq(notifications.userId, req.user.id)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Mark all as read
exports.markAllRead = async (req, res) => {
  try {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, req.user.id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Internal helper — create notification (used by other controllers)
exports.createNotification = async ({ userId, title, message, type = 'INFO', link = null, bookingId = null }) => {
  try {
    await db.insert(notifications).values({
      userId,
      title,
      message,
      type,
      link,
      bookingId: bookingId ? parseInt(bookingId) : null,
    });
  } catch (error) {
    console.error('Failed to create notification:', error.message);
  }
};

// Admin: send notification to all admins/HR
exports.notifyAdmins = async ({ title, message, type = 'INFO', link = null, bookingId = null }) => {
  try {
    const adminUsers = await db.query.users.findMany({
      where: (u, { inArray }) => inArray(u.role, ['ADMIN', 'HR']),
    });
    for (const admin of adminUsers) {
      await exports.createNotification({ userId: admin.id, title, message, type, link, bookingId });
    }
  } catch (error) {
    console.error('Failed to notify admins:', error.message);
  }
};
