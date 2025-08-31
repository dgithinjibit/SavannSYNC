
import React, { useState, useEffect } from 'react';
import { getLedger } from '../../services/api';
import type { LedgerEntry } from '../../types';
import { LedgerEntryType } from '../../types';

const getEntryTypePill = (type: LedgerEntryType) => {
    switch (type) {
        case LedgerEntryType.FundDisbursement:
            return <span className="px-2 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">Fund Disbursement</span>;
        case LedgerEntryType.Certification:
            return <span className="px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full">Certification</span>;
        case LedgerEntryType.ResourceAllocation:
            return <span className="px-2 py-1 text-xs font-medium text-purple-800 bg-purple-100 rounded-full">Resource Allocation</span>;
        default:
            return <span className="px-2 py-1 text-xs font-medium text-gray-800 bg-gray-100 rounded-full">Unknown</span>;
    }
}

const LedgerView: React.FC = () => {
    const [entries, setEntries] = useState<LedgerEntry[]>([]);

    useEffect(() => {
        getLedger().then(setEntries);
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Transparent Ledger</h1>
            <p className="text-gray-600">An immutable, blockchain-inspired log of critical transactions for transparency and accountability.</p>
            
            <div className="overflow-x-auto bg-white rounded-lg shadow-md">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (KES)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction Hash</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {entries.map((entry) => (
                            <tr key={entry.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(entry.timestamp).toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{getEntryTypePill(entry.type)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{entry.details}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.amount ? entry.amount.toLocaleString() : 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono text-primary-light hover:text-primary cursor-pointer truncate" title={entry.transactionHash}>{entry.transactionHash}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default LedgerView;
