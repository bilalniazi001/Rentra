const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

router.get('/', authenticateToken, bookingController.getAllBookings);
router.get('/:id', authenticateToken, bookingController.getBookingById);
router.post('/', authenticateToken, bookingController.createBooking);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN']), bookingController.updateBooking);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), bookingController.deleteBooking);
router.patch('/:id/complete', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.completeBooking);
router.patch('/:id/assign-driver', authenticateToken, authorizeRole(['ADMIN', 'HR']), bookingController.assignDriver);

module.exports = router;
