import React from 'react';
import type { Announcement } from '../types';
import { XIcon } from './icons/Icons';

interface AnnouncementViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcement: Announcement | null;
}

const AnnouncementViewModal: React.FC<AnnouncementViewModalProps> = ({ isOpen, onClose, announcement }) => {
  if (!isOpen || !announcement) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcement-view-modal-title"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 transform transition-all max-h-[90vh] flex flex-col">
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex justify-between items-start">
            <div>
              <h2 id="announcement-view-modal-title" className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {announcement.subject}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Sent by: {announcement.sentBy} on {new Date(announcement.date).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              aria-label="Close modal"
            >
              <XIcon />
            </button>
          </div>
        </div>
        <div className="p-6 overflow-y-auto space-y-4">
          <div>
            <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">Recipients:</span>
            <span className="ml-2 text-sm text-gray-800 dark:text-gray-200">{announcement.recipients}</span>
          </div>
          <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
            <p className="whitespace-pre-wrap">{announcement.message}</p>
          </div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end items-center rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementViewModal;