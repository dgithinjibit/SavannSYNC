import React, { useState, useEffect } from 'react';
import { getSchoolById } from '../../services/api';
import type { School, User } from '../../types';
import { UserRole } from '../../types';

const UnassignedTeacherView: React.FC<{ user: Extract<User, { role: UserRole.Teacher }> }> = ({ user }) => {
    const [school, setSchool] = useState<School | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getSchoolById(user.schoolId)
            .then(schoolData => {
                if (schoolData) {
                    setSchool(schoolData);
                }
            })
            .catch(error => console.error("Failed to fetch school data:", error))
            .finally(() => setLoading(false));
    }, [user.schoolId]);

    if (loading) {
        return <div className="text-center p-10">Loading school information...</div>;
    }

    if (!school) {
        return <div className="text-center p-10 text-danger">Could not load information for your school.</div>;
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Welcome, {user.name}</h1>
                <p className="text-gray-500 mt-1">You are registered as a teacher at <span className="font-semibold">{school.name}</span>.</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-primary">
                <h2 className="text-xl font-bold text-gray-800">Awaiting Class Assignment</h2>
                <p className="text-gray-600 mt-2">
                    You have not been assigned to a specific class yet. Please contact your School Head to be assigned to a class.
                    Once assigned, you will be able to view your class roster and manage resources.
                </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">School Information</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-6">
                    <div><span className="font-semibold">School:</span> {school.name}</div>
                    <div><span className="font-semibold">County:</span> {school.county}</div>
                    <div><span className="font-semibold">Total Students:</span> {school.enrollment}</div>
                    <div><span className="font-semibold">Total Teachers:</span> {school.teachers}</div>
                </div>
                
                <h3 className="font-semibold text-gray-700 mb-2">Classes at {school.name}</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Students</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {school.classes.sort((a,b) => a.name.localeCompare(b.name)).map(c => (
                                <tr key={c.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{c.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.teacher}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.students.length}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UnassignedTeacherView;
