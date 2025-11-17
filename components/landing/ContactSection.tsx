import React from 'react';
import { MapPinIcon, PhoneIcon, EnvelopeIcon } from '../icons/Icons';

const ContactSection: React.FC = () => {
    return (
        <section id="contact" className="py-20 bg-white dark:bg-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-brand-blue tracking-wide uppercase">Contact Us</h2>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-4xl">
                        Get In Touch
                    </p>
                </div>
                <div className="mt-12 grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <div className="flex items-start space-x-4 mb-6">
                            <MapPinIcon className="w-6 h-6 text-brand-blue flex-shrink-0 mt-1" />
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Our Address</h3>
                                <p className="text-gray-500 dark:text-gray-400">123 School Road, Nairobi, Kenya</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4 mb-6">
                            <PhoneIcon className="w-6 h-6 text-brand-blue flex-shrink-0 mt-1" />
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Call Us</h3>
                                <p className="text-gray-500 dark:text-gray-400">+254 700 123 456</p>
                            </div>
                        </div>
                         <div className="flex items-start space-x-4">
                            <EnvelopeIcon className="w-6 h-6 text-brand-blue flex-shrink-0 mt-1" />
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Email Us</h3>
                                <p className="text-gray-500 dark:text-gray-400">info@kenyaschool.ac.ke</p>
                            </div>
                        </div>
                    </div>
                     <div className="rounded-lg overflow-hidden shadow-lg">
                        <img src="https://i.stack.imgur.com/39121.png" alt="Map of school location" className="w-full h-full object-cover"/>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;