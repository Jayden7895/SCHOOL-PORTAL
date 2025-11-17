import React from 'react';
import { EnvelopeIcon, ClockIcon } from './icons/Icons';
import type { User } from '../types';

interface ProfileProps {
  setCurrentView: (view: string) => void;
  user: User;
}

const Profile: React.FC<ProfileProps> = ({ setCurrentView, user }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">My Profile</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">View and manage your personal information.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-lg shadow-sm max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row items-center md:items-start md:space-x-8">
          <div className="flex-shrink-0 mb-6 md:mb-0">
            <img 
              className="h-32 w-32 rounded-full object-cover border-4 border-brand-blue"
              src={user.avatarUrl} 
              alt="User Avatar" 
            />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{user.name}</h2>
            <p className="text-lg text-brand-blue font-semibold">{user.role}</p>
            
            <div className="mt-6 border-t dark:border-gray-700 pt-6 space-y-4">
              <div className="flex items-center text-gray-600 dark:text-gray-300 justify-center md:justify-start">
                <EnvelopeIcon className="w-5 h-5 mr-3 text-gray-400 dark:text-gray-500" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center text-gray-600 dark:text-gray-300 justify-center md:justify-start">
                <ClockIcon className="w-5 h-5 mr-3 text-gray-400 dark:text-gray-500" />
                <span>Last login: {user.lastLogin}</span>
              </div>
            </div>

            <div className="mt-8">
              <button 
                onClick={() => setCurrentView('settings')}
                className="inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue"
              >
                Edit Profile & Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;