import React from 'react';

const featuredStaff = [
    {
        id: 'staff-1',
        name: 'Dr. Evelyn Kamau',
        role: 'Principal',
        imageUrl: 'https://picsum.photos/seed/evelynkamau/200'
    },
    {
        id: 'staff-2',
        name: 'Mr. David Otieno',
        role: 'Head of Science',
        subject: 'Physics',
        imageUrl: 'https://picsum.photos/seed/davidotieno/200'
    },
    {
        id: 'staff-3',
        name: 'Mrs. Aisha Wanjiru',
        role: 'Head of Arts',
        subject: 'History & Arts',
        imageUrl: 'https://picsum.photos/seed/aishawanjiru/200'
    },
    {
        id: 'staff-4',
        name: 'Mr. Samuel Koech',
        role: 'Sports Coach',
        subject: 'Physical Education',
        imageUrl: 'https://picsum.photos/seed/samuelkoech/200'
    }
];

const StaffCard: React.FC<{ name: string; role: string; subject?: string; imageUrl: string }> = ({ name, role, subject, imageUrl }) => (
    <div className="text-center">
        <img className="mx-auto h-32 w-32 rounded-full object-cover" src={imageUrl} alt={name} />
        <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">{name}</h3>
        <p className="text-brand-blue font-semibold">{subject || role}</p>
    </div>
);

const StaffSection: React.FC = () => {
    return (
        <section id="staff" className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-brand-blue tracking-wide uppercase">Our Team</h2>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-4xl">
                        Meet Our Dedicated Staff
                    </p>
                    <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500 dark:text-gray-400">
                        Our experienced and passionate educators are the backbone of our success.
                    </p>
                </div>
                <div className="mt-12 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
                    {featuredStaff.map(staff => (
                        <StaffCard
                            key={staff.id}
                            name={staff.name}
                            role={staff.role}
                            subject={staff.subject}
                            imageUrl={staff.imageUrl}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default StaffSection;