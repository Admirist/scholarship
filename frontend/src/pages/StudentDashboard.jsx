import { useEffect, useState } from 'react';
import api from '../services/api';
import ApplicationForm from '../components/ApplicationForm';
import StatusBadge from '../components/StatusBadge';

const StudentDashboard = () => {
    const [application, setApplication] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isResubmitting, setIsResubmitting] = useState(false);

    const [withdrawAmount, setWithdrawAmount] = useState('');

    const handleWithdraw = async () => {
        if (!withdrawAmount || isNaN(withdrawAmount) || Number(withdrawAmount) <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        try {
            await api.post('/student/withdraw', { amount: withdrawAmount });
            alert('Funds Withdrawn Successfully!');
            setWithdrawAmount(''); // Clear input
            fetchStatus();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Withdrawal Failed');
        }
    };

    const fetchStatus = async () => {
        try {
            const { data } = await api.get('/student/status');
            setApplication(data.application);
            setDocuments(data.documents);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    if (loading) return <div>Loading...</div>;

    if (isResubmitting) {
        return (
            <div className="container mx-auto p-8">
                <button onClick={() => setIsResubmitting(false)} className="mb-4 text-blue-600 hover:underline">&larr; Back to Dashboard</button>
                <ApplicationForm
                    initialData={application.profile}
                    isResubmission={true}
                    onSuccess={() => {
                        setIsResubmitting(false);
                        fetchStatus();
                    }}
                />
            </div>
        );
    }

    if (!application) {
        return (
            <div className="container mx-auto p-8">
                <h1 className="text-3xl font-bold mb-6">Student Dashboard</h1>
                <ApplicationForm onSuccess={fetchStatus} />
            </div>
        );
    }

    return (
        <div className="bg-scholarship container mx-auto p-8">
            <h1 className="text-3xl font-bold mb-6 text-indigo-900">Student Dashboard</h1>

            <div className="bg-white p-6 rounded shadow-md mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Application Status</h2>
                    <StatusBadge status={application.currentStatus} />
                </div>
                <p><strong>Application ID:</strong> {application._id}</p>
                <p><strong>Verification Stage:</strong> {application.verificationStage}</p>
                <p><strong>Submitted On:</strong> {new Date(application.createdAt).toLocaleString()}</p>
                {application.currentStatus === 'Approved' && (
                    <>
                        <p className="mt-2"><strong>Current Status:</strong> <span className="text-green-600 font-bold">{application.currentStatus}</span></p>
                        {application.approvedAt && <p><strong>Approved On:</strong> {new Date(application.approvedAt).toLocaleString()}</p>}
                    </>
                )}
                {application.currentStatus === 'Approved' && (
                    <div className="mt-4 border-t pt-4">
                        <div className="mb-4">
                            <p className="text-lg font-bold text-gray-700">Total Scholarship: ₹{application.scholarshipAmount}</p>
                            <p className="text-xl font-bold text-green-700">Available Balance: ₹{application.scholarshipAmount - (application.withdrawnAmount || 0)}</p>
                            <p className="text-sm text-gray-500">Already Withdrawn: ₹{application.withdrawnAmount || 0}</p>
                            <div className="mt-2">
                                <span className={`px-2 py-1 rounded text-sm font-bold ${application.withdrawalStatus === 'Partially Withdrawn' ? 'bg-yellow-200 text-yellow-800' :
                                    application.withdrawalStatus === 'Fully Withdrawn' ? 'bg-green-200 text-green-800' :
                                        'bg-gray-200 text-gray-800'
                                    }`}>
                                    Withdrawal Status: {application.withdrawalStatus}
                                </span>
                            </div>
                        </div>

                        <p className="text-sm text-gray-600 mb-2">Crediting to Account: <strong>{application.profile?.financialDetails?.bankAccountNo || 'N/A'}</strong></p>

                        {(application.withdrawalStatus === 'Available' || application.withdrawalStatus === 'Partially Withdrawn') ? (
                            <div className="mt-4">
                                <input
                                    type="number"
                                    placeholder="Enter Amount to Withdraw"
                                    value={withdrawAmount}
                                    onChange={(e) => setWithdrawAmount(e.target.value)}
                                    className="border p-2 rounded mr-2 w-64"
                                />
                                <button
                                    onClick={handleWithdraw}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
                                >
                                    Withdraw Funds
                                </button>
                            </div>
                        ) : application.withdrawalStatus === 'Fully Withdrawn' ? (
                            <div className="flex items-center text-green-700 bg-green-50 p-3 rounded border border-green-200">
                                <span className="text-xl mr-2">✓</span>
                                <div>
                                    <p className="font-bold">All Funds Withdrawn</p>
                                    <p className="text-xs">You have fully utilized your scholarship.</p>
                                </div>
                            </div>
                        ) : null}
                    </div>
                )}
            </div>

            <div className="bg-white p-6 rounded shadow-md">
                <h2 className="text-xl font-bold mb-4">Uploaded Documents</h2>
                <div className="grid gap-4">
                    {documents.map(doc => (
                        <div key={doc._id} className="border p-4 rounded flex justify-between items-center">
                            <div>
                                <p className="font-semibold">{doc.documentType}</p>
                                <a href={`http://localhost:5000${doc.fileUrl}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline text-sm">View File</a>
                            </div>
                            <div className="text-right">
                                <span className={`text-sm font-bold ${doc.verificationStatus === 'Approved' ? 'text-green-600' : doc.verificationStatus === 'Rejected' ? 'text-red-600' : 'text-gray-600'}`}>
                                    {doc.verificationStatus}
                                </span>
                                {doc.remarks && <p className="text-sm text-red-500 mt-1">Remark: {doc.remarks}</p>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {application.currentStatus === 'Query Raised' && (
                <div className="bg-orange-100 p-6 rounded shadow-md mt-6 border-l-4 border-orange-500">
                    <h2 className="text-lg font-bold text-orange-700">Action Required: Query Raised</h2>
                    <p className="mb-4">The verifier has raised a query. Please check remarks and resubmit documents if necessary.</p>
                    {/* Placeholder for query response UI */}
                    <button
                        onClick={() => setIsResubmitting(true)}
                        className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition"
                    >
                        Respond to Query
                    </button>
                    <p className="text-sm text-gray-500 mt-2">Implementation Note: This button would open a form to update specific fields/files.</p>
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
