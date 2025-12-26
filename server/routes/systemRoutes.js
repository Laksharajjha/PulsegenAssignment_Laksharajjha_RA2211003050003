const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getStorageStats } = require('../controllers/systemController');

// Protected route - any logged in user can see system stats (or restrict to admin if preferred)
// For this demo, all users see the "shared" storage quota.
router.get('/storage', protect, getStorageStats);

module.exports = router;
