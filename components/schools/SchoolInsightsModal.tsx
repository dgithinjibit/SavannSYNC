import React from 'react';
import { CloseIcon, SparklesIcon } from '../icons';

interface SchoolInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  insights: { summary: string; recommendations: string[] } | null;
  schoolName: string;
}

const SchoolInsightsModal: React.FC<SchoolInsightsModalProps> = ({ isOpen, onClose, isLoading, insights, schoolName }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
      aria-labelledby="school-insights-modal-title"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <div>
            <h2 id="school-insights-modal-title" className="text-2xl font-bold text-gray-800 flex items-center">
              <SparklesIcon className="h-6 w-6 text-primary mr-2" />
              AI Insights
            </h2>
            <p className="text-sm text-gray-500">{schoolName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 focus:outline-none"
            aria-label="Close modal"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {isLoading && (
            <div className="space-y-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-10"></div>
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-full ml-4"></div>
              <div className="h-4 bg-gray-200 rounded w-full ml-4"></div>
              <div className="h-4 bg-gray-200 rounded w-full ml-4"></div>
            </div>
          )}
          {!isLoading && insights && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg text-gray-700 mb-2">Summary</h3>
                <p className="text-gray-600">{insights.summary}</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg text-gray-700 mb-2">Actionable Recommendations</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-600">
                  {insights.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-right">
            <button
                onClick={onClose}
                className="px-5 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light"
            >
                Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default SchoolInsightsModal;
