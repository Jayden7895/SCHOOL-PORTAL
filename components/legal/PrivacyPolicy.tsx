import React from 'react';
import { AcademicCapIcon } from '../icons/Icons';

const PrivacyPolicy: React.FC<{ onBack: () => void; }> = ({ onBack }) => {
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Privacy Policy</h1>
          <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-4">
            <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">1. Introduction</h2>
            <p>Welcome to the Kenya School Portal. We are committed to protecting the privacy of our students, parents, guardians, and staff. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our portal.</p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">2. Information We Collect</h2>
            <p>We may collect personal identification information in various ways, including, but not limited to:</p>
            <ul>
                <li><strong>Student Information:</strong> Name, admission number, date of birth, class, academic performance data, attendance records, and health information.</li>
                <li><strong>Parent/Guardian Information:</strong> Names, contact details (phone number, email address), national ID numbers, and relationship to the student.</li>
                <li><strong>Staff Information:</strong> Names, contact details, roles, subjects taught, and employment details.</li>
                <li><strong>Usage Data:</strong> Information about how you access and use the portal, such as IP address, browser type, and pages visited.</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">3. How We Use Your Information</h2>
            <p>We use the collected information for various purposes, such as:</p>
            <ul>
                <li>To provide and maintain our service.</li>
                <li>To manage student academic and financial records.</li>
                <li>To facilitate communication between the school, students, parents, and staff.</li>
                <li>To monitor and analyze usage to improve the portal's functionality.</li>
                <li>To comply with legal and regulatory obligations.</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">4. Data Sharing and Disclosure</h2>
            <p>We do not sell, trade, or rent users' personal identification information to others. We may share information with:</p>
            <ul>
                <li>Authorized school personnel who need access to perform their duties.</li>
                <li>Third-party service providers who assist us in operating our portal, under strict confidentiality agreements.</li>
                <li>Government bodies as required by law (e.g., Ministry of Education).</li>
            </ul>
            
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">5. Data Security</h2>
            <p>We adopt appropriate data collection, storage, and processing practices and security measures to protect against unauthorized access, alteration, disclosure, or destruction of your personal information stored on our portal.</p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">6. Your Rights</h2>
            <p>You have the right to access, update, or request deletion of your personal information. Please contact the school administration to make such requests.</p>
            
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">7. Changes to This Privacy Policy</h2>
            <p>We have the discretion to update this privacy policy at any time. We encourage users to frequently check this page for any changes. You acknowledge and agree that it is your responsibility to review this privacy policy periodically.</p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">8. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at <a href="mailto:info@kenyaschool.ac.ke" className="text-brand-blue hover:underline">info@kenyaschool.ac.ke</a>.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPolicy;