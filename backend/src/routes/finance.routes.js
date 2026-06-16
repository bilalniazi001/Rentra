const express = require('express');
const router = express.Router();
const financeController = require('../controllers/finance.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

router.get('/stats', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.getStats);
router.get('/balance', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.getBalance);
router.get('/ledger', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.getLedger);
router.post('/transactions', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.createTransaction);
router.post('/expense', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.recordExpense);
router.post('/payouts/pay', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.paySalary);
router.post('/payouts/process', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.processPayouts);
router.get('/settlements', authenticateToken, financeController.getSettlements);
router.get('/bookings/:id/invoice', authenticateToken, financeController.getInvoice);

// Reports
// Reports & Ledgers
router.get('/trial-balance', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.getTrialBalance);
router.get('/income-statement', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.getIncomeStatement);
router.get('/balance-sheet', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.getBalanceSheet);
router.get('/customer-history', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.getCustomerTransactions);
router.get('/customer-pendings', authenticateToken, authorizeRole(['ADMIN', 'HR']), financeController.getCustomerPendings);

module.exports = router;
