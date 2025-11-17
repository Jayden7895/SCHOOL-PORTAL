import React from 'react';
import { BuildingLibraryIcon, BeakerIcon, TrophyIcon } from '../icons/Icons';

const ServiceCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        <div className="flex-shrink-0 mb-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-brand-blue text-white">
                {icon}
            </div>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">{title}</h3>
        <p className="mt-2 text-base text-gray-500 dark:text-gray-400">{description}</p>
    </div>
);

const ServicesSection: React.FC = () => {
    return (
        <section id="services" className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-brand-blue tracking-wide uppercase">Our Services</h2>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-4xl">
                        Facilities Designed for Success
                    </p>
                    <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500 dark:text-gray-400">
                        We provide state-of-the-art facilities to ensure students have the best learning environment.
                    </p>
                </div>
                <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    <ServiceCard
                        icon={<BeakerIcon />}
                        title="Modern Science Labs"
                        description="Fully equipped chemistry, physics, and biology labs to foster practical learning and experimentation."
                    />
                    <ServiceCard
                        icon={<BuildingLibraryIcon />}
                        title="Well-Stocked Library"
                        description="A vast collection of books, journals, and digital resources to support research and reading habits."
                    />
                    <ServiceCard
                        icon={<TrophyIcon />}
                        title="Sports Program"
                        description="Excellent sports facilities and coaching for various games to promote physical fitness and teamwork."
                    />
                </div>
            </div>
        </section>
    );
};

export default ServicesSection;