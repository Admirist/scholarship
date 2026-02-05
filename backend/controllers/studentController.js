const ScholarshipApplication = require('../models/ScholarshipApplication');
const StudentProfile = require('../models/StudentProfile');
const Document = require('../models/Document');

// @desc    Submit scholarship application
// @route   POST /api/student/submit
// @access  Private (Student)
const submitApplication = async (req, res) => {
    try {
        const { personalDetails, academicDetails, financialDetails } = req.body;

        // Parse JSON strings if they come as strings (due to FormData)
        const pDetails = typeof personalDetails === 'string' ? JSON.parse(personalDetails) : personalDetails;
        const aDetails = typeof academicDetails === 'string' ? JSON.parse(academicDetails) : academicDetails;
        const fDetails = typeof financialDetails === 'string' ? JSON.parse(financialDetails) : financialDetails;

        // Check if application already exists
        const existingApp = await ScholarshipApplication.findOne({ student: req.user._id });
        if (existingApp) {
            return res.status(400).json({ message: 'Application already submitted' });
        }

        // Create Profile
        const profile = await StudentProfile.create({
            user: req.user._id,
            personalDetails: pDetails,
            academicDetails: aDetails,
            financialDetails: fDetails
        });

        // Create Application
        const application = await ScholarshipApplication.create({
            student: req.user._id,
            profile: profile._id,
            currentStatus: 'Submitted',
            verificationStage: 'Verifier'
        });

        // Handle Documents
        if (req.files && req.files.length > 0) {
            const documentPromises = req.files.map(file => {
                // Determine document type logic or assume passed in body (simplified for now: mapping by fieldname or index)
                // For better file mapping, frontend should append 'documentType' for each file, but in array upload it's tricky.
                // Converting to map by originalname or specific fields is better. 
                // Assumption: Frontend sends specific field names or we map broadly.

                // Better approach: req.files is array. match with req.body.documentTypes 
                // But simplified: Let's assume files are named by their type in form-data? 
                // No, 'upload.any()' or fields. 
                // Let's use metadata in body or assume filename contains type? No.

                // Solution: We will trust the file.fieldname if used with upload.fields(), or use a body mapper.
                // Let's rely on body.documentTypes array matching indices, OR just store generic documents for now.
                // Ideally: FormData 'documents' is array, 'documentTypes' is array of strings.

                return Document.create({
                    applicationId: application._id,
                    documentType: 'General Document', // Placeholder, needs logic
                    fileUrl: `/uploads/${file.filename}`,
                    verificationStatus: 'Pending'
                });
            });
            await Promise.all(documentPromises);
        }

        res.status(201).json(application);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get application status
// @route   GET /api/student/status
// @access  Private (Student)
const getApplicationStatus = async (req, res) => {
    try {
        const application = await ScholarshipApplication.findOne({ student: req.user._id })
            .populate('profile')
            .populate('student', 'name email');

        if (application) {
            const documents = await Document.find({ applicationId: application._id });
            res.json({ application, documents });
        } else {
            res.status(404).json({ message: 'Application not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Resubmit scholarship application (Respond to Query)
// @route   POST /api/student/resubmit
// @access  Private (Student)
const resubmitApplication = async (req, res) => {
    try {
        const { personalDetails, academicDetails, financialDetails } = req.body;

        const application = await ScholarshipApplication.findOne({ student: req.user._id });
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // Update Profile
        const pDetails = typeof personalDetails === 'string' ? JSON.parse(personalDetails) : personalDetails;
        const aDetails = typeof academicDetails === 'string' ? JSON.parse(academicDetails) : academicDetails;
        const fDetails = typeof financialDetails === 'string' ? JSON.parse(financialDetails) : financialDetails;

        await StudentProfile.findByIdAndUpdate(application.profile, {
            personalDetails: pDetails,
            academicDetails: aDetails,
            financialDetails: fDetails
        });

        // Update Application Status
        application.currentStatus = 'Resubmitted';
        application.verificationStage = 'Verifier';
        await application.save();

        // Handle New Documents
        if (req.files && req.files.length > 0) {
            const documentPromises = req.files.map(file => {
                return Document.create({
                    applicationId: application._id,
                    documentType: 'General Document', // In a real app, map this dynamically
                    fileUrl: `/uploads/${file.filename}`,
                    verificationStatus: 'Pending'
                });
            });
            await Promise.all(documentPromises);
        }

        res.status(200).json(application);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const withdrawFunds = async (req, res) => {
    try {
        const { amount } = req.body;
        const withdrawalAmount = Number(amount);

        const application = await ScholarshipApplication.findOne({ student: req.user._id });
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (application.withdrawalStatus === 'Not Available' || application.withdrawalStatus === 'Fully Withdrawn') {
            return res.status(400).json({ message: 'Funds not available for withdrawal' });
        }

        const availableBalance = application.scholarshipAmount - (application.withdrawnAmount || 0);

        if (withdrawalAmount > availableBalance) {
            return res.status(400).json({ message: `Insufficient funds. Available: ${availableBalance}` });
        }

        application.withdrawnAmount = (application.withdrawnAmount || 0) + withdrawalAmount;

        if (application.withdrawnAmount >= application.scholarshipAmount) {
            application.withdrawalStatus = 'Fully Withdrawn';
        } else {
            application.withdrawalStatus = 'Partially Withdrawn';
        }

        await application.save();

        res.json({ message: `Successfully withdrawn ₹${withdrawalAmount}`, application });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    submitApplication,
    getApplicationStatus,
    resubmitApplication,
    withdrawFunds
};
