import React from 'react';
import { AcademicCapIcon } from '../icons/Icons';

const TermsOfService: React.FC<{ onBack: () => void; }> = ({ onBack }) => {
  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
           <div className="flex items-center text-gray-800 dark:text-white">
            <AcademicCapIcon className="h-8 w-8 text-brand-blue" />
            <span className="ml-2 font-bold text-xl">Kenya School Portal</span>
          </div>
          <button
            onClick={onBack}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700"
          >
            Back to Home
          </button>
        </div>
      </header>
      <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Terms of Service</h1>
          <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-4">
            <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">1. Acceptance of Terms</h2>
            <p>By accessing and using the Kenya School Portal, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by these terms, please do not use this service.</p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">2. Description of Service</h2>
            <p>The portal provides users with access to student academic records, financial statements, school announcements, and other related services. You understand and agree that the service is provided "AS-IS" and that the school assumes no responsibility for the timeliness, deletion, or failure to store any user communications or personalization settings.</p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">3. User Accounts and Responsibilities</h2>
            <p>You are responsible for maintaining the confidentiality of your password and account and are fully responsible for all activities that occur under your password or account. You agree to immediately notify the school of any unauthorized use of your account.</p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">4. Acceptable Use</h2>
            <p>You agree not to use the portal to:</p>
            <ul>
                <li>Upload or transmit any content that is unlawful, harmful, or otherwise objectionable.</li>
                <li>Impersonate any person or entity.</li>
                <li>Interfere with or disrupt the service or servers or networks connected to the service.</li>
                <li>Violate any applicable local, national, or international law.</li>
            </ul>
            
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">5. Intellectual Property</h2>
            <p>All content included on the portal, such as text, graphics, logos, and software, is the property of Kenya School or its content suppliers and protected by international copyright laws.</p>
            
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">6. Termination</h2>
            <p>The school may, under certain circumstances and without prior notice, immediately terminate your account and access to the portal. Cause for such termination shall include, but not be limited to, breaches of these Terms of Service.</p>
            
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">7. Changes to Terms</h2>
            <p>We reserve the right to modify these terms from time to time at our sole discretion. Therefore, you should review this page periodically. Your continued use of the Portal after any such change constitutes your acceptance of the new Terms.</p>
            
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">8. Contact Information</h2>
            <p>If you have any questions about these Terms, please contact us at <a href="mailto:info@kenyaschool.ac.ke" className="text-brand-blue hover:underline">info@kenyaschool.ac.ke</a>.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TermsOfService;