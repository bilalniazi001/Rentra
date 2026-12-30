const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driver.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

// Driver online/offline toggle
router.patch('/status', authenticateToken, authorizeRole(['DRIVER']), driverController.toggleOnlineStatus);

// Driver earnings
router.get('/earnings', authenticateToken, authorizeRole(['DRIVER']), driverController.getEarnings);
router.get('/earnings/summary', authenticateToken, authorizeRole(['DRIVER']), driverController.getEarningsSummary);

// Payout request
router.post('/payout-request', authenticateToken, authorizeRole(['DRIVER']), driverController.requestPayout);
router.get('/payout-requests', authenticateToken, authorizeRole(['DRIVER']), driverController.getPayoutRequests);

// Admin — list online drivers
router.get('/online', authenticateToken, authorizeRole(['ADMIN', 'HR']), driverController.getOnlineDrivers);

// Accept/Reject trip assignment
router.patch('/trips/:bookingId/respond', authenticateToken, authorizeRole(['DRIVER']), driverController.respondToTrip);

module.exports = router;
