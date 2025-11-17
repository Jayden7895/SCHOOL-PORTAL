import React from 'react';

const galleryImages = [
    'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=2940&auto=format&fit=crop', // library
    'https://images.unsplash.com/photo-1596496181848-3091d43118ee?q=80&w=2940&auto=format&fit=crop', // students outdoors
    'https://images.unsplash.com/photo-1581078426770-5d33621434c7?q=80&w=2940&auto=format&fit=crop', // computer lab
    'https://images.unsplash.com/photo-1526233139043-453FF4180451?q=80&w=2940&auto=format&fit=crop', // sports
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2940&auto=format&fit=crop', // graduation
    'https://images.unsplash.com/photo-1576765608866-5b518331398c?q=80&w=2940&auto=format&fit=crop', // science class
];

const GallerySection: React.FC = () => {
    return (
        <section id="gallery" className="py-20 bg-white dark:bg-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-brand-blue tracking-wide uppercase">Gallery</h2>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-4xl">
                        A Glimpse of Our Campus Life
                    </p>
                </div>
                <div className="mt-12 grid grid-cols-2 md:grid-cols-3 gap-4">
                    {galleryImages.map((src, index) => (
                        <div key={index} className="overflow-hidden rounded-lg shadow-lg">
                            <img src={src} alt={`Gallery image ${index + 1}`} className="w-full h-full object-cover aspect-video hover:scale-105 transition-transform duration-300" />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default GallerySection;