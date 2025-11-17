import React, { useState } from 'react';
import { XIcon } from './icons/Icons';
import type { CommunicationLog } from '../types';

interface CommunicationLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (logData: Omit<CommunicationLog, 'id' | 'date' | 'loggedBy'>) => Promise<void>;
  guardianName: string;
  studentName: string;
}

const CommunicationLogModal: React.FC<CommunicationLogModalProps> = ({
  isOpen,
  onClose,
  onSave,
  guardianName,
  studentName,
}) => {
  const [type, setType] = useState<CommunicationLog['type']>('Phone Call');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      alert('Please enter some notes for the log.');
      return;
    }
    setIsSaving(true);
    try {
      await onSave({ type, notes });
      setType('Phone Call');
      setNotes('');
    } catch (error) {
      console.error('Failed to save communication log:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg m-4">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                Log Communication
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
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              For: <strong>{guardianName}</strong> (Guardian of {studentName})
            </p>
            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="log-type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Contact Type
                </label>
                <select
                  id="log-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as CommunicationLog['type'])}
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm"
                >
                  <option>Phone Call</option>
                  <option>Email</option>
                  <option>SMS</option>
                  <option>In-Person Meeting</option>
                </select>
              </div>
              <div>
                <label htmlFor="log-notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Notes
                </label>
                <textarea
                  id="log-notes"
                  rows={5}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Summarize the conversation here..."
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm"
                />
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end items-center space-x-3 rounded-b-lg">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-brand-blue border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:bg-blue-400"
            >
              {isSaving ? 'Saving...' : 'Save Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CommunicationLogModal;