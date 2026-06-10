const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicle.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

router.get('/', vehicleController.getAllVehicles);
router.get('/categories', vehicleController.getAllCategories);
router.get('/:id', vehicleController.getVehicleById);
router.post('/', authenticateToken, authorizeRole(['ADMIN']), vehicleController.createVehicle);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN']), vehicleController.updateVehicle);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), vehicleController.deleteVehicle);
router.patch('/:id/status', authenticateToken, authorizeRole(['ADMIN']), vehicleController.updateStatus);

module.exports = router;
