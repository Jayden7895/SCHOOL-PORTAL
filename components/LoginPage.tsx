import React, { useState } from 'react';
import type { UserRole } from '../types';
import LandingHeader from './landing/LandingHeader';
import HeroSection from './landing/HeroSection';
import ServicesSection from './landing/ServicesSection';
import AboutSection from './landing/AboutSection';
import StaffSection from './landing/StaffSection';
import GallerySection from './landing/GallerySection';
import BlogSection from './landing/BlogSection';
import ContactSection from './landing/ContactSection';
import LandingFooter from './landing/LandingFooter';
import EnrollmentPage from './EnrollmentPage';
import PrivacyPolicy from './legal/PrivacyPolicy';
import TermsOfService from './legal/TermsOfService';

interface LoginPageProps {
  onLogin: (role: UserRole) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [view, setView] = useState<'landing' | 'enrollment' | 'privacy' | 'terms'>('landing');

  const showEnrollment = () => setView('enrollment');
  const showLanding = () => setView('landing');
  const showPrivacy = () => setView('privacy');
  const showTerms = () => setView('terms');

  if (view === 'enrollment') {
    return <EnrollmentPage onBack={showLanding} />;
  }

  if (view === 'privacy') {
    return <PrivacyPolicy onBack={showLanding} />;
  }

  if (view === 'terms') {
    return <TermsOfService onBack={showLanding} />;
  }

  return (
    <div className="bg-gray-100 dark:bg-gray-900">
      <LandingHeader onEnrollClick={showEnrollment} />
      <main>
        <HeroSection onLogin={onLogin} />
        <ServicesSection />
        <AboutSection onEnrollClick={showEnrollment} />
        <StaffSection />
        <GallerySection />
        <BlogSection />
        <ContactSection />
      </main>
      <LandingFooter onPrivacyClick={showPrivacy} onTermsClick={showTerms} />
    </div>
  );
};

export default LoginPage;