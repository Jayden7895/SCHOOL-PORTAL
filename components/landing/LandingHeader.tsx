import React, { useState } from 'react';
import { AcademicCapIcon, MenuIcon, XIcon } from '../icons/Icons';

const NavLink: React.FC<{ href: string; children: React.ReactNode; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void }> = ({ href, children, onClick }) => (
    <a
        href={href}
        onClick={onClick}
        className="text-gray-600 dark:text-gray-300 hover:text-brand-blue dark:hover:text-brand-blue px-3 py-2 rounded-md text-sm font-medium transition-colors"
    >
        {children}
    </a>
);

interface LandingHeaderProps {
    onEnrollClick: () => void;
}

const LandingHeader: React.FC<LandingHeaderProps> = ({ onEnrollClick }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
        e.preventDefault();
        const element = document.getElementById(sectionId);
        if (element) {
            window.scrollTo({
                top: element.offsetTop - 64, // offset for header height
                behavior: 'smooth'
            });
        }
        setIsMenuOpen(false);
    };

    const navItems = [
        { id: 'services', name: 'Services' },
        { id: 'about', name: 'About' },
        { id: 'staff', name: 'Our Staff' },
        { id: 'gallery', name: 'Gallery' },
        { id: 'blog', name: 'Blog' },
        { id: 'contact', name: 'Contact' },
    ];

    return (
        <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm sticky top-0 z-40 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                             <a href="#home" onClick={(e) => scrollToSection(e, 'home')} className="flex items-center text-gray-800 dark:text-white">
                                <AcademicCapIcon className="h-8 w-8 text-brand-blue" />
                                <span className="ml-2 font-bold text-xl">Kenya School</span>
                            </a>
                        </div>
                    </div>
                    <div className="hidden md:block">
                        <div className="ml-10 flex items-center">
                            {navItems.map(item => (
                                <NavLink key={item.id} href={`#${item.id}`} onClick={(e) => scrollToSection(e, item.id)}>
                                    {item.name}
                                </NavLink>
                            ))}
                             <button
                                onClick={onEnrollClick}
                                className="ml-4 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-brand-green hover:bg-green-600 transition-colors"
                            >
                                Enroll Now
                            </button>
                        </div>
                    </div>
                    <div className="-mr-2 flex md:hidden">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            type="button"
                            className="bg-white dark:bg-gray-800 inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 focus:ring-brand-blue"
                            aria-controls="mobile-menu"
                            aria-expanded="false"
                        >
                            <span className="sr-only">Open main menu</span>
                            {isMenuOpen ? <XIcon /> : <MenuIcon />}
                        </button>
                    </div>
                </div>
            </div>

            {isMenuOpen && (
                <div className="md:hidden" id="mobile-menu">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navItems.map(item => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                onClick={(e) => scrollToSection(e, item.id)}
                                className="text-gray-600 dark:text-gray-300 hover:text-brand-blue dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                            >
                                {item.name}
                            </a>
                        ))}
                         <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); onEnrollClick(); setIsMenuOpen(false); }}
                            className="bg-brand-green text-white block px-3 py-2 rounded-md text-base font-medium text-center"
                        >
                            Enroll Now
                        </a>
                    </div>
                </div>
            )}
        </header>
    );
};

export default LandingHeader;