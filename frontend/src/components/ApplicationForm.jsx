import { useState } from 'react';
import api from '../services/api';

const ApplicationForm = ({ onSuccess, initialData = null, isResubmission = false }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        personalDetails: initialData?.personalDetails || { fatherName: '', dob: '', address: '', phone: '' },
        academicDetails: initialData?.academicDetails || { instituteName: '', course: '', year: '', cgpa: '' },
        financialDetails: initialData?.financialDetails || { annualIncome: '', bankAccountNo: '', ifscCode: '' }
    });
    const [files, setFiles] = useState([]);

    const handleChange = (section, e) => {
        setFormData({
            ...formData,
            [section]: { ...formData[section], [e.target.name]: e.target.value }
        });
    };

    const handleFileChange = (e) => {
        setFiles(e.target.files);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('personalDetails', JSON.stringify(formData.personalDetails));
        data.append('academicDetails', JSON.stringify(formData.academicDetails));
        data.append('financialDetails', JSON.stringify(formData.financialDetails));

        for (let i = 0; i < files.length; i++) {
            data.append('documents', files[i]);
        }

        try {
            const endpoint = isResubmission ? '/student/resubmit' : '/student/submit';
            await api.post(endpoint, data);
            onSuccess();
        } catch (error) {
            console.error(error);
            alert('Submission Failed');
        }
    };

    return (
        <div className="bg-white p-6 rounded shadow-md">
            <h2 className="text-xl font-bold mb-4">{isResubmission ? 'Edit & Resubmit Application' : 'Scholarship Application'}</h2>
            <form onSubmit={handleSubmit}>
                {/* Simplified Steps or Sections */}
                <div className="mb-4">
                    <h3 className="font-semibold">Personal Details</h3>
                    <input name="fatherName" value={formData.personalDetails.fatherName} placeholder="Father Name" onChange={(e) => handleChange('personalDetails', e)} className="border p-2 m-1 w-full" required />
                    <input name="address" value={formData.personalDetails.address} placeholder="Address" onChange={(e) => handleChange('personalDetails', e)} className="border p-2 m-1 w-full" required />
                    <input name="phone" value={formData.personalDetails.phone} placeholder="Phone" onChange={(e) => handleChange('personalDetails', e)} className="border p-2 m-1 w-full" required />
                </div>

                <div className="mb-4">
                    <h3 className="font-semibold">Academic Details</h3>
                    <input name="instituteName" value={formData.academicDetails.instituteName} placeholder="Institute" onChange={(e) => handleChange('academicDetails', e)} className="border p-2 m-1 w-full" required />
                    <input name="course" value={formData.academicDetails.course} placeholder="Course" onChange={(e) => handleChange('academicDetails', e)} className="border p-2 m-1 w-full" required />
                </div>

                <div className="mb-4">
                    <h3 className="font-semibold">Financial Details</h3>
                    <input name="annualIncome" value={formData.financialDetails.annualIncome} placeholder="Annual Income" onChange={(e) => handleChange('financialDetails', e)} className="border p-2 m-1 w-full" required />
                    <input name="bankAccountNo" value={formData.financialDetails.bankAccountNo} placeholder="Bank Account No" onChange={(e) => handleChange('financialDetails', e)} className="border p-2 m-1 w-full" required />
                </div>

                <div className="mb-4">
                    <h3 className="font-semibold">Upload Documents</h3>
                    <input type="file" multiple onChange={handleFileChange} className="border p-2 w-full" required={!isResubmission} />
                    <p className="text-sm text-gray-500">Upload all required docs (Aadhar, Income cert, etc.)</p>
                </div>

                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                    {isResubmission ? 'Resubmit Application' : 'Submit Application'}
                </button>
            </form>
        </div>
    );
};

export default ApplicationForm;
