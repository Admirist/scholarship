const ScholarshipApplication = require('../models/ScholarshipApplication');
const QueryLog = require('../models/QueryLog');
const Document = require('../models/Document');

// @desc    Get applications for admin approval
// @route   GET /api/admin/applications
// @access  Private (Admin)
const getAdminApplications = async (req, res) => {
    try {
        const applications = await ScholarshipApplication.find({
            verificationStage: 'Admin',
            currentStatus: { $in: ['Under Verification', 'Query Raised', 'Resubmitted'] }
        })
            .populate('student', 'name email')
            .populate('profile');

        res.json(applications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all applications (Overview)
// @route   GET /api/admin/all-applications
// @access  Private (Admin)
const getAllApplications = async (req, res) => {
    try {
        const applications = await ScholarshipApplication.find({})
            .populate('student', 'name email');
        res.json(applications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Approve Application
// @route   PUT /api/admin/application/:id/approve
// @access  Private (Admin)
const approveApplication = async (req, res) => {
    try {
        const application = await ScholarshipApplication.findById(req.params.id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        const { amount } = req.body;

        application.currentStatus = 'Approved';
        application.scholarshipAmount = amount || 0;
        application.withdrawalStatus = 'Available';
        application.approvedAt = new Date();
        await application.save();

        res.json({ message: 'Application Approved', application });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Reject Application
// @route   PUT /api/admin/application/:id/reject
// @access  Private (Admin)
const rejectApplication = async (req, res) => {
    const { reason } = req.body;
    try {
        const application = await ScholarshipApplication.findById(req.params.id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        application.currentStatus = 'Rejected';
        // Optionally save reason in QueryLog or separate RejectionLog
        // For now, let's create a resolved query log as a record of rejection
        await QueryLog.create({
            applicationId: application._id,
            raisedBy: req.user._id,
            fieldName: 'Overall Application',
            queryMessage: `Application Rejected: ${reason}`,
            status: 'Resolved'
        });

        await application.save();

        res.json({ message: 'Application Rejected', application });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getAdminApplications,
    getAllApplications,
    approveApplication,
    rejectApplication
};
