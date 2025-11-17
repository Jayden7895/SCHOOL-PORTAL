import React from 'react';
import type { Student, Staff, Guardian } from '../types';
import { XIcon, EnvelopeIcon, PhoneIcon, AcademicCapIcon, BriefcaseIcon, UserCircleIcon } from './icons/Icons';

export interface EnrichedGuardian extends Guardian {
    studentName: string;
    studentAdm: string;
    studentClass: string;
}

type Item = Student | Staff | EnrichedGuardian;

interface DetailsViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: Item | null;
}

const isStudent = (item: Item): item is Student => 'admissionNumber' in item;
const isStaff = (item: Item): item is Staff => 'role' in item && !('studentName' in item);
const isEnrichedGuardian = (item: Item): item is EnrichedGuardian => 'studentName' in item;

const DetailRow: React.FC<{ label: string; value?: string | React.ReactNode; icon?: React.ReactNode }> = ({ label, value, icon }) => (
    <div className="flex items-start py-2">
        <div className="w-1/3 text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center">{icon && <span className="mr-2">{icon}</span>}{label}</div>
        <div className="w-2/3 text-sm text-gray-800 dark:text-gray-200">{value || 'N/A'}</div>
    </div>
);

const DetailsViewModal: React.FC<DetailsViewModalProps> = ({ isOpen, onClose, item }) => {
    if (!isOpen || !item) return null;

    const renderContent = () => {
        if (isStudent(item)) {
            const student = item;
            const latestTerm = student.academicHistory.length > 0 ? [...student.academicHistory].sort((a, b) => b.year - a.year || b.term - a.term)[0] : null;
            const latestFee = student.financeHistory.length > 0 ? [...student.financeHistory].sort((a, b) => b.year - a.year || b.term - a.term)[0] : null;

            return (
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2 border-b dark:border-gray-600 pb-2">Student Information</h3>
                    <DetailRow label="Class" value={`${student.class} ${student.stream}`} icon={<AcademicCapIcon className="w-4 h-4" />} />
                    <DetailRow label="Admission No." value={student.admissionNumber} />
                    
                    {latestTerm && (
                        <>
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2 border-b dark:border-gray-600 pb-2">Academics (Latest Term)</h3>
                            <DetailRow label="Average Grade" value={latestTerm.overall.grade} />
                            <DetailRow label="Average Score" value={`${latestTerm.overall.average.toFixed(1)}%`} />
                            <DetailRow label="Class Position" value={latestTerm.overall.position} />
                        </>
                    )}

                    {latestFee && (
                        <>
                           <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2 border-b dark:border-gray-600 pb-2">Finances (Latest Term)</h3>
                           <DetailRow label="Fee Balance" value={`Ksh ${latestFee.balance.toLocaleString()}`} />
                        </>
                    )}
                    
                    {student.guardians.map((guardian, index) => (
                        <div key={index}>
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2 border-b dark:border-gray-600 pb-2">Guardian {index + 1}</h3>
                            <DetailRow label="Name" value={guardian.name} />
                            <DetailRow label="Relationship" value={guardian.relationship} />
                            <DetailRow label="Phone" value={guardian.phone} icon={<PhoneIcon className="w-4 h-4" />} />
                            <DetailRow label="ID Number" value={guardian.idNumber} />
                        </div>
                    ))}
                </div>
            );
        } else if (isStaff(item)) {
            const staff = item;
            return (
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2 border-b dark:border-gray-600 pb-2">Staff Information</h3>
                    <DetailRow label="Role" value={staff.role} icon={<BriefcaseIcon className="w-4 h-4" />} />
                    {staff.subject && <DetailRow label="Subject" value={staff.subject} />}
                    <DetailRow label="Email" value={staff.email} icon={<EnvelopeIcon className="w-4 h-4" />} />
                    <DetailRow label="Phone" value={staff.phone} icon={<PhoneIcon className="w-4 h-4" />} />
                </div>
            );
        } else if (isEnrichedGuardian(item)) {
            const guardian = item;
            return (
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2 border-b dark:border-gray-600 pb-2">Guardian Information</h3>
                    <DetailRow label="Relationship" value={guardian.relationship} />
                    <DetailRow label="Phone" value={guardian.phone} icon={<PhoneIcon className="w-4 h-4" />} />
                    <DetailRow label="ID Number" value={guardian.idNumber} />
                    <DetailRow label="Nationality" value={guardian.nationality} />

                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2 border-b dark:border-gray-600 pb-2">Associated Student</h3>
                    <DetailRow label="Student Name" value={guardian.studentName} icon={<UserCircleIcon className="w-4 h-4" />} />
                    <DetailRow label="Student Class" value={guardian.studentClass} />
                    <DetailRow label="Admission No." value={guardian.studentAdm} />
                    
                    {guardian.communicationHistory && guardian.communicationHistory.length > 0 ? (
                        <>
                           <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-4 mb-2 border-b dark:border-gray-600 pb-2">Communication History</h3>
                           <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                                {guardian.communicationHistory.map(log => (
                                    <div key={log.id} className="text-sm p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md border dark:border-gray-600">
                                        <div className="flex justify-between items-center font-semibold">
                                            <p className="text-gray-800 dark:text-gray-100">{log.type}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(log.date).toLocaleDateString()}</p>
                                        </div>
                                        <p className="mt-1 text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{log.notes}</p>
                                        <p className="text-xs text-right text-gray-400 dark:text-gray-500 mt-2">Logged by: {log.loggedBy}</p>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                         <div className="mt-4">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2 border-b dark:border-gray-600 pb-2">Communication History</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 pt-2">No communication history logged for this guardian.</p>
                        </div>
                    )}
                </div>
            );
        }
        return null;
    };

    const getAvatar = () => {
        if (isStudent(item)) {
            return item.profilePictureUrl || `https://ui-avatars.com/api/?name=${item.name.replace(' ','+')}&background=0D8ABC&color=fff`;
        }
        if (isStaff(item)) {
            return item.avatarUrl;
        }
        return `https://ui-avatars.com/api/?name=${item.name.replace(' ','+')}&background=random`;
    };

    const getTitle = () => item.name;
    const getSubtitle = () => {
        if (isStudent(item)) return 'Student';
        if (isStaff(item)) return 'Staff';
        if (isEnrichedGuardian(item)) return 'Guardian';
        return '';
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" aria-labelledby="details-modal-title" role="dialog" aria-modal="true">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 transform transition-all max-h-[90vh] flex flex-col">
            <div className="p-6 border-b dark:border-gray-700">
                <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-4">
                         <img src={getAvatar()} alt="Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-brand-blue" />
                        <div>
                            <h2 id="details-modal-title" className="text-xl font-bold text-gray-800 dark:text-gray-100">{getTitle()}</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{getSubtitle()}</p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><XIcon /></button>
                </div>
            </div>
            <div className="p-6 overflow-y-auto">
                {renderContent()}
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end items-center rounded-b-lg">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500">Close</button>
            </div>
        </div>
      </div>
    );
};

export default DetailsViewModal;