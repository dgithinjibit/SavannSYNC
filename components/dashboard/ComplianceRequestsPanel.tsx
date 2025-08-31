import React, { useState, useEffect } from 'react';
import { getComplianceRequests } from '../../services/api';
import type { ComplianceRequest, User } from '../../types';
import ComplianceReviewModal from './ComplianceReviewModal';

interface ComplianceRequestsPanelProps {
    user: User;
}

const ComplianceRequestsPanel: React.FC<ComplianceRequestsPanelProps> = ({ user }) => {
    const [requests, setRequests] = useState<ComplianceRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState<ComplianceRequest | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchRequests = () => {
        setLoading(true);
        getComplianceRequests()
            .then(setRequests)
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleReviewClick = (request: ComplianceRequest) => {
        setSelectedRequest(request);
        setIsModalOpen(true);
    };
    
    const handleApprovalSuccess = () => {
        // Refresh the list after an item is approved
        fetchRequests();
    };

    return (
        <>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">Pending Compliance Requests</h2>
                {loading && <p>Loading requests...</p>}
                {!loading && requests.length === 0 && (
                    <p className="text-gray-500">No pending requests at this time.</p>
                )}
                {!loading && requests.length > 0 && (
                    <ul className="divide-y divide-gray-200">
                        {requests.map(req => (
                            <li key={req.id} className="py-3 flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-gray-800">{req.schoolName}</p>
                                    <p className="text-sm text-gray-500">
                                        Requested on: {new Date(req.requestTimestamp).toLocaleDateString()}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleReviewClick(req)}
                                    className="px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20"
                                >
                                    Review
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <ComplianceReviewModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onApproved={handleApprovalSuccess}
                request={selectedRequest}
                user={user}
            />
        </>
    );
};

export default ComplianceRequestsPanel;
