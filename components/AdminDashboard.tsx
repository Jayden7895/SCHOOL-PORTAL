import React from 'react';
import SummaryCard from './SummaryCard';
import { UsersIcon, BriefcaseIcon, CurrencyDollarIcon, BellIcon, PencilSquareIcon, CogIcon, UserGroupIcon, CalendarDaysIcon } from './icons/Icons';
import { schoolStats } from '../services/mockData';
import type { Announcement, Student, Staff } from '../types';

interface AdminDashboardProps {
  setCurrentView: (view: string) => void;
  announcements: Announcement[];
  students: Student[];
  staff: Staff[];
  onViewAnnouncement: (announcement: Announcement) => void;
}

const QuickActionButton: React.FC<{ icon: React.ReactNode; text: string; onClick: () => void; }> = ({ icon, text, onClick }) => (
    <button onClick={onClick} className="flex flex-col items-center justify-center p-4 bg-gray-50 hover:bg-blue-100 dark:bg-gray-700/50 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200 text-center">
        <div className="p-3 bg-white dark:bg-gray-800 rounded-full text-brand-blue shadow-sm">
         {icon}
        </div>
        <span className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-200">{text}</span>
    </button>
);


const AdminDashboard: React.FC<AdminDashboardProps> = ({ setCurrentView, announcements, students, staff, onViewAnnouncement }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Administrator Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome! Here's a summary of the school's current status.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Total Students" 
          value={String(students.length)} 
          icon={<UsersIcon />}
          color="bg-blue-500"
        />
        <SummaryCard 
          title="Total Staff" 
          value={String(staff.length)}
          icon={<BriefcaseIcon />}
          color="bg-green-500"
        />
        <SummaryCard 
          title="Fees Collected" 
          value={`${schoolStats.feesCollectedPercentage}%`}
          icon={<CurrencyDollarIcon />}
          color="bg-yellow-500"
        />
        <SummaryCard 
          title="Today's Attendance" 
          value={`${schoolStats.attendancePercentage}%`}
          icon={<UsersIcon />}
          color="bg-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
             <QuickActionButton icon={<PencilSquareIcon />} text="Enter Marks" onClick={() => setCurrentView('mark-entry')} />
             <QuickActionButton icon={<BellIcon />} text="Send Message" onClick={() => setCurrentView('communication')} />
             <QuickActionButton icon={<UsersIcon />} text="Manage Students" onClick={() => setCurrentView('manage-students')} />
             <QuickActionButton icon={<BriefcaseIcon />} text="Manage Staff" onClick={() => setCurrentView('manage-staff')} />
             <QuickActionButton icon={<UserGroupIcon />} text="Manage Parents" onClick={() => setCurrentView('manage-guardians')} />
             <QuickActionButton icon={<CalendarDaysIcon />} text="Manage Timetable" onClick={() => setCurrentView('timetable')} />
             <QuickActionButton icon={<CogIcon />} text="System Settings" onClick={() => setCurrentView('settings')} />
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Recent Announcements</h2>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                {announcements.slice(0, 5).map(announcement => (
                    <button
                        type="button"
                        key={announcement.id} 
                        onClick={() => onViewAnnouncement(announcement)}
                        className="w-full text-left p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm">{announcement.subject}</h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">To: {announcement.recipients}</p>
                            </div>
                            <p className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">{new Date(announcement.date).toLocaleDateString()}</p>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">{announcement.message.substring(0, 100)}...</p>
                    </button>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;