import React from 'react';

interface AboutSectionProps {
    onEnrollClick: () => void;
}

const AboutSection: React.FC<AboutSectionProps> = ({ onEnrollClick }) => {
    return (
        <section id="about" className="py-20 bg-white dark:bg-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-base font-semibold text-brand-blue tracking-wide uppercase">About Our School</h2>
                        <p className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-4xl">
                            A Tradition of Educational Excellence
                        </p>
                        <p className="mt-4 text-xl text-gray-500 dark:text-gray-400">
                           For over 50 years, Kenya School has been a cornerstone of the community, providing top-tier education and fostering an environment of curiosity, integrity, and respect.
                        </p>
                        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
                            Our mission is to empower students with the knowledge and skills to succeed in a rapidly changing world. We offer a robust curriculum based on the Kenyan system, dedicated TSC-certified staff, and a wide range of extracurricular activities to ensure the holistic development for every child.
                        </p>
                        <div className="mt-8">
                            <button onClick={onEnrollClick} className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700">
                                Enroll Online Now
                            </button>
                        </div>
                    </div>
                    <div className="order-first md:order-last">
                        <img className="rounded-xl shadow-2xl w-full" src="https://images.unsplash.com/photo-1605270d17171-843758390f8b?q=80&w=2940&auto=format&fit=crop" alt="Students in classroom"/>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutSection;