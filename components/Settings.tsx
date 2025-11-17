import React, { useState, useEffect } from 'react';
import { UserCircleIcon, ShieldCheckIcon, BellIcon, SunIcon, EyeIcon, EyeSlashIcon } from './icons/Icons';
import type { User } from '../types';

interface SettingsProps {
    user: User;
    theme: 'light' | 'dark';
    setTheme: (theme: 'light' | 'dark') => void;
}

const ProfileSettings: React.FC<{user: User}> = ({ user }) => {
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        // Simulate API call
        setTimeout(() => {
            setIsSaving(false);
            setSuccessMessage('Profile updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
            // In a real app you'd likely update a global user state here
        }, 1000);
    };

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Profile</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1 mb-6">This information will be displayed publicly so be careful what you share.</p>
            <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                    <input type="text" name="fullName" id="fullName" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
                    <input type="email" name="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                </div>
                 {successMessage && <div className="text-sm text-green-600">{successMessage}</div>}
                 <div className="flex justify-end">
                    <button type="submit" disabled={isSaving} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:bg-gray-400 dark:disabled:bg-gray-500 disabled:cursor-not-allowed">
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};

const SecuritySettings = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState('');

    const passwordCriteria = {
        length: newPassword.length >= 8,
        uppercase: /[A-Z]/.test(newPassword),
        lowercase: /[a-z]/.test(newPassword),
        number: /[0-9]/.test(newPassword),
        special: /[^A-Za-z0-9]/.test(newPassword),
    };
    
    const isPasswordValid = Object.values(passwordCriteria).every(Boolean);
    const passwordsMatch = newPassword && newPassword === confirmPassword;
    const canSubmit = isPasswordValid && passwordsMatch && currentPassword;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSuccess('');
        setError(null);
        if (!canSubmit) {
            setError('Please correct the errors before submitting.');
            return;
        }
        console.log("Password changed successfully");
        setSuccess('Password changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setSuccess(''), 4000);
    };

    const PasswordCriteriaItem: React.FC<{met: boolean, text: string}> = ({ met, text }) => (
        <li className={`flex items-center text-sm ${met ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
            <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                {met ? <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /> : <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />}
            </svg>
            {text}
        </li>
    );

    const PasswordInput: React.FC<{id: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, show: boolean, onToggle: () => void}> = ({ id, value, onChange, show, onToggle }) => (
      <div className="relative">
        <input 
          type={show ? 'text' : 'password'}
          name={id} id={id}
          value={value} onChange={onChange}
          className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm"
        />
        <button type="button" onClick={onToggle} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
          {show ? <EyeSlashIcon /> : <EyeIcon />}
        </button>
      </div>
    );

    return (
     <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Security</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1 mb-6">Update your password here. Choose a strong one!</p>
        <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
                <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
                <PasswordInput id="currentPassword" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} show={showCurrent} onToggle={() => setShowCurrent(!showCurrent)} />
            </div>
            <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
                <PasswordInput id="newPassword" value={newPassword} onChange={e => setNewPassword(e.target.value)} show={showNew} onToggle={() => setShowNew(!showNew)} />
                {newPassword && (
                    <ul className="mt-2 space-y-1">
                        <PasswordCriteriaItem met={passwordCriteria.length} text="At least 8 characters" />
                        <PasswordCriteriaItem met={passwordCriteria.lowercase} text="At least one lowercase letter" />
                        <PasswordCriteriaItem met={passwordCriteria.uppercase} text="At least one uppercase letter" />
                        <PasswordCriteriaItem met={passwordCriteria.number} text="At least one number" />
                        <PasswordCriteriaItem met={passwordCriteria.special} text="At least one special character" />
                    </ul>
                )}
            </div>
            <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm New Password</label>
                <PasswordInput id="confirmPassword" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} show={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} />
                {confirmPassword && !passwordsMatch && (
                     <p className="mt-1 text-sm text-red-600">Passwords do not match.</p>
                )}
            </div>

            {success && <p className="text-sm text-green-600">{success}</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            
            <div className="flex justify-end">
                <button type="submit" disabled={!canSubmit} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:bg-gray-400 dark:disabled:bg-gray-500 disabled:cursor-not-allowed">
                    Change Password
                </button>
            </div>
        </form>
    </div>
    )
};

const Toggle: React.FC<{ label: string; description: string; enabled: boolean; setEnabled: (e: boolean) => void;}> = ({ label, description, enabled, setEnabled }) => (
    <div className="flex items-center justify-between">
        <div>
            <h4 className="text-md font-medium text-gray-800 dark:text-gray-200">{label}</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <button
            type="button"
            className={`${enabled ? 'bg-brand-blue' : 'bg-gray-200 dark:bg-gray-600'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2`}
            role="switch"
            aria-checked={enabled}
            onClick={() => setEnabled(!enabled)}
        >
            <span
                aria-hidden="true"
                className={`${enabled ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
            />
        </button>
    </div>
);


const NotificationSettings = () => {
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [pushNotifications, setPushNotifications] = useState(false);

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Notifications</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1 mb-6">Manage how you receive notifications from the portal.</p>
            <div className="space-y-6">
                <Toggle label="Email Notifications" description="Get emails about grades, attendance, and announcements." enabled={emailNotifications} setEnabled={setEmailNotifications} />
                 <hr className="dark:border-gray-600" />
                <Toggle label="Push Notifications" description="Get push notifications on your devices (coming soon)." enabled={pushNotifications} setEnabled={setPushNotifications} />
            </div>
        </div>
    );
};

const AppearanceSettings: React.FC<{ theme: 'light' | 'dark'; setTheme: (theme: 'light' | 'dark') => void; }> = ({ theme, setTheme }) => {
    return (
         <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Appearance</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1 mb-6">Customize the look and feel of the application.</p>
            <fieldset>
                <legend className="sr-only">Theme</legend>
                <div className="space-y-4">
                    <div onClick={() => setTheme('light')} className={`relative flex items-start rounded-lg border p-4 cursor-pointer ${theme === 'light' ? 'bg-blue-50 dark:bg-blue-900/50 border-brand-blue' : 'border-gray-300 dark:border-gray-600'}`}>
                        <div className="flex h-5 items-center">
                            <input id="theme-light" name="theme" type="radio" checked={theme === 'light'} onChange={() => setTheme('light')} className="h-4 w-4 border-gray-300 text-brand-blue focus:ring-brand-blue" />
                        </div>
                        <div className="ml-3 text-sm">
                            <label htmlFor="theme-light" className="font-medium text-gray-700 dark:text-gray-200">Light Mode</label>
                            <p className="text-gray-500 dark:text-gray-400">The default theme, great for bright environments.</p>
                        </div>
                    </div>
                     <div onClick={() => setTheme('dark')} className={`relative flex items-start rounded-lg border p-4 cursor-pointer ${theme === 'dark' ? 'bg-blue-50 dark:bg-blue-900/50 border-brand-blue' : 'border-gray-300 dark:border-gray-600'}`}>
                        <div className="flex h-5 items-center">
                            <input id="theme-dark" name="theme" type="radio" checked={theme === 'dark'} onChange={() => setTheme('dark')} className="h-4 w-4 border-gray-300 text-brand-blue focus:ring-brand-blue" />
                        </div>
                        <div className="ml-3 text-sm">
                            <label htmlFor="theme-dark" className="font-medium text-gray-700 dark:text-gray-200">Dark Mode</label>
                            <p className="text-gray-500 dark:text-gray-400">A darker theme, easier on the eyes at night.</p>
                        </div>
                    </div>
                </div>
            </fieldset>
        </div>
    );
};


const SettingsTab: React.FC<{ icon: React.ReactNode; text: string; active: boolean; onClick: () => void; }> = ({ icon, text, active, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${active ? 'bg-blue-100 text-brand-blue dark:bg-blue-900/50' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
    >
        {icon}
        <span className="ml-3">{text}</span>
    </button>
);


const Settings: React.FC<SettingsProps> = ({ user, theme, setTheme }) => {
  const [activeTab, setActiveTab] = useState('profile');

  const renderContent = () => {
    switch (activeTab) {
      case 'profile': return <ProfileSettings user={user} />;
      case 'security': return <SecuritySettings />;
      case 'notifications': return <NotificationSettings />;
      case 'appearance': return <AppearanceSettings theme={theme} setTheme={setTheme} />;
      default: return <ProfileSettings user={user} />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your account settings and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
        <aside className="md:w-1/4 lg:w-1/5">
          <nav className="space-y-1">
            <SettingsTab icon={<UserCircleIcon className="w-5 h-5"/>} text="Profile" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
            <SettingsTab icon={<ShieldCheckIcon className="w-5 h-5"/>} text="Security" active={activeTab === 'security'} onClick={() => setActiveTab('security')} />
            <SettingsTab icon={<BellIcon className="w-5 h-5"/>} text="Notifications" active={activeTab === 'notifications'} onClick={() => setActiveTab('notifications')} />
            <SettingsTab icon={<SunIcon className="w-5 h-5"/>} text="Appearance" active={activeTab === 'appearance'} onClick={() => setActiveTab('appearance')} />
          </nav>
        </aside>

        <div className="md:w-3/4 lg:w-4/5">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm min-h-[400px]">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;