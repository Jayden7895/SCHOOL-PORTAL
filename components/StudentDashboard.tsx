import React, { useMemo } from 'react';
import SummaryCard from './SummaryCard';
import { ChartBarIcon, CurrencyDollarIcon, UserGroupIcon, AcademicCapIcon, BellIcon, DocumentTextIcon } from './icons/Icons';
import type { User, Student, Announcement, Assignment } from '../types';

interface StudentDashboardProps {
  user: User;
  students: Student[];
  announcements: Announcement[];
  setCurrentView: (view: string) => void;
  assignments: Assignment[];
  onViewAnnouncement: (announcement: Announcement) => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, students, announcements, setCurrentView, assignments, onViewAnnouncement }) => {
  const isParent = user.role === 'Parent';

  const relevantStudent = useMemo(() => {
    if (user.role === 'Student') {
      return students.find(s => s.name === user.name);
    }
    // For parent, default to first student in the list. A real app might have a list of children.
    return students[0]; 
  }, [user, students]);

  const latestTerm = useMemo(() => {
    if (!relevantStudent?.academicHistory || relevantStudent.academicHistory.length === 0) return null;
    return [...relevantStudent.academicHistory].sort((a, b) => b.year - a.year || b.term - a.term)[0];
  }, [relevantStudent]);

  const latestFinance = useMemo(() => {
     if (!relevantStudent?.financeHistory || relevantStudent.financeHistory.length === 0) return null;
    return [...relevantStudent.financeHistory].sort((a, b) => b.year - a.year || b.term - a.term)[0];
  }, [relevantStudent]);

  const upcomingAssignmentsCount = useMemo(() => {
    if (!relevantStudent?.assignments) return 0;
    const now = new Date();
    return relevantStudent.assignments.filter(sub => {
      const assignment = assignments.find(a => a.id === sub.assignmentId);
      return assignment && new Date(assignment.dueDate) > now && sub.status === 'Not Submitted';
    }).length;
  }, [relevantStudent, assignments]);


  const latestAnnouncement = useMemo(() => {
    if (!announcements || announcements.length === 0) return null;
    return [...announcements].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  }, [announcements]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Welcome back, {user.name}! Here is a summary for {isParent && relevantStudent ? relevantStudent.name : 'you'}.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Latest Term Grade" 
          value={latestTerm?.overall.grade || 'N/A'} 
          icon={<ChartBarIcon />}
          color="bg-blue-500"
        />
        <SummaryCard 
          title="Upcoming Assignments" 
          value={String(upcomingAssignmentsCount)}
          icon={<DocumentTextIcon />}
          color="bg-purple-500"
        />
        <SummaryCard 
          title="Outstanding Fees" 
          value={latestFinance ? `Ksh ${latestFinance.balance.toLocaleString()}` : 'N/A'}
          icon={<CurrencyDollarIcon />}
          color={latestFinance && latestFinance.balance > 0 ? "bg-red-500" : "bg-yellow-500"}
        />
        <SummaryCard 
          title="Attendance" 
          value={latestTerm && latestTerm.attendance.total > 0 ? `${((latestTerm.attendance.present / latestTerm.attendance.total) * 100).toFixed(0)}%` : 'N/A'}
          icon={<UserGroupIcon />}
          color="bg-green-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Quick Actions</h2>
          <div className="space-y-3">
             <button onClick={() => setCurrentView('academics')} className="w-full flex items-center p-3 bg-gray-50 hover:bg-blue-100 dark:bg-gray-700/50 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200">
                <AcademicCapIcon className="w-6 h-6 text-brand-blue" />
                <span className="ml-3 font-medium text-gray-700 dark:text-gray-200">View Academics</span>
             </button>
             <button onClick={() => setCurrentView('assignments')} className="w-full flex items-center p-3 bg-gray-50 hover:bg-blue-100 dark:bg-gray-700/50 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200">
                <DocumentTextIcon className="w-6 h-6 text-purple-500" />
                <span className="ml-3 font-medium text-gray-700 dark:text-gray-200">View Assignments</span>
             </button>
             <button onClick={() => setCurrentView('finance')} className="w-full flex items-center p-3 bg-gray-50 hover:bg-blue-100 dark:bg-gray-700/50 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200">
                <CurrencyDollarIcon className="w-6 h-6 text-green-500" />
                <span className="ml-3 font-medium text-gray-700 dark:text-gray-200">View Finances</span>
             </button>
             <button onClick={() => setCurrentView('communication')} className="w-full flex items-center p-3 bg-gray-50 hover:bg-blue-100 dark:bg-gray-700/50 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200">
                <BellIcon className="w-6 h-6 text-yellow-500" />
                <span className="ml-3 font-medium text-gray-700 dark:text-gray-200">Announcements</span>
             </button>
          </div>
        </div>

        {/* Recent Announcement */}
        {latestAnnouncement && (
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Latest Announcement</h2>
                <button
                    type="button"
                    onClick={() => onViewAnnouncement(latestAnnouncement)}
                    className="w-full text-left p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-600/80 transition-colors"
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-semibold text-gray-800 dark:text-gray-100">{latestAnnouncement.subject}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">To: {latestAnnouncement.recipients}</p>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">{new Date(latestAnnouncement.date).toLocaleDateString()}</p>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">{latestAnnouncement.message}</p>
                </button>
                <button onClick={() => setCurrentView('communication')} className="text-sm text-brand-blue hover:underline mt-4 block">View all announcements &rarr;</button>
            </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;