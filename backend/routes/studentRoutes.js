const express = require('express');
const { submitApplication, getApplicationStatus, resubmitApplication, withdrawFunds } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../utils/uploadFile');

const router = express.Router();

router.post('/submit', protect, authorize('Student'), upload.array('documents'), submitApplication);
router.post('/resubmit', protect, authorize('Student'), upload.array('documents'), resubmitApplication);
router.get('/status', protect, authorize('Student'), getApplicationStatus);
router.post('/withdraw', protect, authorize('Student'), withdrawFunds);

module.exports = router;
