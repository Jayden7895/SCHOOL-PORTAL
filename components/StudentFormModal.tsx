import React, { useState, useEffect, useRef } from 'react';
import type { Student, Guardian } from '../types';
import { XIcon } from './icons/Icons';
import { FORMS, STREAMS } from '../services/mockData';

type StudentFormData = Omit<Student, 'id' | 'academicHistory' | 'financeHistory'>;

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (studentData: StudentFormData | Student) => Promise<void>;
  student?: Student | null;
  mode: 'add' | 'edit';
}

const emptyGuardian: Guardian = { name: '', relationship: 'Guardian', phone: '', idNumber: '', nationality: 'Kenyan' };

const initialFormData: StudentFormData = {
  name: '',
  admissionNumber: '',
  class: FORMS[0],
  stream: STREAMS[0],
  profilePictureUrl: '',
  guardians: [
      { ...emptyGuardian, relationship: 'Father' },
      { ...emptyGuardian, relationship: 'Mother' },
  ],
};

const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  student,
  mode,
}) => {
  const [formData, setFormData] = useState<StudentFormData>(initialFormData);
  const [isSaving, setIsSaving] = useState(false);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode === 'edit' && student) {
      setFormData({
        name: student.name,
        admissionNumber: student.admissionNumber,
        class: student.class,
        stream: student.stream,
        profilePictureUrl: student.profilePictureUrl,
        guardians: [
            student.guardians[0] || { ...emptyGuardian, relationship: 'Father' },
            student.guardians[1] || { ...emptyGuardian, relationship: 'Mother' },
        ],
      });
    } else {
      setFormData(initialFormData);
    }
    setFileError('');
  }, [student, mode, isOpen]);

  if (!isOpen) return null;
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGuardianChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
        const newGuardians = [...prev.guardians];
        newGuardians[index] = { ...newGuardians[index], [name]: value as any };
        return { ...prev, guardians: newGuardians };
    });
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) { // 1MB limit
        setFileError('File size must be less than 1MB.');
        return;
    }
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
        setFileError('Invalid file type. Please use PNG or JPG.');
        return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profilePictureUrl: reader.result as string }));
    };
    reader.onerror = () => {
        setFileError('Failed to read file.');
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // Reset file input
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const guardiansToSave = formData.guardians.filter(g => g.name.trim() !== '');
      const payload = { ...formData, guardians: guardiansToSave };
      const dataToSave = mode === 'edit' && student ? { ...student, ...payload } : payload;
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error('Failed to save student:', error);
      // Optionally, display an error message to the user
    } finally {
      setIsSaving(false);
    }
  };
  
  const title = mode === 'add' ? 'Add New Student' : `Edit ${student?.name}`;
  const defaultAvatar = `https://ui-avatars.com/api/?name=${formData.name.replace(' ','+') || 'New Student'}&background=007bff&color=fff&size=96`;


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      aria-labelledby="student-form-modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl m-4 transform transition-all max-h-[90vh] flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 overflow-y-auto">
            <div className="flex justify-between items-start">
                <h2 id="student-form-modal-title" className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {title}
                </h2>
                <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                aria-label="Close modal"
                >
                <XIcon />
                </button>
            </div>
            <div className="mt-6 space-y-4">
                <div className="flex items-center space-x-4">
                    <img
                        src={formData.profilePictureUrl || defaultAvatar}
                        alt="Profile Preview"
                        className="w-24 h-24 rounded-full object-cover border dark:border-gray-600 bg-gray-100 dark:bg-gray-700"
                    />
                    <div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/png, image/jpeg"
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-3 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600"
                        >
                            Upload Photo
                        </button>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">PNG or JPG, max 1MB.</p>
                        {fileError && <p className="text-xs text-red-500 mt-1">{fileError}</p>}
                    </div>
                </div>
                <hr className="dark:border-gray-600 !mt-6 !mb-4" />
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-200">Student Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="admissionNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Admission Number</label>
                        <input type="text" name="admissionNumber" id="admissionNumber" value={formData.admissionNumber} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="class" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Class</label>
                         <select name="class" id="class" value={formData.class} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                            {FORMS.map(form => <option key={form} value={form}>{form}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="stream" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Stream</label>
                         <select name="stream" id="stream" value={formData.stream} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                            {STREAMS.map(stream => <option key={stream} value={stream}>{stream}</option>)}
                        </select>
                    </div>
                </div>
                 <hr className="dark:border-gray-600 !mt-6 !mb-4" />
                 {/* Guardian 1 */}
                 <h3 className="text-lg font-medium text-gray-700 dark:text-gray-200">Parent/Guardian 1 (Primary)</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="guardian1-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                        <input type="text" name="name" id="guardian1-name" value={formData.guardians[0].name} onChange={(e) => handleGuardianChange(0, e)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="guardian1-relationship" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Relationship</label>
                        <select name="relationship" id="guardian1-relationship" value={formData.guardians[0].relationship} onChange={(e) => handleGuardianChange(0, e)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                            <option>Father</option>
                            <option>Mother</option>
                            <option>Guardian</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="guardian1-phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                        <input type="tel" name="phone" id="guardian1-phone" value={formData.guardians[0].phone} onChange={(e) => handleGuardianChange(0, e)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="guardian1-idNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">National ID Number</label>
                        <input type="text" name="idNumber" id="guardian1-idNumber" value={formData.guardians[0].idNumber} onChange={(e) => handleGuardianChange(0, e)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                     <div>
                        <label htmlFor="guardian1-nationality" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nationality</label>
                        <input type="text" name="nationality" id="guardian1-nationality" value={formData.guardians[0].nationality} onChange={(e) => handleGuardianChange(0, e)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                </div>

                <hr className="dark:border-gray-600 !mt-6 !mb-4" />
                {/* Guardian 2 */}
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-200">Parent/Guardian 2 (Optional)</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="guardian2-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                        <input type="text" name="name" id="guardian2-name" value={formData.guardians[1].name} onChange={(e) => handleGuardianChange(1, e)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                     <div>
                        <label htmlFor="guardian2-relationship" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Relationship</label>
                        <select name="relationship" id="guardian2-relationship" value={formData.guardians[1].relationship} onChange={(e) => handleGuardianChange(1, e)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                            <option>Mother</option>
                            <option>Father</option>
                            <option>Guardian</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="guardian2-phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                        <input type="tel" name="phone" id="guardian2-phone" value={formData.guardians[1].phone} onChange={(e) => handleGuardianChange(1, e)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="guardian2-idNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">National ID Number</label>
                        <input type="text" name="idNumber" id="guardian2-idNumber" value={formData.guardians[1].idNumber} onChange={(e) => handleGuardianChange(1, e)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                     <div>
                        <label htmlFor="guardian2-nationality" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nationality</label>
                        <input type="text" name="nationality" id="guardian2-nationality" value={formData.guardians[1].nationality} onChange={(e) => handleGuardianChange(1, e)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end items-center space-x-3 rounded-b-lg mt-auto">
            <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
                Cancel
            </button>
            <button
                type="submit"
                disabled={isSaving}
                className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-brand-blue border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
                {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentFormModal;