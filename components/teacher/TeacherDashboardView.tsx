import React, { useState, useEffect } from 'react';
import { getSchoolById } from '../../services/api';
import type { School, User, Class, Resource } from '../../types';
import { UserRole } from '../../types';
import { AcademicCapIcon, UserGroupIcon, BookOpenIcon } from '../icons';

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


const TeacherDashboardView: React.FC<{ user: Extract<User, { role: UserRole.ClassTeacher }> }> = ({ user }) => {
    const [school, setSchool] = useState<School | null>(null);
    const [assignedClass, setAssignedClass] = useState<Class | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getSchoolById(user.schoolId)
            .then(schoolData => {
                if (schoolData) {
                    setSchool(schoolData);
                    const foundClass = schoolData.classes.find(c => c.id === user.classId);
                    setAssignedClass(foundClass || null);
                }
            })
            .catch(error => console.error("Failed to fetch school data:", error))
            .finally(() => setLoading(false));
    }, [user.schoolId, user.classId]);

    if (loading) {
        return <div className="text-center p-10">Loading class data...</div>;
    }

    if (!school || !assignedClass) {
        return <div className="text-center p-10 text-danger">Could not load data for your assigned class.</div>;
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">{assignedClass.name} Dashboard</h1>
                <p className="text-gray-500">Welcome, {user.name}. Here is an overview of your class.</p>
            </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <MetricCard title="Your School" value={school.name} icon={<AcademicCapIcon className="h-6 w-6"/>} />
                <MetricCard title="Students" value={assignedClass.students.length.toString()} icon={<UserGroupIcon className="h-6 w-6"/>} />
                 <MetricCard title="Resource Types" value={assignedClass.resources.length.toString()} icon={<BookOpenIcon className="h-6 w-6"/>} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">Student Roster</h2>
                    <div className="overflow-y-auto max-h-96">
                        <ul className="divide-y divide-gray-200">
                            {assignedClass.students.map(student => (
                                <li key={student.id} className="py-3 px-2">
                                    <p className="text-sm font-medium text-gray-800">{student.name}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">Allocated Resources</h2>
                     <div className="overflow-y-auto max-h-96">
                        <ul className="space-y-3">
                           {assignedClass.resources.map(resource => (
                                <li key={resource.id} className="p-3 rounded-md bg-gray-50 border">
                                    <p className="font-semibold text-sm text-gray-800">{resource.name}</p>
                                    <p className="text-xs text-gray-600">Type: {resource.type} | Quantity: {resource.quantity}</p>
                                     {resource.subject && <p className="text-xs text-gray-600">Subject: {resource.subject}</p>}
                                </li>
                           ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboardView;