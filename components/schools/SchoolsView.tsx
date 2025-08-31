import React, { useState, useEffect, useCallback } from 'react';
import { getSchools, getAlerts } from '../../services/api';
import { getSchoolHeadAIInsights } from '../../services/geminiService';
import type { School, Alert } from '../../types';
import { ComplianceStatus } from '../../types';
import { SparklesIcon } from '../icons';
import SchoolInsightsModal from './SchoolInsightsModal';


const getComplianceBadge = (status: ComplianceStatus) => {
    switch (status) {
        case ComplianceStatus.Compliant:
            return 'bg-success/20 text-success-800';
        case ComplianceStatus.NonCompliant:
            return 'bg-danger/20 text-danger-800';
        case ComplianceStatus.Pending:
            return 'bg-warning/20 text-warning-800';
        default:
            return 'bg-gray-200 text-gray-800';
    }
}

const SchoolProfile: React.FC<{ school: School, onClose: () => void }> = ({ school, onClose }) => {
    const [isInsightsModalOpen, setIsInsightsModalOpen] = useState(false);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiInsights, setAiInsights] = useState<{ summary: string; recommendations: string[] } | null>(null);

    const handleGetInsights = useCallback(async () => {
        setIsInsightsModalOpen(true);
        setIsAiLoading(true);
        setAiInsights(null);
        try {
            const allAlerts = await getAlerts();
            const insights = await getSchoolHeadAIInsights(school, allAlerts);
            setAiInsights(insights);
        } catch (error) {
            console.error("Failed to get AI insights for school:", error);
            setAiInsights({ summary: 'Error', recommendations: ['Could not generate insights.']});
        } finally {
            setIsAiLoading(false);
        }
    }, [school]);

    const { lat, lng } = school.location;
    const mapBbox = `${lng - 0.005},${lat - 0.005},${lng + 0.005},${lat + 0.005}`;
    const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapBbox}&layer=mapnik&marker=${lat},${lng}`;

    return (
        <>
            <div className="bg-white p-6 rounded-lg shadow-md mt-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">{school.name}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div><span className="font-semibold">County:</span> {school.county}</div>
                    <div><span className="font-semibold">Ward:</span> {school.ward}</div>
                    <div><span className="font-semibold">Enrollment:</span> {school.enrollment}</div>
                    <div><span className="font-semibold">Teachers:</span> {school.teachers}</div>
                    <div><span className="font-semibold">Student-Teacher Ratio:</span> {school.studentTeacherRatio.toFixed(1)}:1</div>
                    <div><span className="font-semibold">Textbook Ratio:</span> {school.textbookRatio}:1</div>
                    <div><span className="font-semibold">Infrastructure:</span> {school.infrastructureStatus}</div>
                    <div><span className="font-semibold">Compliance:</span> <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceBadge(school.complianceStatus)}`}>{school.complianceStatus}</span></div>
                </div>
                 <div className="mt-6">
                     <button
                        onClick={handleGetInsights}
                        disabled={isAiLoading}
                        className="w-full flex items-center justify-center px-4 py-2 mb-4 font-medium text-white bg-primary rounded-lg shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light disabled:opacity-50"
                    >
                        <SparklesIcon className="h-5 w-5 mr-2"/>
                        {isAiLoading ? 'Analyzing...' : 'Get AI Insights for this School'}
                    </button>
                    <div className="h-64 bg-gray-200 rounded-lg overflow-hidden border">
                        <iframe
                            width="100%"
                            height="100%"
                            frameBorder="0"
                            scrolling="no"
                            src={mapUrl}
                            title={`Map of ${school.name}`}
                            aria-label={`Map of ${school.name}`}
                        ></iframe>
                    </div>
                </div>
            </div>
             <SchoolInsightsModal
                isOpen={isInsightsModalOpen}
                onClose={() => setIsInsightsModalOpen(false)}
                isLoading={isAiLoading}
                insights={aiInsights}
                schoolName={school.name}
            />
        </>
    );
};


const SchoolsView: React.FC = () => {
    const [schools, setSchools] = useState<School[]>([]);
    const [filteredSchools, setFilteredSchools] = useState<School[]>([]);
    const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        getSchools().then(data => {
            setSchools(data);
            setFilteredSchools(data);
        });
    }, []);

    useEffect(() => {
        const results = schools.filter(school =>
            school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            school.ward.toLowerCase().includes(searchTerm.toLowerCase()) ||
            school.county.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredSchools(results);
    }, [searchTerm, schools]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">ECDE Centers</h1>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <input
                    type="text"
                    placeholder="Search by school name, county, or ward..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent"
                />
            </div>
            
            <div className="overflow-x-auto bg-white rounded-lg shadow-md">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">School Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">County</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ward</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enrollment</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">S-T Ratio</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Compliance</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredSchools.map((school) => (
                            <tr key={school.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{school.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.county}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.ward}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.enrollment}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.studentTeacherRatio.toFixed(1)}:1</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getComplianceBadge(school.complianceStatus)}`}>
                                        {school.complianceStatus}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => setSelectedSchool(school)} className="text-primary-light hover:text-primary">
                                        View Details
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {selectedSchool && <SchoolProfile school={selectedSchool} onClose={() => setSelectedSchool(null)} />}
        </div>
    );
};

export default SchoolsView;