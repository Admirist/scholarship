const ScholarshipApplication = require('../models/ScholarshipApplication');
const Document = require('../models/Document');
const QueryLog = require('../models/QueryLog');

// @desc    Get applications for verification
// @route   GET /api/verifier/applications
// @access  Private (Verifier)
const getApplications = async (req, res) => {
    try {
        const applications = await ScholarshipApplication.find({
            verificationStage: 'Verifier',
            currentStatus: { $in: ['Submitted', 'Resubmitted', 'Under Verification', 'Query Raised'] }
        })
            .populate('student', 'name email')
            .populate('profile'); // Populate profile details

        res.json(applications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single application details for review
// @route   GET /api/verifier/application/:id
// @access  Private (Verifier)
const getApplicationById = async (req, res) => {
    try {
        const application = await ScholarshipApplication.findById(req.params.id)
            .populate('student', 'name email')
            .populate('profile');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        const documents = await Document.find({ applicationId: application._id });
        const queries = await QueryLog.find({ applicationId: application._id }).populate('raisedBy', 'name role');

        res.json({ application, documents, queries });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Verify a document
// @route   PUT /api/verifier/document/:id/verify
// @access  Private (Verifier)
const verifyDocument = async (req, res) => {
    const { status, remarks } = req.body; // status: 'Approved' or 'Rejected'

    try {
        const document = await Document.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }

        document.verificationStatus = status;
        document.remarks = remarks || document.remarks;
        await document.save();

        res.json(document);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Raise a query
// @route   POST /api/verifier/query
// @access  Private (Verifier)
const raiseQuery = async (req, res) => {
    const { applicationId, fieldName, queryMessage } = req.body;

    try {
        const application = await ScholarshipApplication.findById(applicationId);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // Create Query Log
        const query = await QueryLog.create({
            applicationId,
            raisedBy: req.user._id,
            fieldName,
            queryMessage,
            status: 'Open'
        });

        // Update Application Status
        application.currentStatus = 'Query Raised';
        await application.save();

        res.status(201).json(query);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Forward to Admin
// @route   PUT /api/verifier/application/:id/forward
// @access  Private (Verifier)
const forwardToAdmin = async (req, res) => {
    try {
        const application = await ScholarshipApplication.findById(req.params.id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // Check if all docs/fields are clear or verified (logic can be added)
        // For now, allow forward
        application.verificationStage = 'Admin';
        application.currentStatus = 'Under Verification';
        await application.save();

        res.json({ message: 'Application forwarded to Admin', application });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getApplications,
    getApplicationById,
    verifyDocument,
    raiseQuery,
    forwardToAdmin
};
