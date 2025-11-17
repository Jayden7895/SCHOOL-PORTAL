import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MenuIcon, BellIcon, SearchIcon, XIcon, AcademicCapIcon } from './icons/Icons';
import type { Notification, User } from '../types';

interface HeaderProps {
  toggleSidebar: () => void;
  setCurrentView: (view: string) => void;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  onLogout: () => void;
  user: User;
  onNavigateHome: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar, setCurrentView, notifications, setNotifications, onLogout, user, onNavigateHome }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  const handleSettingsClick = () => {
    setCurrentView('settings');
    setIsProfileOpen(false);
  }

  const handleProfileClick = () => {
    setCurrentView('profile');
    setIsProfileOpen(false);
  }

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);

  const handleMarkAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-white dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center">
        <button onClick={toggleSidebar} className="text-gray-500 dark:text-gray-400 focus:outline-none lg:hidden">
          <MenuIcon />
        </button>
        
        <button 
          onClick={onNavigateHome} 
          className="flex items-center text-gray-800 dark:text-white focus:outline-none ml-4 lg:ml-0"
          aria-label="Go to dashboard"
        >
            <AcademicCapIcon className="w-8 h-8 text-brand-blue" />
            <span className="ml-2 text-xl font-semibold hidden md:block">School Portal</span>
        </button>

        <div className="relative ml-6">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
             <SearchIcon />
          </span>
          <input
            className="w-32 sm:w-64 md:w-80 form-input py-2 pl-10 pr-4 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-md focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-brand-blue focus:outline-none"
            type="text"
            placeholder="Search"
          />
        </div>
      </div>
      <div className="flex items-center">
        <div className="relative" ref={notificationsRef}>
          <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative flex text-gray-600 dark:text-gray-300 hover:text-brand-blue dark:hover:text-brand-blue focus:outline-none mx-4">
            <BellIcon />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-red text-xs text-white">
                {unreadCount}
              </span>
            )}
          </button>
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-20 overflow-hidden">
              <div className="p-4 flex justify-between items-center border-b dark:border-gray-700">
                <h4 className="font-semibold text-gray-800 dark:text-gray-100">Notifications</h4>
                {unreadCount > 0 && <button onClick={handleMarkAllAsRead} className="text-sm text-brand-blue hover:underline">Mark all as read</button>}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length > 0 ? notifications.map(notification => (
                  <div key={notification.id} className={`p-4 border-b border-gray-100 dark:border-gray-700 flex items-start gap-3 ${!notification.read ? 'bg-blue-50 dark:bg-gray-700/50' : ''}`}>
                    <div className="flex-shrink-0 mt-1 h-2 w-2 rounded-full bg-brand-blue" style={{ opacity: notification.read ? 0 : 1 }}></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{notification.message}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{new Date(notification.timestamp).toLocaleString()}</p>
                    </div>
                    {!notification.read && (
                      <button onClick={() => handleMarkAsRead(notification.id)} className="text-xs text-gray-500 hover:text-gray-800 dark:hover:text-gray-200" title="Mark as read">
                        <XIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )) : (
                   <p className="text-center text-gray-500 dark:text-gray-400 py-6">No new notifications</p>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="relative block h-10 w-10 rounded-full overflow-hidden border-2 border-gray-300 dark:border-gray-500 focus:outline-none focus:border-brand-blue"
          >
            <img
              className="h-full w-full object-cover"
              src={user.avatarUrl}
              alt="Your avatar"
            />
          </button>
           {isProfileOpen && (
            <div 
              className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md overflow-hidden shadow-xl z-10 transition-all duration-200 ease-out"
              style={{ transformOrigin: 'top right' }}
            >
              <button onClick={handleProfileClick} className="w-full text-left block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-brand-blue hover:text-white dark:hover:bg-brand-blue transition-colors duration-150">
                Your Profile
              </button>
              <button onClick={handleSettingsClick} className="w-full text-left block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-brand-blue hover:text-white dark:hover:bg-brand-blue transition-colors duration-150">
                Settings
              </button>
              <button onClick={onLogout} className="w-full text-left block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-brand-blue hover:text-white dark:hover:bg-brand-blue transition-colors duration-150">
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;