const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicle.controller');
const { authenticateToken, authorizeRole, optionalAuth } = require('../middleware/auth.middleware');

router.get('/', optionalAuth, vehicleController.getAllVehicles);
router.get('/categories', vehicleController.getAllCategories);
router.get('/:id', optionalAuth, vehicleController.getVehicleById);
router.post('/', authenticateToken, authorizeRole(['ADMIN', 'HR']), vehicleController.createVehicle);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN', 'HR']), vehicleController.updateVehicle);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), vehicleController.deleteVehicle);
router.patch('/:id/status', authenticateToken, authorizeRole(['ADMIN', 'HR']), vehicleController.updateStatus);

module.exports = router;
