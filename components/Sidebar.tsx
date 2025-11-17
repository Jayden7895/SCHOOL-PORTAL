import React from 'react';
import { AcademicCapIcon, ChartBarIcon, UsersIcon, CurrencyDollarIcon, BellIcon, CogIcon, XIcon, PencilSquareIcon, BriefcaseIcon, ClipboardDocumentListIcon, ClipboardDocumentCheckIcon, UserGroupIcon, CalendarDaysIcon, NewspaperIcon, DocumentTextIcon } from './icons/Icons';
import type { User } from '../types';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentView: string;
  setCurrentView: (view: string) => void;
  user: User;
}

const NavLink: React.FC<{ icon: React.ReactNode; text: string; active?: boolean; onClick: () => void; }> = ({ icon, text, active, onClick }) => (
  <a
    href="#"
    onClick={(e) => {
        e.preventDefault();
        onClick();
    }}
    className={`flex items-center px-4 py-3 text-gray-100 transition-colors duration-200 transform rounded-md hover:bg-gray-700 ${active ? 'bg-gray-700' : ''}`}
  >
    {icon}
    <span className="mx-4 font-medium">{text}</span>
  </a>
);

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, currentView, setCurrentView, user }) => {
  
  const getDashboardView = () => {
    switch (user.role) {
      case 'Administrator': return 'admin-dashboard';
      case 'Teacher': return 'teacher-dashboard';
      case 'IT Technician': return 'manage-blog';
      default: return 'student-dashboard';
    }
  }

  const handleNav = (view: string) => {
    setCurrentView(view);
    setIsOpen(false);
  }

  return (
    <>
      <div className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${isOpen ? 'block' : 'hidden'}`} onClick={() => setIsOpen(false)}></div>
      <div className={`fixed inset-y-0 left-0 z-30 w-64 px-4 py-5 overflow-y-auto bg-gray-800 dark:bg-gray-900 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0 ${isOpen ? 'translate-x-0 ease-out' : '-translate-x-full ease-in'}`}>
        <div className="flex items-center justify-between">
            <div className="flex items-center">
                <AcademicCapIcon className="w-8 h-8 text-white" />
                <span className="ml-2 text-2xl font-semibold text-white">School Portal</span>
            </div>
            <button className="lg:hidden text-gray-400" onClick={() => setIsOpen(false)}>
                <XIcon />
            </button>
        </div>

        <nav className="mt-10">
          <NavLink icon={<ChartBarIcon />} text="Dashboard" active={currentView.includes('dashboard') || currentView === 'manage-blog'} onClick={() => handleNav(getDashboardView())} />
          
          {['Student', 'Parent', 'Administrator', 'Teacher'].includes(user.role) && (
            <>
              <NavLink icon={<AcademicCapIcon />} text="Academics" active={currentView === 'academics'} onClick={() => handleNav('academics')} />
              <NavLink icon={<DocumentTextIcon />} text="Assignments" active={currentView === 'assignments'} onClick={() => handleNav('assignments')} />
            </>
          )}

          {['Administrator', 'Teacher'].includes(user.role) && (
            <>
              <NavLink icon={<PencilSquareIcon />} text="Mark Entry" active={currentView === 'mark-entry'} onClick={() => handleNav('mark-entry')} />
              <NavLink icon={<ClipboardDocumentCheckIcon />} text="Attendance" active={currentView === 'attendance'} onClick={() => handleNav('attendance')} />
            </>
          )}
          
          {['IT Technician'].includes(user.role) && (
            <NavLink icon={<NewspaperIcon />} text="Manage Blog" active={currentView === 'manage-blog'} onClick={() => handleNav('manage-blog')} />
          )}

          {['Teacher'].includes(user.role) && (
             <NavLink icon={<CalendarDaysIcon />} text="My Timetable" active={currentView === 'my-timetable'} onClick={() => handleNav('my-timetable')} />
          )}

          {['Administrator'].includes(user.role) && (
            <>
              <NavLink icon={<UsersIcon />} text="Students" active={currentView === 'manage-students'} onClick={() => handleNav('manage-students')} />
              <NavLink icon={<BriefcaseIcon />} text="Staff" active={currentView === 'manage-staff'} onClick={() => handleNav('manage-staff')} />
              <NavLink icon={<UserGroupIcon />} text="Parents/Guardians" active={currentView === 'manage-guardians'} onClick={() => handleNav('manage-guardians')} />
              <NavLink icon={<CalendarDaysIcon />} text="Timetable" active={currentView === 'timetable'} onClick={() => handleNav('timetable')} />
              <NavLink icon={<ClipboardDocumentListIcon />} text="User Monitoring" active={currentView === 'activity-log'} onClick={() => handleNav('activity-log')} />
            </>
          )}

          {['Administrator', 'Parent', 'Student'].includes(user.role) && (
            <NavLink icon={<CurrencyDollarIcon />} text="Finance" active={currentView === 'finance'} onClick={() => handleNav('finance')} />
          )}
          
          {['Administrator', 'Teacher'].includes(user.role) &&
            <NavLink icon={<BellIcon />} text="Communication" active={currentView === 'communication'} onClick={() => handleNav('communication')} />
          }
          
          {['Administrator', 'Teacher', 'IT Technician'].includes(user.role) && (
            <NavLink icon={<CogIcon />} text="Settings" active={currentView === 'settings'} onClick={() => handleNav('settings')} />
          )}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;