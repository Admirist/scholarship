import { useEffect, useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

const VerifierDashboard = () => {
    const [applications, setApplications] = useState([]);
    const [selectedApp, setSelectedApp] = useState(null);
    const [loading, setLoading] = useState(true);

    // Query State
    const [queryData, setQueryData] = useState({ fieldName: '', queryMessage: '' });

    const fetchApplications = async () => {
        try {
            const { data } = await api.get('/verifier/applications');
            setApplications(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAppDetails = async (id) => {
        try {
            const { data } = await api.get(`/verifier/application/${id}`);
            setSelectedApp(data); // data includes { application, documents, queries }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleVerifyDoc = async (docId, status) => {
        try {
            await api.put(`/verifier/document/${docId}/verify`, { status });
            // Refresh details
            fetchAppDetails(selectedApp.application._id);
        } catch (error) {
            console.error(error);
            alert('Action Failed');
        }
    };

    const handleRaiseQuery = async () => {
        try {
            await api.post('/verifier/query', {
                applicationId: selectedApp.application._id,
                fieldName: queryData.fieldName,
                queryMessage: queryData.queryMessage
            });
            alert('Query Raised');
            setQueryData({ fieldName: '', queryMessage: '' });
            fetchAppDetails(selectedApp.application._id);
        } catch (error) {
            console.error(error);
            alert('Failed to raise query');
        }
    };

    const handleForward = async () => {
        try {
            await api.put(`/verifier/application/${selectedApp.application._id}/forward`);
            alert('Application Forwarded to Admin');
            setSelectedApp(null);
            fetchApplications();
        } catch (error) {
            console.error(error);
            alert('Failed to forward');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="bg-scholarship container mx-auto p-8">
            <h1 className="text-3xl font-bold mb-6">Verifier Dashboard</h1>

            {!selectedApp ? (
                <div className="bg-white p-6 rounded shadow-md">
                    <h2 className="text-xl font-bold mb-4">Assigned Applications</h2>
                    {applications.length === 0 ? <p>No applications pending verification.</p> : (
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
                            <h2 className="text-2xl font-bold">Review Application</h2>
                            <p className="text-gray-600">Student: {selectedApp.application.student?.name}</p>
                        </div>
                        <div className="space-x-2">
                            <button onClick={handleForward} className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700">
                                Forward to Admin
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-6">
                        <div className="border p-4 rounded">
                            <h3 className="font-bold mb-2">Personal Details</h3>
                            <pre className="whitespace-pre-wrap text-sm">{JSON.stringify(selectedApp.application.profile?.personalDetails, null, 2)}</pre>
                        </div>
                        <div className="border p-4 rounded">
                            <h3 className="font-bold mb-2">Documents</h3>
                            <div className="space-y-4">
                                {selectedApp.documents.map(doc => (
                                    <div key={doc._id} className="flex justify-between items-center border-b pb-2">
                                        <div>
                                            <span className="font-semibold">{doc.documentType}</span>
                                            <br />
                                            <a href={`http://localhost:5000${doc.fileUrl}`} target="_blank" className="text-blue-500 text-sm">View</a>
                                        </div>
                                        <div className="space-x-2">
                                            {doc.verificationStatus === 'Pending' ? (
                                                <>
                                                    <button onClick={() => handleVerifyDoc(doc._id, 'Approved')} className="text-green-500 hover:underline">Approve</button>
                                                    <button onClick={() => handleVerifyDoc(doc._id, 'Rejected')} className="text-red-500 hover:underline">Reject</button>
                                                </>
                                            ) : (
                                                <span className={`font-bold ${doc.verificationStatus === 'Approved' ? 'text-green-600' : 'text-red-600'}`}>
                                                    {doc.verificationStatus}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="border-t pt-6">
                        <h3 className="font-bold mb-4">Raise Query</h3>
                        <div className="flex gap-4 mb-4">
                            <input
                                placeholder="Field Name / Document Name"
                                className="border p-2 w-1/3 rounded"
                                value={queryData.fieldName}
                                onChange={(e) => setQueryData({ ...queryData, fieldName: e.target.value })}
                            />
                            <input
                                placeholder="Query Message (e.g., Image blurred)"
                                className="border p-2 w-full rounded"
                                value={queryData.queryMessage}
                                onChange={(e) => setQueryData({ ...queryData, queryMessage: e.target.value })}
                            />
                            <button onClick={handleRaiseQuery} className="bg-orange-500 text-white px-4 py-2 rounded shrink-0">
                                Raise Query
                            </button>
                        </div>

                        {selectedApp.queries?.length > 0 && (
                            <div className="bg-gray-50 p-4 rounded">
                                <h4 className="font-semibold mb-2">Query History</h4>
                                <ul className="list-disc pl-5">
                                    {selectedApp.queries.map(q => (
                                        <li key={q._id} className="text-sm mb-1">
                                            <span className="font-bold">{q.fieldName}:</span> {q.queryMessage}
                                            <span className="text-gray-500 ml-2">({q.status})</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default VerifierDashboard;
