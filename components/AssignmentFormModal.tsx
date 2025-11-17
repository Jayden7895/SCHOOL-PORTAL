import React, { useState, useEffect } from 'react';
import type { Assignment, User } from '../types';
import { XIcon } from './icons/Icons';
import { FORMS, STREAMS, SUBJECTS } from '../services/mockData';

type AssignmentFormData = Omit<Assignment, 'id' | 'createdAt'>;

interface AssignmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: AssignmentFormData | Assignment) => Promise<void>;
  assignment?: Assignment | null;
  mode: 'add' | 'edit';
  user: User;
}

const initialFormData: Omit<AssignmentFormData, 'teacherName'> = {
  title: '',
  instructions: '',
  class: FORMS[0],
  stream: STREAMS[0],
  subject: SUBJECTS[0],
  dueDate: '',
};

const AssignmentFormModal: React.FC<AssignmentFormModalProps> = ({ isOpen, onClose, onSave, assignment, mode, user }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (mode === 'edit' && assignment) {
      setFormData({
        title: assignment.title,
        instructions: assignment.instructions,
        class: assignment.class,
        stream: assignment.stream,
        subject: assignment.subject,
        dueDate: new Date(assignment.dueDate).toISOString().substring(0, 16), // Format for datetime-local
      });
    } else {
      setFormData(initialFormData);
    }
  }, [assignment, mode, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = { ...formData, teacherName: user.name, dueDate: new Date(formData.dueDate).toISOString() };
      const dataToSave = mode === 'edit' && assignment ? { ...assignment, ...payload } : payload;
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error('Failed to save assignment:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const title = mode === 'add' ? 'Create New Assignment' : `Edit Assignment`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 transform transition-all max-h-[90vh] flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 overflow-y-auto">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{title}</h2>
              <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><XIcon /></button>
            </div>
            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
                    <select name="subject" id="subject" value={formData.subject} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                        {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Due Date</label>
                    <input type="datetime-local" name="dueDate" id="dueDate" value={formData.dueDate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                </div>
              </div>
              <div>
                <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Instructions</label>
                <textarea name="instructions" id="instructions" value={formData.instructions} onChange={handleChange} required rows={6} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end items-center space-x-3 rounded-b-lg mt-auto">
            <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500">Cancel</button>
            <button type="submit" disabled={isSaving} className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-brand-blue border border-transparent rounded-md shadow-sm hover:bg-blue-700 disabled:bg-blue-400">
              {isSaving ? 'Saving...' : 'Save Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignmentFormModal;
