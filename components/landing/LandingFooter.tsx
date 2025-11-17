import React from 'react';

interface LandingFooterProps {
    onPrivacyClick: () => void;
    onTermsClick: () => void;
}

const LandingFooter: React.FC<LandingFooterProps> = ({ onPrivacyClick, onTermsClick }) => {
    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, handler: () => void) => {
        e.preventDefault();
        handler();
    };

    return (
        <footer className="bg-gray-800 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="xl:grid xl:grid-cols-3 xl:gap-8">
                    <div className="space-y-8 xl:col-span-1">
                        <h3 className="text-white text-lg font-semibold">Kenya School</h3>
                        <p className="text-gray-400 text-base">
                            Nurturing the leaders of tomorrow since 1974.
                        </p>
                    </div>
                    <div className="mt-8 grid grid-cols-2 gap-8 xl:mt-0 xl:col-span-2">
                        <div className="md:grid md:grid-cols-2 md:gap-8">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Quick Links</h3>
                                <ul className="mt-4 space-y-4">
                                    <li><a href="#about" className="text-base text-gray-300 hover:text-white">About</a></li>
                                    <li><a href="#blog" className="text-base text-gray-300 hover:text-white">Blog</a></li>
                                    <li><a href="#contact" className="text-base text-gray-300 hover:text-white">Contact</a></li>
                                </ul>
                            </div>
                            <div className="mt-12 md:mt-0">
                                <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Legal</h3>
                                <ul className="mt-4 space-y-4">
                                    <li><a href="#" onClick={(e) => handleClick(e, onPrivacyClick)} className="text-base text-gray-300 hover:text-white">Privacy Policy</a></li>
                                    <li><a href="#" onClick={(e) => handleClick(e, onTermsClick)} className="text-base text-gray-300 hover:text-white">Terms of Service</a></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-8 border-t border-gray-700 pt-8">
                    <p className="text-base text-gray-400 xl:text-center">&copy; {new Date().getFullYear()} Kenya School Portal. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default LandingFooter;