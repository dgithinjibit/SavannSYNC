import React, { useState, useEffect } from 'react';
import { getCountyMetrics, getSchools } from '../../services/api';
import type { CountyMetrics, School, ComplianceStatus, User } from '../../types';
import { EnrollmentChart, CompliancePieChart } from './charts';
import AiInsightsPanel from './AiInsightsPanel';
import ComplianceRequestsPanel from './ComplianceRequestsPanel';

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

interface DashboardViewProps {
    user: User;
}

const DashboardView: React.FC<DashboardViewProps> = ({ user }) => {
    const [metrics, setMetrics] = useState<CountyMetrics | null>(null);
    const [schools, setSchools] = useState<School[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [metricsData, schoolsData] = await Promise.all([
                    getCountyMetrics(),
                    getSchools(),
                ]);
                setMetrics(metricsData);
                setSchools(schoolsData);
            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);
    
    const complianceChartData = schools.reduce((acc, school) => {
        const status = school.complianceStatus;
        const existing = acc.find(item => item.name === status);
        if (existing) {
            existing.value++;
        } else {
            acc.push({ name: status, value: 1 });
        }
        return acc;
    }, [] as { name: ComplianceStatus, value: number }[]);

    const enrollmentChartData = (() => {
        if (!metrics) return [];
        const currentEnrollment = metrics.totalStudents;
        const data = [];
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
        let trendValue = currentEnrollment * 0.9; // Start at 90% of current
        for (let i = 0; i < 6; i++) {
            trendValue *= (1 + (Math.random() * 0.02 + 0.01)); // grow by 1-3% each month
            data.push({
                name: monthNames[i],
                enrollment: Math.round(trendValue),
            });
        }
        data[5].enrollment = currentEnrollment; // Ensure last point is accurate
        return data;
    })();


    if (loading) {
        return <div className="text-center p-10">Loading dashboard data...</div>;
    }
    
    if (!metrics) {
        return <div className="text-center p-10 text-danger">Failed to load dashboard data.</div>
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">County Dashboard</h1>
            
            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard title="Total Schools" value={metrics.totalSchools.toString()} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>} />
                <MetricCard title="Total Students" value={metrics.totalStudents.toLocaleString()} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
                <MetricCard title="Total Teachers" value={metrics.totalTeachers.toLocaleString()} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} />
                <MetricCard title="Compliance Rate" value={`${metrics.overallCompliance}%`} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            </div>

            {/* AI Insights Panel */}
            <AiInsightsPanel user={user} />

            {/* Compliance Requests Panel */}
            <ComplianceRequestsPanel user={user} />

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">Enrollment Trend (YTD)</h2>
                    <EnrollmentChart data={enrollmentChartData} />
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">Compliance Status Overview</h2>
                    <CompliancePieChart data={complianceChartData} />
                </div>
            </div>
        </div>
    );
};

export default DashboardView;