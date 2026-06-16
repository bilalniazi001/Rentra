const express = require('express');
const router = express.Router();
const notifController = require('../controllers/notification.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

router.get('/', authenticateToken, notifController.getMyNotifications);
router.patch('/:id/read', authenticateToken, notifController.markRead);
router.patch('/read-all', authenticateToken, notifController.markAllRead);

module.exports = router;
