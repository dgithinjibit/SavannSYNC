import React, { useState, useEffect } from 'react';
import { getSchoolById, updateSchool } from '../../services/api';
import { getSchoolResourceAIPlan } from '../../services/geminiService';
import type { School, User, Class, Resource } from '../../types';
import { ResourceType, UserRole } from '../../types';
import { BookOpenIcon, SparklesIcon } from '../icons';
import ResourcePlanModal from './ResourcePlanModal';
import ManageSchoolModal from './ManageSchoolModal';
import Toast from '../common/Toast';

const ResourceItem: React.FC<{resource: Resource}> = ({ resource }) => {
    let bgColor = 'bg-gray-100';
    let textColor = 'text-gray-800';
    switch (resource.type) {
        case ResourceType.Book:
            bgColor = 'bg-blue-100';
            textColor = 'text-blue-800';
            break;
        case ResourceType.Furniture:
            bgColor = 'bg-yellow-100';
            textColor = 'text-yellow-800';
            break;
        case ResourceType.TeachingAid:
            bgColor = 'bg-green-100';
            textColor = 'text-green-800';
            break;
    }

    return (
        <div className={`p-3 rounded-md ${bgColor}`}>
            <p className={`font-semibold text-sm ${textColor}`}>{resource.name}</p>
            <p className={`text-xs ${textColor}`}>Quantity: {resource.quantity} {resource.subject && `(${resource.subject})`}</p>
        </div>
    )
}

const ClassCard: React.FC<{ classInfo: Class }> = ({ classInfo }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
            <div>
                <h3 className="text-xl font-bold text-gray-800">{classInfo.name}</h3>
                <p className="text-sm text-gray-500">Teacher: {classInfo.teacher}</p>
            </div>
            <div className="text-right">
                <p className="text-2xl font-bold text-primary">{classInfo.students.length}</p>
                <p className="text-xs text-gray-500">Students</p>
            </div>
        </div>
        <div>
            <h4 className="font-semibold text-gray-700 mb-2 flex items-center">
                <BookOpenIcon className="h-5 w-5 mr-2" />
                Allocated Resources
            </h4>
            <div className="space-y-2">
                {classInfo.resources.length > 0 ? classInfo.resources.map(res => (
                    <ResourceItem key={res.id} resource={res} />
                )) : <p className="text-sm text-gray-400 italic">No resources allocated yet.</p>}
            </div>
        </div>
    </div>
);


const ClassesView: React.FC<{ user: Extract<User, { role: UserRole.SchoolHead }> }> = ({ user }) => {
    const [school, setSchool] = useState<School | null>(null);
    const [loading, setLoading] = useState(true);
    
    const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
    const [isManageModalOpen, setIsManageModalOpen] = useState(false);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiPlan, setAiPlan] = useState<{ summary: string; recommendations: string[] } | null>(null);
    const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

    useEffect(() => {
        getSchoolById(user.schoolId)
            .then(data => {
                if (data) setSchool(data);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [user.schoolId]);
    
    const handleGeneratePlan = async () => {
        if (!school) return;
        setIsPlanModalOpen(true);
        setIsAiLoading(true);
        setAiPlan(null);
        try {
            const plan = await getSchoolResourceAIPlan(school);
            setAiPlan(plan);
        } catch (error) {
            console.error("Failed to get AI resource plan", error);
            setAiPlan({ summary: 'Error', recommendations: ['Could not generate plan.']});
        } finally {
            setIsAiLoading(false);
        }
    }

    const handleSchoolUpdate = async (updatedSchool: School) => {
        try {
            const result = await updateSchool(updatedSchool);
            if (result.success) {
                setSchool(updatedSchool);
                setToast({ title: 'Success', message: 'School data has been updated.' });
            } else {
                 setToast({ title: 'Error', message: 'Failed to update school data.' });
            }
        } catch (error) {
             setToast({ title: 'Error', message: 'An unexpected error occurred.' });
        } finally {
             setIsManageModalOpen(false);
        }
    };

    if (loading) {
        return <div className="text-center p-10">Loading class data...</div>;
    }

    if (!school) {
        return <div className="text-center p-10 text-danger">Could not load class data for your school.</div>;
    }

    return (
        <div className="space-y-6">
            {toast && <Toast title={toast.title} message={toast.message} onClose={() => setToast(null)} />}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Classes & Resources</h1>
                    <p className="text-gray-600 mt-1">Manage classes and view allocated educational resources aligned with the Kenyan curriculum.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsManageModalOpen(true)}
                        className="flex items-center justify-center px-4 py-2 font-medium text-white bg-primary rounded-lg shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light"
                    >
                        Manage School
                    </button>
                    <button
                        onClick={handleGeneratePlan}
                        disabled={isAiLoading}
                        className="flex items-center justify-center px-4 py-2 font-medium text-white bg-primary rounded-lg shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light disabled:opacity-50 disabled:cursor-wait"
                    >
                        <SparklesIcon className="h-5 w-5 mr-2"/>
                        {isAiLoading ? 'Analyzing...' : 'Get AI Resource Plan'}
                    </button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {school.classes.sort((a,b) => a.name.localeCompare(b.name)).map(classInfo => (
                    <ClassCard key={classInfo.id} classInfo={classInfo} />
                ))}
            </div>

            <ResourcePlanModal 
                isOpen={isPlanModalOpen}
                onClose={() => setIsPlanModalOpen(false)}
                isLoading={isAiLoading}
                plan={aiPlan}
            />
            {school && (
                <ManageSchoolModal
                    school={school}
                    isOpen={isManageModalOpen}
                    onClose={() => setIsManageModalOpen(false)}
                    onSave={handleSchoolUpdate}
                />
            )}
        </div>
    );
};

export default ClassesView;