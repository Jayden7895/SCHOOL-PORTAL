import React, { useState, useMemo } from 'react';
import type { Student, Guardian, CommunicationLog } from '../types';
import StudentFormModal from './StudentFormModal';
import DetailsViewModal, { EnrichedGuardian } from './DetailsViewModal';
import CommunicationLogModal from './CommunicationLogModal';
import { ChevronDownIcon, ChevronUpIcon, ArrowDownTrayIcon, PrinterIcon, ChatBubbleLeftEllipsisIcon } from './icons/Icons';
import { FORMS } from '../services/mockData';

interface ManageGuardiansProps {
  students: Student[];
  onAddStudent: (studentData: Omit<Student, 'id' | 'academicHistory' | 'financeHistory'>) => Promise<void>;
  onUpdateStudent: (student: Student) => Promise<void>;
}

interface GuardianInfo {
    key: string;
    guardian: Guardian;
    student: Student;
}

const GuardianFormSection: React.FC<{
    form: string;
    students: Student[];
    onView: (guardian: Guardian, student: Student) => void;
    onEdit: (student: Student) => void;
    onLogContact: (guardian: Guardian, student: Student) => void;
}> = ({ form, students, onView, onEdit, onLogContact }) => {
    const [isOpen, setIsOpen] = useState(true);

    const guardiansInForm = useMemo(() => {
        const list: GuardianInfo[] = [];
        students.forEach(student => {
          student.guardians.forEach((guardian, index) => {
            if (guardian.name && guardian.name.trim() !== '') {
              list.push({
                key: `${student.id}-g${index}`,
                guardian,
                student,
              });
            }
          });
        });
        return list;
    }, [students]);

    if (guardiansInForm.length === 0) return null;

    return (
        <div className="border dark:border-gray-700 rounded-lg overflow-hidden">
            <button
                className="w-full flex justify-between items-center px-6 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100">{form} ({guardiansInForm.length} contacts)</h3>
                {isOpen ? <ChevronUpIcon className="w-5 h-5 text-gray-500" /> : <ChevronDownIcon className="w-5 h-5 text-gray-500" />}
            </button>
            {isOpen && (
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-100 dark:bg-gray-900/50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Guardian Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Relationship</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Phone</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Student</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                           {guardiansInForm.map(({ key, guardian, student }) => (
                                <tr key={key} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button onClick={() => onView(guardian, student)} className="text-gray-900 dark:text-white hover:underline focus:outline-none">
                                            {guardian.name}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{guardian.relationship}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{guardian.phone}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{student.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                                        <button onClick={() => onLogContact(guardian, student)} className="text-green-600 hover:text-green-800 dark:hover:text-green-400 inline-flex items-center gap-1">
                                            <ChatBubbleLeftEllipsisIcon /> Log Contact
                                        </button>
                                        <button onClick={() => onEdit(student)} className="text-brand-blue hover:text-blue-700 dark:hover:text-blue-400">Edit</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const ManageGuardians: React.FC<ManageGuardiansProps> = ({ students, onAddStudent, onUpdateStudent }) => {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingGuardian, setViewingGuardian] = useState<EnrichedGuardian | null>(null);
  
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [selectedGuardianInfo, setSelectedGuardianInfo] = useState<{ guardian: Guardian; student: Student } | null>(null);


  const filteredStudents = useMemo(() => {
    if (!searchTerm) return students;
    const lowercasedFilter = searchTerm.toLowerCase();
    return students.filter(student =>
      student.name.toLowerCase().includes(lowercasedFilter) ||
      student.admissionNumber.toLowerCase().includes(lowercasedFilter) ||
      student.guardians.some(g => 
          g.name.toLowerCase().includes(lowercasedFilter) ||
          g.phone.includes(searchTerm)
      )
    );
  }, [students, searchTerm]);

  const groupedStudents = useMemo(() => {
    const groups: Record<string, Student[]> = {};
    FORMS.forEach(form => groups[form] = []);
    
    filteredStudents.forEach(student => {
        if (groups[student.class]) {
            groups[student.class].push(student);
        }
    });
    return groups;
  }, [filteredStudents]);

  const handleOpenAddModal = () => {
    setModalMode('add');
    setSelectedStudent(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (student: Student) => {
    setModalMode('edit');
    setSelectedStudent(student);
    setIsFormModalOpen(true);
  };

  const handleOpenViewModal = (guardian: Guardian, student: Student) => {
    setViewingGuardian({
        ...guardian,
        studentName: student.name,
        studentAdm: student.admissionNumber,
        studentClass: `${student.class} ${student.stream}`,
    });
    setIsViewModalOpen(true);
  };
  
  const handleOpenLogModal = (guardian: Guardian, student: Student) => {
    setSelectedGuardianInfo({ guardian, student });
    setIsLogModalOpen(true);
  };

  const handleSaveStudent = async (studentData: Parameters<typeof onAddStudent>[0] | Student) => {
    if (modalMode === 'add') {
      await onAddStudent(studentData as Parameters<typeof onAddStudent>[0]);
    } else {
      await onUpdateStudent(studentData as Student);
    }
  };
  
  const handleSaveLog = async (logData: Omit<CommunicationLog, 'id' | 'date' | 'loggedBy'>) => {
    if (!selectedGuardianInfo) return;

    const { student, guardian } = selectedGuardianInfo;
    const updatedStudent = JSON.parse(JSON.stringify(student));
    
    // Find the specific guardian in the copied student object to update
    const guardianIndex = updatedStudent.guardians.findIndex((g: Guardian) => g.idNumber === guardian.idNumber && g.name === guardian.name);

    if (guardianIndex === -1) {
        console.error("Guardian not found in student record");
        return;
    }

    const newLog: CommunicationLog = {
        ...logData,
        id: `comm-${Date.now()}`,
        date: new Date().toISOString(),
        loggedBy: 'Admin User', // In a real app, this would come from the logged-in user context
    };
    
    if (!updatedStudent.guardians[guardianIndex].communicationHistory) {
        updatedStudent.guardians[guardianIndex].communicationHistory = [];
    }
    
    // Add the new log to the beginning of the array
    updatedStudent.guardians[guardianIndex].communicationHistory.unshift(newLog);

    await onUpdateStudent(updatedStudent);
    setIsLogModalOpen(false);
    setSelectedGuardianInfo(null);
  };


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Manage Parents/Guardians</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">View, add, or edit parent and guardian contact information.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by guardian, student, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-80 form-input py-2 px-4 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-md focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-brand-blue focus:outline-none"
          />
          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap justify-end">
            <button onClick={() => alert('Downloading guardian list...')} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                <ArrowDownTrayIcon/> Download List
            </button>
            <button onClick={() => window.print()} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                <PrinterIcon/> Print List
            </button>
            <button
              onClick={handleOpenAddModal}
              className="w-full sm:w-auto inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue"
            >
              Add New Student
            </button>
          </div>
        </div>

        <div className="space-y-4">
            {FORMS.map(form => (
                <GuardianFormSection
                    key={form}
                    form={form}
                    students={groupedStudents[form]}
                    onView={handleOpenViewModal}
                    onEdit={handleOpenEditModal}
                    onLogContact={handleOpenLogModal}
                />
            ))}
            {filteredStudents.length === 0 && (
                <div className="text-center py-10">
                    <p className="text-gray-500 dark:text-gray-400">No guardians found matching your search.</p>
                </div>
            )}
        </div>
      </div>
      
      <StudentFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveStudent}
        student={selectedStudent}
        mode={modalMode}
      />

      <DetailsViewModal 
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        item={viewingGuardian}
      />
      
      <CommunicationLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        onSave={handleSaveLog}
        guardianName={selectedGuardianInfo?.guardian.name || ''}
        studentName={selectedGuardianInfo?.student.name || ''}
      />

    </div>
  );
};

export default ManageGuardians;