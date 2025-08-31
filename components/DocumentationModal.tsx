import React from 'react';
import { CloseIcon, SparklesIcon } from './icons';

interface DocumentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DocumentationModal: React.FC<DocumentationModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
      aria-labelledby="documentation-modal-title"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h2 id="documentation-modal-title" className="text-2xl font-bold text-gray-800">
            About Savanna<span className="text-primary-light">Sync</span>
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 focus:outline-none"
            aria-label="Close modal"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 space-y-4 text-gray-600 max-h-[70vh] overflow-y-auto">
            <p className="font-semibold text-lg text-gray-700">Empowering Early Childhood Education in Kenya.</p>
            <p>
                SavannaSync is a data-driven education management dashboard designed to monitor and manage Early Childhood Development Education (ECDE) centers. Our mission is to enhance transparency, accountability, and resource management to foster better learning environments for our children.
            </p>

            <div className="space-y-3 pt-2">
                <h3 className="text-xl font-semibold text-gray-800 border-b pb-2">Key Features</h3>
                
                <div className="flex items-start">
                    <span className="text-primary pt-1 pr-3">➔</span>
                    <div>
                        <h4 className="font-semibold text-gray-700">Real-Time Dashboard</h4>
                        <p>County officers get a high-level overview of all ECDE centers, with key metrics like enrollment, teacher counts, and compliance rates. School Heads and Teachers see a detailed dashboard for their specific school or class.</p>
                    </div>
                </div>

                <div className="flex items-start">
                    <span className="text-primary pt-1 pr-3">➔</span>
                    <div>
                        <h4 className="font-semibold text-gray-700">Automated Compliance Monitoring</h4>
                        <p>The system automatically flags non-compliant centers based on critical metrics like student-teacher ratios and infrastructure status, generating actionable alerts.</p>
                    </div>
                </div>

                 <div className="flex items-start">
                    <span className="flex-shrink-0 text-primary pt-1 pr-3"><SparklesIcon className="w-5 h-5" /></span>
                    <div>
                        <h4 className="font-semibold text-gray-700 flex items-center">AI-Powered Recommendations</h4>
                        <p>Leveraging the Gemini API, SavannaSync provides intelligent, data-driven recommendations for both county-level strategic planning and school-level resource management to address pressing issues effectively.</p>
                    </div>
                </div>

                <div className="flex items-start">
                    <span className="text-primary pt-1 pr-3">➔</span>
                    <div>
                        <h4 className="font-semibold text-gray-700">Transparent Ledger</h4>
                        <p>An immutable, blockchain-inspired log records critical transactions like fund disbursements and resource allocations, ensuring complete transparency and accountability for all stakeholders.</p>
                    </div>
                </div>
            </div>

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

export default DocumentationModal;