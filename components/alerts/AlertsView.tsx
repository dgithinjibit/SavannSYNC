
import React, { useState, useEffect } from 'react';
import { getAlerts } from '../../services/api';
import type { Alert } from '../../types';
import { AlertSeverity } from '../../types';

const getSeverityBadge = (severity: AlertSeverity) => {
    switch (severity) {
        case AlertSeverity.High:
            return 'bg-danger/20 text-danger-800 border-danger/50';
        case AlertSeverity.Medium:
            return 'bg-warning/20 text-warning-800 border-warning/50';
        case AlertSeverity.Low:
            return 'bg-blue-100 text-blue-800 border-blue-300';
    }
}

const AlertsView: React.FC = () => {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
    const [severityFilter, setSeverityFilter] = useState<AlertSeverity | 'All'>('All');

    useEffect(() => {
        getAlerts().then(data => {
            setAlerts(data);
            setFilteredAlerts(data);
        });
    }, []);
    
    useEffect(() => {
        if (severityFilter === 'All') {
            setFilteredAlerts(alerts);
        } else {
            setFilteredAlerts(alerts.filter(alert => alert.severity === severityFilter));
        }
    }, [severityFilter, alerts]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Compliance Alerts</h1>
            <div className="bg-white p-4 rounded-lg shadow-md flex items-center space-x-4">
                <label htmlFor="severity-filter" className="font-medium text-gray-700">Filter by severity:</label>
                <select 
                    id="severity-filter"
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value as AlertSeverity | 'All')}
                    className="p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent"
                >
                    <option value="All">All</option>
                    <option value={AlertSeverity.High}>High</option>
                    <option value={AlertSeverity.Medium}>Medium</option>
                    <option value={AlertSeverity.Low}>Low</option>
                </select>
            </div>

            <div className="space-y-4">
                {filteredAlerts.length > 0 ? filteredAlerts.map(alert => (
                    <div key={alert.id} className={`bg-white p-5 rounded-lg shadow-md border-l-4 ${getSeverityBadge(alert.severity)}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-bold text-lg text-gray-800">{alert.schoolName} - <span className="font-medium">{alert.type}</span></p>
                                <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                            </div>
                            <div className="text-right ml-4 flex-shrink-0">
                                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getSeverityBadge(alert.severity)}`}>
                                    {alert.severity}
                                </span>
                                <p className="text-xs text-gray-500 mt-2">{new Date(alert.timestamp).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="bg-white p-10 rounded-lg shadow-md text-center text-gray-500">
                        <p>No alerts match the current filter.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlertsView;
