import React, { useState, useEffect } from 'react';
import { getSchoolById, approveComplianceRequest } from '../../services/api';
import { getComplianceAnalysis } from '../../services/geminiService';
import type { ComplianceRequest, School, User } from '../../types';
import { CloseIcon, SparklesIcon } from '../icons';

interface ComplianceReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApproved: () => void;
  request: ComplianceRequest | null;
  user: User;
}

const ComplianceReviewModal: React.FC<ComplianceReviewModalProps> = ({ isOpen, onClose, onApproved, request, user }) => {
  const [school, setSchool] = useState<School | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<{ isCompliant: boolean; analysisSummary: string; justification: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  useEffect(() => {
    if (isOpen && request) {
      setIsLoading(true);
      setAiAnalysis(null);
      setSchool(null);
      const fetchData = async () => {
        try {
          const schoolData = await getSchoolById(request.schoolId);
          if (schoolData) {
            setSchool(schoolData);
            const analysis = await getComplianceAnalysis(schoolData);
            setAiAnalysis(analysis);
          }
        } catch (error) {
          console.error("Error fetching data for review:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchData();
    }
  }, [isOpen, request]);

  const handleApprove = async () => {
    if (!request) return;
    setIsApproving(true);
    
    await approveComplianceRequest(request.id, user.name);

    setIsApproving(false);
    onApproved();
    onClose();
  };

  if (!isOpen || !request) return null;

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compliance-review-title"
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-5 border-b">
          <h2 id="compliance-review-title" className="text-xl font-bold text-gray-800">Compliance Verification Review</h2>
          <button onClick={onClose} aria-label="Close modal"><CloseIcon className="w-6 h-6" /></button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
          <h3 className="font-semibold text-lg">School: <span className="font-normal">{request.schoolName}</span></h3>
          {isLoading && <p>Loading AI Analysis...</p>}
          {!isLoading && aiAnalysis && (
            <div className="p-4 border rounded-lg bg-gray-50 space-y-4">
              <h4 className="font-bold text-gray-800 flex items-center">
                <SparklesIcon className="h-5 w-5 mr-2 text-primary"/> AI Compliance Agent Report
              </h4>
              <div>
                <p className="font-semibold">Verdict:</p>
                <p className={`font-bold ${aiAnalysis.isCompliant ? 'text-success' : 'text-danger'}`}>
                  {aiAnalysis.isCompliant ? 'Ready for Certification' : 'Not Compliant'}
                </p>
              </div>
              <div>
                <p className="font-semibold">Summary:</p>
                <p>{aiAnalysis.analysisSummary}</p>
              </div>
               <div>
                <p className="font-semibold">Justification:</p>
                <p>{aiAnalysis.justification}</p>
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
          <button
            onClick={handleApprove}
            disabled={isLoading || !aiAnalysis?.isCompliant || isApproving}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isApproving ? 'Approving...' : 'Approve Certification'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComplianceReviewModal;
