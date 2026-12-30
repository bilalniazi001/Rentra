const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

// ── Static routes MUST come before /:id ───────────────────────
// Driver-specific routes
router.get('/my-trips', authenticateToken, authorizeRole(['DRIVER']), bookingController.getDriverBookings);

// ── General routes ─────────────────────────────────────────────
router.get('/', authenticateToken, bookingController.getAllBookings);
router.post('/', authenticateToken, bookingController.createBooking);

// ── Dynamic :id routes ─────────────────────────────────────────
router.get('/:id', authenticateToken, bookingController.getBookingById);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.updateBooking);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.deleteBooking);

// Status transitions
router.patch('/:id/activate', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.activateBooking);
router.patch('/:id/complete', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.completeBooking);
router.patch('/:id/cancel', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.cancelBooking);
router.patch('/:id/trip-status', authenticateToken, authorizeRole(['DRIVER']), bookingController.updateTripStatus);

// Customer self-service
router.patch('/:id/customer-cancel', authenticateToken, bookingController.customerCancelBooking);
router.patch('/:id/reschedule', authenticateToken, bookingController.rescheduleBooking);

// Driver assignment
router.patch('/:id/assign-driver', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.assignDriver);

// Payments
router.post('/:id/payments', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.recordPayment);
router.get('/:id/payments', authenticateToken, bookingController.getBookingPayments);

// Phase 14 — Live tracking
router.get('/:id/tracking', authenticateToken, bookingController.getBookingTracking);

module.exports = router;
