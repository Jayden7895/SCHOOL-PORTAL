import React, { useState, useEffect, useRef } from 'react';
import type { Staff } from '../types';
import { XIcon } from './icons/Icons';

type StaffFormData = Omit<Staff, 'id'>;

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (staffData: StaffFormData | Staff) => Promise<void>;
  staffMember?: Staff | null;
  mode: 'add' | 'edit';
}

const initialFormData: StaffFormData = {
  name: '',
  role: 'Teacher',
  subject: '',
  email: '',
  phone: '',
  avatarUrl: '',
};

const StaffFormModal: React.FC<StaffFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  staffMember,
  mode,
}) => {
  const [formData, setFormData] = useState<StaffFormData>(initialFormData);
  const [isSaving, setIsSaving] = useState(false);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode === 'edit' && staffMember) {
      setFormData({
        name: staffMember.name,
        role: staffMember.role,
        subject: staffMember.subject || '',
        email: staffMember.email,
        phone: staffMember.phone,
        avatarUrl: staffMember.avatarUrl,
      });
    } else {
      setFormData(initialFormData);
    }
    setFileError('');
  }, [staffMember, mode, isOpen]);

  if (!isOpen) return null;
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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
        setFormData(prev => ({ ...prev, avatarUrl: reader.result as string }));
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
      const dataToSave = mode === 'edit' && staffMember ? { ...staffMember, ...formData } : formData;
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error('Failed to save staff member:', error);
    } finally {
      setIsSaving(false);
    }
  };
  
  const title = mode === 'add' ? 'Add New Staff Member' : `Edit ${staffMember?.name}`;
  const defaultAvatar = `https://ui-avatars.com/api/?name=${formData.name.replace(' ','+') || 'New Staff'}&background=007bff&color=fff&size=96`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      aria-labelledby="staff-form-modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 transform transition-all max-h-[90vh] flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 overflow-y-auto">
            <div className="flex justify-between items-start">
                <h2 id="staff-form-modal-title" className="text-xl font-bold text-gray-800 dark:text-gray-100">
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
                        src={formData.avatarUrl || defaultAvatar}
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                        <select name="role" id="role" value={formData.role} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                            <option>Teacher</option>
                            <option>Principal</option>
                            <option>Accountant</option>
                            <option>Support Staff</option>
                        </select>
                    </div>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
                        <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number</label>
                        <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                </div>
                {formData.role === 'Teacher' && (
                     <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject Taught</label>
                        <input type="text" name="subject" id="subject" value={formData.subject} onChange={handleChange} placeholder="e.g., Mathematics" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                )}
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

export default StaffFormModal;