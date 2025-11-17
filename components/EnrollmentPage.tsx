import React, { useState } from 'react';
import * as api from '../services/api';
import type { UploadedFile, EnrollmentApplication } from '../types';
import { ArrowUpTrayIcon, DocumentTextIcon, XIcon, AcademicCapIcon, ShieldCheckIcon } from './icons/Icons';
import LoadingSpinner from './LoadingSpinner';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const initialState: Omit<EnrollmentApplication, 'id' | 'submissionDate'> = {
  studentDetails: { firstName: '', middleName: '', lastName: '', dateOfBirth: '', gender: '' },
  guardianDetails: { fullName: '', relationship: '', phone: '', email: '', nationalId: '' },
  academicDetails: { previousSchool: '', kcpeIndexNo: '', kcpeYear: '', kcpeMarks: '' },
  documents: { birthCertificate: null, kcpeResults: null, guardianId: null },
};

const EnrollmentPage: React.FC<{ onBack: () => void; }> = ({ onBack }) => {
  const [formData, setFormData] = useState(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (section: keyof typeof initialState, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        // @ts-ignore
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleFileChange = async (docType: keyof typeof initialState.documents, file: File | null) => {
    if (!file) {
      setFormData(prev => ({ ...prev, documents: { ...prev.documents, [docType]: null } }));
      return;
    }
    
    // Basic validation
    if (file.size > 2 * 1024 * 1024) { // 2MB
        alert(`File ${file.name} is too large. Please upload files under 2MB.`);
        return;
    }

    const base64 = await fileToBase64(file);
    const uploadedFile: UploadedFile = {
      name: file.name,
      type: file.type,
      size: file.size,
      base64,
    };
    setFormData(prev => ({ ...prev, documents: { ...prev.documents, [docType]: uploadedFile } }));
  };
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.documents.birthCertificate) newErrors.birthCertificate = 'Birth certificate is required.';
    if (!formData.documents.kcpeResults) newErrors.kcpeResults = 'KCPE results are required.';
    if (!formData.documents.guardianId) newErrors.guardianId = "Guardian's ID is required.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
        alert("Please upload all required documents.");
        return;
    }
    
    setIsSubmitting(true);
    try {
      const { applicationId } = await api.submitEnrollmentApplication(formData);
      setSubmissionId(applicationId);
    } catch (error) {
      console.error('Submission failed', error);
      alert('There was an error submitting your application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submissionId) {
    return (
      <div className="bg-gray-100 dark:bg-gray-900 min-h-screen flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl text-center">
            <ShieldCheckIcon className="w-16 h-16 text-brand-green mx-auto mb-4"/>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Application Submitted!</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Thank you for your interest in Kenya School.</p>
            <div className="mt-6 bg-gray-50 dark:bg-gray-700/50 p-6 rounded-lg">
                <p className="text-lg text-gray-700 dark:text-gray-200">Your Application ID is:</p>
                <p className="text-2xl font-mono font-bold text-brand-blue bg-blue-100 dark:bg-blue-900/50 inline-block px-4 py-2 rounded-md mt-2 tracking-widest">{submissionId}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">Please keep this ID for your records. You will need it to follow up on your application status.</p>
            </div>
            <p className="mt-6 text-gray-600 dark:text-gray-300">Our admissions team will review your application and documents. This process typically takes up to <span className="font-semibold">two (2) business days</span> for authentication and verification. We will contact you via the email or phone number you provided.</p>
            <button
              onClick={onBack}
              className="mt-8 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700"
            >
              Back to Home
            </button>
        </div>
      </div>
    );
  }

  const FileUploadBox: React.FC<{ docType: keyof typeof initialState.documents; label: string; }> = ({ docType, label }) => {
    const file = formData.documents[docType];
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{label}</label>
        {file ? (
          <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600">
            <div className="flex items-center gap-3">
              <DocumentTextIcon className="w-6 h-6 text-brand-blue"/>
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate max-w-xs">{file.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{formatBytes(file.size)}</p>
              </div>
            </div>
            <button type="button" onClick={() => handleFileChange(docType, null)} className="text-gray-400 hover:text-red-500"><XIcon className="w-5 h-5"/></button>
          </div>
        ) : (
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
              <div className="flex text-sm text-gray-600 dark:text-gray-400">
                <label htmlFor={docType} className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-brand-blue hover:text-blue-500 focus-within:outline-none">
                  <span>Upload a file</span>
                  <input id={docType} name={docType} type="file" className="sr-only" onChange={e => handleFileChange(docType, e.target.files?.[0] || null)} />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-500">PNG, JPG, PDF up to 2MB</p>
            </div>
          </div>
        )}
        {errors[docType] && <p className="text-sm text-red-500 mt-1">{errors[docType]}</p>}
      </div>
    );
  };
  
  const Input: React.FC<any> = (props) => (
    <input {...props} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
  );
  
  const Label: React.FC<{htmlFor: string; children: React.ReactNode}> = ({htmlFor, children}) => (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{children}</label>
  );

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center">
          <AcademicCapIcon className="mx-auto h-12 w-12 text-brand-blue"/>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2">Online Enrollment Application</h1>
          <p className="mt-2 text-md text-gray-600 dark:text-gray-400">Please fill out the form below to begin the application process.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="mt-8 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl space-y-8">
          <fieldset className="space-y-6">
            <legend className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Student's Personal Details</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div><Label htmlFor="firstName">First Name</Label><Input id="firstName" type="text" required value={formData.studentDetails.firstName} onChange={e => handleInputChange('studentDetails', 'firstName', e.target.value)} /></div>
              <div><Label htmlFor="middleName">Middle Name</Label><Input id="middleName" type="text" value={formData.studentDetails.middleName} onChange={e => handleInputChange('studentDetails', 'middleName', e.target.value)} /></div>
              <div><Label htmlFor="lastName">Last Name</Label><Input id="lastName" type="text" required value={formData.studentDetails.lastName} onChange={e => handleInputChange('studentDetails', 'lastName', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div><Label htmlFor="dateOfBirth">Date of Birth</Label><Input id="dateOfBirth" type="date" required value={formData.studentDetails.dateOfBirth} onChange={e => handleInputChange('studentDetails', 'dateOfBirth', e.target.value)} /></div>
              <div><Label htmlFor="gender">Gender</Label>
                <select id="gender" required value={formData.studentDetails.gender} onChange={e => handleInputChange('studentDetails', 'gender', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                    <option value="">Select...</option><option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
            </div>
          </fieldset>

           <fieldset className="space-y-6">
            <legend className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Parent/Guardian's Information</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div><Label htmlFor="guardianName">Full Name</Label><Input id="guardianName" type="text" required value={formData.guardianDetails.fullName} onChange={e => handleInputChange('guardianDetails', 'fullName', e.target.value)} /></div>
                <div><Label htmlFor="relationship">Relationship to Student</Label><Input id="relationship" type="text" placeholder="e.g., Father, Mother, Guardian" required value={formData.guardianDetails.relationship} onChange={e => handleInputChange('guardianDetails', 'relationship', e.target.value)} /></div>
                <div><Label htmlFor="phone">Phone Number</Label><Input id="phone" type="tel" required value={formData.guardianDetails.phone} onChange={e => handleInputChange('guardianDetails', 'phone', e.target.value)} /></div>
                <div><Label htmlFor="email">Email Address</Label><Input id="email" type="email" required value={formData.guardianDetails.email} onChange={e => handleInputChange('guardianDetails', 'email', e.target.value)} /></div>
                <div className="sm:col-span-2"><Label htmlFor="nationalId">National ID Number</Label><Input id="nationalId" type="text" required value={formData.guardianDetails.nationalId} onChange={e => handleInputChange('guardianDetails', 'nationalId', e.target.value)} /></div>
            </div>
          </fieldset>
          
           <fieldset className="space-y-6">
            <legend className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Previous Academic Information</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <div className="sm:col-span-2"><Label htmlFor="previousSchool">Previous School Name</Label><Input id="previousSchool" type="text" required value={formData.academicDetails.previousSchool} onChange={e => handleInputChange('academicDetails', 'previousSchool', e.target.value)} /></div>
                <div><Label htmlFor="kcpeIndexNo">KCPE Index Number</Label><Input id="kcpeIndexNo" type="text" required value={formData.academicDetails.kcpeIndexNo} onChange={e => handleInputChange('academicDetails', 'kcpeIndexNo', e.target.value)} /></div>
                <div><Label htmlFor="kcpeYear">KCPE Year</Label><Input id="kcpeYear" type="number" placeholder="e.g., 2023" required value={formData.academicDetails.kcpeYear} onChange={e => handleInputChange('academicDetails', 'kcpeYear', e.target.value)} /></div>
                <div className="sm:col-span-2"><Label htmlFor="kcpeMarks">Total Marks in KCPE</Label><Input id="kcpeMarks" type="number" min="0" max="500" required value={formData.academicDetails.kcpeMarks} onChange={e => handleInputChange('academicDetails', 'kcpeMarks', e.target.value)} /></div>
            </div>
          </fieldset>

          <fieldset className="space-y-6">
            <legend className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Required Documents</legend>
            <p className="text-sm text-gray-500 dark:text-gray-400 -mt-2">Please upload clear copies of the following documents.</p>
            <FileUploadBox docType="birthCertificate" label="Original Birth Certificate" />
            <FileUploadBox docType="kcpeResults" label="KCPE Results Slip or Certificate" />
            <FileUploadBox docType="guardianId" label="Parent's or Guardian's National ID" />
          </fieldset>

          <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
                type="button"
                onClick={onBack}
                disabled={isSubmitting}
                className="px-6 py-3 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500 focus:outline-none"
            >
                Back to Home
            </button>
             <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-brand-green hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                {isSubmitting ? <LoadingSpinner /> : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnrollmentPage;