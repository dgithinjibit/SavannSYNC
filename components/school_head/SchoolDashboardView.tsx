import React, { useState, useEffect } from 'react';
import { getSchoolById, createComplianceRequest, hasPendingRequest } from '../../services/api';
import type { School, User } from '../../types';
import { ComplianceStatus, UserRole } from '../../types';
import AiInsightsPanel from '../dashboard/AiInsightsPanel';
import Toast from '../common/Toast';
import { SchoolIcon, UserIcon, SparklesIcon, AlertIcon, AcademicCapIcon } from '../icons';

const getComplianceBadgeColor = (status: ComplianceStatus) => {
    switch (status) {
      case ComplianceStatus.Compliant: return 'bg-success text-white';
      case ComplianceStatus.NonCompliant: return 'bg-danger text-white';
      case ComplianceStatus.Pending: return 'bg-warning text-gray-800';
      default: return 'bg-gray-400 text-white';
    }
};

const MetricCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
      <div className="bg-primary-light p-3 rounded-full text-white">
        {icon}
      </div>
      <div className="ml-4">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
);

const SchoolDashboardView: React.FC<{ user: Extract<User, { role: UserRole.SchoolHead }> }> = ({ user }) => {
    const [school, setSchool] = useState<School | null>(null);
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState<{ title: string; message: string } | null>(null);
    const [requestStatus, setRequestStatus] = useState<'idle' | 'pending' | 'submitted' | 'error'>('idle');

    useEffect(() => {
        const fetchSchoolData = async () => {
            try {
                const schoolData = await getSchoolById(user.schoolId);
                if (schoolData) {
                    setSchool(schoolData);
                } else {
                    console.error("School not found for ID:", user.schoolId);
                }
            } catch (error) {
                console.error("Failed to fetch school data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSchoolData();

        const notificationKey = `notification_FOR_SCHOOL_${user.schoolId}`;
        try {
            const storedNotification = localStorage.getItem(notificationKey);
            if (storedNotification) {
                setNotification(JSON.parse(storedNotification));
                localStorage.removeItem(notificationKey); // Show only once
            }
        } catch (e) {
            console.error("Could not read notification from localStorage", e);
        }

        hasPendingRequest(user.schoolId).then(pending => {
            if (pending) {
                setRequestStatus('pending');
            }
        });

    }, [user.schoolId]);
    
    const handleRequestVerification = async () => {
        if (!school) return;
        setRequestStatus('submitted');
        const result = await createComplianceRequest(school.id);
        if ('error' in result) {
            console.error(result.error);
            setRequestStatus('error');
        } else {
            setRequestStatus('pending');
        }
    };

    if (loading) {
        return <div className="text-center p-10">Loading school data...</div>;
    }

    if (!school) {
        return <div className="text-center p-10 text-danger">Could not load data for your school.</div>;
    }

    return (
        <div className="space-y-8">
             {notification && (
                <Toast 
                    title={notification.title} 
                    message={notification.message}
                    onClose={() => setNotification(null)}
                />
            )}
            <div>
                <h1 className="text-3xl font-bold text-gray-800">{school.name}</h1>
                <p className="text-gray-500">Welcome, {user.name}. Here is your school's overview.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <MetricCard title="Total Students" value={school.enrollment.toLocaleString()} icon={<UserIcon className="h-6 w-6"/>} />
                <MetricCard title="Total Teachers" value={school.teachers.toLocaleString()} icon={<AcademicCapIcon className="h-6 w-6"/>} />
                <MetricCard title="S-T Ratio" value={`${school.studentTeacherRatio.toFixed(1)}:1`} icon={<SchoolIcon className="h-6 w-6"/>} />
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h2 className="text-xl font-semibold text-gray-700">Compliance Status</h2>
                    <p className={`mt-1 text-2xl font-bold ${getComplianceBadgeColor(school.complianceStatus).replace('bg-', 'text-').replace('text-white', 'text-gray-800')}`}>{school.complianceStatus}</p>
                </div>
                {school.complianceStatus !== ComplianceStatus.Compliant && (
                    <div className="mt-4 sm:mt-0">
                        {requestStatus === 'pending' && (
                            <p className="text-sm font-medium text-gray-500 italic">Verification request is pending review.</p>
                        )}
                         {requestStatus === 'error' && (
                            <p className="text-sm font-medium text-danger">Could not submit request. Please try again.</p>
                        )}
                        {(requestStatus === 'idle' || requestStatus === 'error') && (
                            <button
                                onClick={handleRequestVerification}
                                className="px-4 py-2 font-medium text-white bg-primary rounded-lg shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light"
                            >
                                Request Compliance Verification
                            </button>
                        )}
                    </div>
                )}
            </div>

            <AiInsightsPanel user={user} />

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">Class Overview</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Students</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book Types</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {school.classes.map(c => (
                                <tr key={c.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{c.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.teacher}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.students.length}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.resources.filter(r => r.type === 'Book').length}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SchoolDashboardView;