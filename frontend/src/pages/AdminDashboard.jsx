import { useEffect, useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

const AdminDashboard = () => {
    const [applications, setApplications] = useState([]);
    const [selectedApp, setSelectedApp] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchApplications = async () => {
        try {
            const { data } = await api.get('/admin/applications');
            setApplications(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAppDetails = async (id) => {
        try {
            const { data } = await api.get(`/admin/application/${id}`);
            setSelectedApp(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleApprove = async () => {
        const amount = prompt('Enter Scholarship Amount (e.g., 50000):');
        if (!amount) return;

        try {
            await api.put(`/admin/application/${selectedApp.application._id}/approve`, { amount: Number(amount) });
            alert('Application Approved with Amount: ₹' + amount);
            setSelectedApp(null);
            fetchApplications();
        } catch (error) {
            console.error(error);
            alert('Action Failed');
        }
    };

    const handleReject = async () => {
        const reason = prompt('Enter rejection reason:');
        if (!reason) return;
        try {
            await api.put(`/admin/application/${selectedApp.application._id}/reject`, { reason });
            alert('Application Rejected');
            setSelectedApp(null);
            fetchApplications();
        } catch (error) {
            console.error(error);
            alert('Action Failed');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="bg-scholarship container mx-auto p-8">
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

            {!selectedApp ? (
                <div className="bg-white p-6 rounded shadow-md">
                    <h2 className="text-xl font-bold mb-4">Pending Approvals</h2>
                    {applications.length === 0 ? <p>No applications pending approval.</p> : (
                        <table className="min-w-full text-left">
                            <thead>
                                <tr className="border-b">
                                    <th className="p-2">Application ID</th>
                                    <th className="p-2">Student Name</th>
                                    <th className="p-2">Status</th>
                                    <th className="p-2">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.map(app => (
                                    <tr key={app._id} className="border-b hover:bg-gray-50">
                                        <td className="p-2">{app._id}</td>
                                        <td className="p-2">{app.student?.name}</td>
                                        <td className="p-2"><StatusBadge status={app.currentStatus} /></td>
                                        <td className="p-2">
                                            <button
                                                onClick={() => fetchAppDetails(app._id)}
                                                className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                                            >
                                                Review
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            ) : (
                <div className="bg-white p-6 rounded shadow-md">
                    <button onClick={() => setSelectedApp(null)} className="mb-4 text-blue-500 underline">&larr; Back to List</button>

                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-2xl font-bold">Final Review</h2>
                            <p className="text-gray-600">Student: {selectedApp.application.student?.name}</p>
                        </div>
                        <div className="space-x-2">
                            <button onClick={handleApprove} className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700">
                                Final Approve
                            </button>
                            <button onClick={handleReject} className="bg-red-600 text-white px-4 py-2 rounded shadow hover:bg-red-700">
                                Reject Application
                            </button>
                        </div>
                    </div>

                    <div className="border p-4 rounded mb-6">
                        <h3 className="font-bold mb-2">Application Details</h3>
                        <p><strong>Status:</strong> {selectedApp.application.currentStatus}</p>
                        <p><strong>Verified By:</strong> Verifier (Passed)</p>
                        {/* Display simplified view */}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
