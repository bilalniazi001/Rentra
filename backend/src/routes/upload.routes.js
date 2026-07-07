const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Single image upload (vehicle, profile, etc.)
router.post(
  '/image',
  authenticateToken,
  uploadController.uploadSingle('file'),
  uploadController.handleUploadError,
  uploadController.handleUpload
);

// Multiple files upload (CNIC front + back)
router.post(
  '/documents',
  authenticateToken,
  uploadController.uploadMultiple('files', 5),
  uploadController.handleUploadError,
  uploadController.handleUpload
);

module.exports = router;
