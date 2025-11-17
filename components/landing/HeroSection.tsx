import React, { useState } from 'react';
import type { UserRole } from '../../types';
import { UserCircleIcon, LockClosedIcon, EnvelopeIcon } from '../icons/Icons';

interface HeroSectionProps {
  onLogin: (role: UserRole) => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onLogin }) => {
    const [view, setView] = useState<'login' | 'signup'>('login');
    const [selectedRole, setSelectedRole] = useState<UserRole>('student');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin(selectedRole);
    };

    const handleSignUp = (e: React.FormEvent) => {
        e.preventDefault();
        alert('Sign up successful! Please proceed to log in.');
        setView('login');
    };

    const InputWithIcon: React.FC<{ icon: React.ReactNode;[x: string]: any; }> = ({ icon, ...props }) => (
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            {icon}
        </div>
        <input 
            {...props}
            className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 pl-10 p-3 focus:border-brand-blue focus:outline-none focus:ring-brand-blue sm:text-sm transition duration-150 ease-in-out"
        />
      </div>
    );

    const LoginForm = () => (
        <form className="space-y-6" onSubmit={handleLogin}>
            <div className="space-y-4">
                <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                    className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 text-gray-900 dark:text-white p-3 focus:border-brand-blue focus:outline-none focus:ring-brand-blue sm:text-sm"
                >
                    <option value="student">I am a Student</option>
                    <option value="parent">I am a Parent</option>
                    <option value="teacher">I am a Teacher</option>
                    <option value="it_technician">I am Staff (IT)</option>
                    <option value="admin">I am an Administrator</option>
                </select>
                <InputWithIcon 
                    icon={<UserCircleIcon className="h-5 w-5 text-gray-400" />}
                    type="text"
                    autoComplete="username"
                    required
                    placeholder="Username"
                    defaultValue={selectedRole}
                />
                <InputWithIcon 
                    icon={<LockClosedIcon className="h-5 w-5 text-gray-400" />}
                    type="password"
                    autoComplete="current-password"
                    required
                    placeholder="Password"
                    defaultValue="password"
                />
            </div>
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-blue" />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">Remember me</label>
                </div>
                <div className="text-sm">
                    <a href="#" className="font-medium text-brand-blue hover:text-blue-500">Forgot password?</a>
                </div>
            </div>
            <div>
                <button type="submit" className="group relative flex w-full justify-center rounded-md border border-transparent bg-brand-blue py-3 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 dark:focus:ring-offset-gray-800">
                    Sign In
                </button>
            </div>
            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                Don't have an account?{' '}
                <button type="button" onClick={() => setView('signup')} className="font-medium text-brand-blue hover:text-blue-500 focus:outline-none">Sign up</button>
            </p>
        </form>
    );

    const SignupForm = () => (
         <form className="space-y-6" onSubmit={handleSignUp}>
            <div className="space-y-4">
                <InputWithIcon icon={<UserCircleIcon className="h-5 w-5 text-gray-400" />} type="text" required placeholder="Full Name" />
                <InputWithIcon icon={<EnvelopeIcon className="h-5 w-5 text-gray-400" />} type="email" required placeholder="Email Address" />
                <InputWithIcon icon={<LockClosedIcon className="h-5 w-5 text-gray-400" />} type="password" required placeholder="Create Password" />
            </div>
            <div>
                <button type="submit" className="group relative flex w-full justify-center rounded-md border border-transparent bg-brand-green py-3 px-4 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-brand-green focus:ring-offset-2 dark:focus:ring-offset-gray-800">
                    Create Account
                </button>
            </div>
            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                Already have an account?{' '}
                <button type="button" onClick={() => setView('login')} className="font-medium text-brand-blue hover:text-blue-500 focus:outline-none">Sign in</button>
            </p>
        </form>
    );

    return (
        <section id="home" className="relative bg-cover bg-center min-h-screen flex items-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1618641993213-820839a845a7?q=80&w=2832&auto=format&fit=crop')" }}>
            <div className="absolute inset-0 bg-black bg-opacity-50"></div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="grid md:grid-cols-2 gap-16 items-center">
                    <div className="text-white text-center md:text-left">
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
                            <span className="block">Kenya School Portal</span>
                            <span className="block text-brand-yellow">Excellence in Education</span>
                        </h1>
                        <p className="mt-6 text-lg sm:text-xl max-w-2xl mx-auto md:mx-0">
                            A gateway to your child's academic journey. Track performance, communicate with teachers, and stay updated with school events, all in one place.
                        </p>
                    </div>
                    <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-lg p-8 rounded-2xl shadow-2xl">
                        <h2 className="text-center text-2xl font-bold tracking-tight text-white mb-2">
                           {view === 'login' ? 'Portal Access' : 'Register Now'}
                        </h2>
                        {view === 'login' ? <LoginForm /> : <SignupForm />}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
