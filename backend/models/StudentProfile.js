const mongoose = require('mongoose');

const studentProfileSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    personalDetails: {
        fatherName: String,
        dob: Date,
        address: String,
        phone: String
    },
    academicDetails: {
        instituteName: String,
        course: String,
        year: String,
        cgpa: String
    },
    financialDetails: {
        annualIncome: Number,
        bankAccountNo: String,
        ifscCode: String
    }
}, {
    timestamps: true
});

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
module.exports = StudentProfile;
