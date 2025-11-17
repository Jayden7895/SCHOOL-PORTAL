import React, { useState } from 'react';
import type { Announcement } from '../types';
import { PaperAirplaneIcon, ArrowDownTrayIcon, PrinterIcon } from './icons/Icons';

interface CommunicationProps {
    announcements: Announcement[];
    addAnnouncement: (announcement: Omit<Announcement, 'id' | 'date' | 'sentBy'>) => Promise<void>;
    onViewAnnouncement: (announcement: Announcement) => void;
}

const Communication: React.FC<CommunicationProps> = ({ announcements, addAnnouncement, onViewAnnouncement }) => {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [recipients, setRecipients] = useState('All Students');
    const [successMessage, setSuccessMessage] = useState('');
    const [isSending, setIsSending] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!subject || !message) {
            alert('Please fill in both subject and message.');
            return;
        }
        setIsSending(true);
        try {
            await addAnnouncement({ subject, message, recipients });
            setSubject('');
            setMessage('');
            setRecipients('All Students');
            setSuccessMessage('Announcement sent successfully!');
            setTimeout(() => setSuccessMessage(''), 4000);
        } catch (error) {
            console.error("Failed to send announcement", error);
            // Optionally, show an error message to the user
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Communication Center</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Send announcements to students, parents, and staff.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                         <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">New Announcement</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
                                <input type="text" id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" required />
                            </div>
                             <div>
                                <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
                                <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" required />
                            </div>
                            <div>
                                <label htmlFor="recipients" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Recipients</label>
                                <select id="recipients" value={recipients} onChange={(e) => setRecipients(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md shadow-sm">
                                    <option>All Students</option>
                                    <option>All Parents</option>
                                    <option>All Staff</option>
                                    <option>Form 3 Students</option>
                                    <option>Form 4 Students</option>
                                </select>
                            </div>
                            {successMessage && (
                                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-3 rounded-md text-sm" role="alert">
                                    <p>{successMessage}</p>
                                </div>
                            )}
                            <div className="flex justify-end">
                                <button type="submit" disabled={isSending} className="inline-flex items-center gap-2 justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:bg-gray-400">
                                    <PaperAirplaneIcon className="w-5 h-5" />
                                    {isSending ? 'Sending...' : 'Send'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-2">
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-4">
                            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Sent Announcements</h2>
                             <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                                <button onClick={() => alert('Downloading announcements...')} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                                    <ArrowDownTrayIcon/> Download
                                </button>
                                <button onClick={() => window.print()} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                                    <PrinterIcon/> Print
                                </button>
                            </div>
                        </div>
                        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                            {announcements.map(announcement => (
                                <button
                                    type="button"
                                    key={announcement.id}
                                    onClick={() => onViewAnnouncement(announcement)}
                                    className="w-full text-left p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold text-gray-800 dark:text-gray-100">{announcement.subject}</h3>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">To: {announcement.recipients}</p>
                                        </div>
                                        <p className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">{new Date(announcement.date).toLocaleDateString()}</p>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">{announcement.message}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">Sent by: <span className="font-medium">{announcement.sentBy}</span></p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Communication;