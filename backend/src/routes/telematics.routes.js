const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');
const db = require('../lib/db');
const { telematics, vehicles, bookings } = require('../db/schema');
const { eq, desc, and } = require('drizzle-orm');

// POST /api/telematics/ping — driver sends location update
router.post('/ping', authenticateToken, authorizeRole(['DRIVER']), async (req, res) => {
  const { lat, lng, speed, vehicleId } = req.body;
  if (!lat || !lng || !vehicleId) {
    return res.status(400).json({ error: 'lat, lng and vehicleId are required.' });
  }
  try {
    // Verify this vehicle is assigned to driver's active booking
    const activeBooking = await db.query.bookings.findFirst({
      where: and(
        eq(bookings.assignedDriverId, req.user.id),
        eq(bookings.status, 'ACTIVE')
      )
    });
    if (!activeBooking) {
      return res.status(403).json({ error: 'No active booking assigned to you.' });
    }

    await db.insert(telematics).values({
      vehicleId: parseInt(vehicleId),
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      speed: speed ? speed.toString() : '0',
      timestamp: new Date(),
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/telematics/vehicle/:id/latest — latest ping for a vehicle
router.get('/vehicle/:id/latest', authenticateToken, async (req, res) => {
  try {
    const latest = await db.query.telematics.findFirst({
      where: eq(telematics.vehicleId, parseInt(req.params.id)),
      orderBy: [desc(telematics.timestamp)],
    });
    res.json(latest || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
