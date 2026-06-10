const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenance.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

router.get('/', authenticateToken, maintenanceController.getAllMaintenance);
router.get('/status', authenticateToken, maintenanceController.getMaintenanceStatus);
router.post('/', authenticateToken, maintenanceController.createMaintenance);
router.put('/:id', authenticateToken, maintenanceController.updateMaintenance);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), maintenanceController.deleteMaintenance);

module.exports = router;
