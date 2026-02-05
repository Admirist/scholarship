const express = require('express');
const {
    getAdminApplications,
    getAllApplications,
    approveApplication,
    rejectApplication
} = require('../controllers/adminController');
const { raiseQuery, getApplicationById } = require('../controllers/verifierController'); // Reuse logic
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/applications', protect, authorize('Admin'), getAdminApplications);
router.get('/all-applications', protect, authorize('Admin'), getAllApplications);
router.get('/application/:id', protect, authorize('Admin'), getApplicationById); // Reuse
router.put('/application/:id/approve', protect, authorize('Admin'), approveApplication);
router.put('/application/:id/reject', protect, authorize('Admin'), rejectApplication);
router.post('/query', protect, authorize('Admin'), raiseQuery); // Reuse

module.exports = router;
