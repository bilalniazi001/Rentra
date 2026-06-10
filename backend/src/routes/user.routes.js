const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

router.get('/', authenticateToken, authorizeRole(['ADMIN']), userController.getAllUsers);
router.get('/employees', authenticateToken, authorizeRole(['ADMIN']), userController.getEmployees);
router.get('/owners', authenticateToken, authorizeRole(['ADMIN']), userController.getOwners);
router.get('/customers', authenticateToken, authorizeRole(['ADMIN']), userController.getCustomers);
router.post('/', authenticateToken, authorizeRole(['ADMIN']), userController.createUser);
router.get('/:id', authenticateToken, userController.getUserById);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN']), userController.updateUser);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), userController.deleteUser);

module.exports = router;
