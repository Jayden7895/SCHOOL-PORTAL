import React, { useState, useMemo } from 'react';
import type { Student } from '../types';
import StudentFormModal from './StudentFormModal';
import ConfirmationModal from './ConfirmationModal';
import DetailsViewModal from './DetailsViewModal';
import { ChevronDownIcon, ChevronUpIcon, ArrowDownTrayIcon, PrinterIcon } from './icons/Icons';
import { FORMS } from '../services/mockData';

interface ManageStudentsProps {
  students: Student[];
  onAdd: (studentData: Omit<Student, 'id' | 'academicHistory' | 'financeHistory'>) => Promise<void>;
  onUpdate: (student: Student) => Promise<void>;
  onDelete: (studentId: string) => Promise<void>;
}

const StudentClassSection: React.FC<{
    form: string;
    students: Student[];
    onEdit: (student: Student) => void;
    onView: (student: Student) => void;
    onDelete: (student: Student) => void;
}> = ({ form, students, onEdit, onView, onDelete }) => {
    const [isOpen, setIsOpen] = useState(true);

    const studentsByStream = useMemo(() => {
        const streams: Record<string, Student[]> = {};
        students.forEach(student => {
            const streamName = student.stream || 'No Stream';
            if (!streams[streamName]) {
                streams[streamName] = [];
            }
            streams[streamName].push(student);
        });
        
        const sortedStreamNames = Object.keys(streams).sort();
        const sortedStreams: Record<string, Student[]> = {};
        for (const streamName of sortedStreamNames) {
            sortedStreams[streamName] = streams[streamName];
        }

        return sortedStreams;
    }, [students]);

    if (students.length === 0) return null;

    return (
        <div className="border dark:border-gray-700 rounded-lg overflow-hidden">
            <button
                className="w-full flex justify-between items-center px-6 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100">{form} ({students.length} students)</h3>
                {isOpen ? <ChevronUpIcon className="w-5 h-5 text-gray-500" /> : <ChevronDownIcon className="w-5 h-5 text-gray-500" />}
            </button>
            {isOpen && (
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                         <thead className="bg-gray-100 dark:bg-gray-900/50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Admission No.</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Primary Guardian</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Guardian's Phone</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {/* FIX: Explicitly type the destructured parameters from Object.entries to resolve type inference issue. */}
                            {Object.entries(studentsByStream).flatMap(([stream, streamStudents]: [string, Student[]]) => [
                                <tr key={stream} className="bg-gray-50 dark:bg-gray-700/50">
                                    <td colSpan={5} className="px-6 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                                        Stream: {stream} ({streamStudents.length} students)
                                    </td>
                                </tr>,
                                ...streamStudents.map(student => (
                                    <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button onClick={() => onView(student)} className="text-gray-900 dark:text-white hover:underline focus:outline-none">
                                                {student.name}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{student.admissionNumber}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{student.guardians[0]?.name || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{student.guardians[0]?.phone || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button onClick={() => onEdit(student)} className="text-brand-blue hover:text-blue-700 dark:hover:text-blue-400">Edit</button>
                                            <button onClick={() => onDelete(student)} className="text-brand-red hover:text-red-700 dark:hover:text-red-400">Delete</button>
                                        </td>
                                    </tr>
                                ))
                            ])}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}


const ManageStudents: React.FC<ManageStudentsProps> = ({ students, onAdd, onUpdate, onDelete }) => {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredStudents = useMemo(() => {
    return students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.admissionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${student.class} ${student.stream}`.toLowerCase().includes(searchTerm.toLowerCase())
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

  const handleOpenDeleteModal = (student: Student) => {
    setSelectedStudent(student);
    setIsConfirmModalOpen(true);
  };

  const handleOpenViewModal = (student: Student) => {
    setSelectedStudent(student);
    setIsViewModalOpen(true);
  }

  const handleSaveStudent = async (studentData: Parameters<typeof onAdd>[0] | Student) => {
    if (modalMode === 'add') {
      await onAdd(studentData as Parameters<typeof onAdd>[0]);
    } else {
      await onUpdate(studentData as Student);
    }
  };

  const handleDeleteConfirm = async () => {
    if (selectedStudent) {
      setIsDeleting(true);
      await onDelete(selectedStudent.id);
      setIsDeleting(false);
      setIsConfirmModalOpen(false);
      setSelectedStudent(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Manage Students</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Add, edit, or remove student records from the system.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by name, admission no, or class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-72 form-input py-2 px-4 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-md focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-brand-blue focus:outline-none"
          />
          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap justify-end">
             <button onClick={() => alert('Downloading student list...')} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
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
                <StudentClassSection 
                    key={form}
                    form={form}
                    students={groupedStudents[form]}
                    onEdit={handleOpenEditModal}
                    onView={handleOpenViewModal}
                    onDelete={handleOpenDeleteModal}
                />
            ))}

            {filteredStudents.length === 0 && (
                <div className="text-center py-10">
                    <p className="text-gray-500 dark:text-gray-400">No students found matching your search.</p>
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
        item={selectedStudent}
      />

      {selectedStudent && (
        <ConfirmationModal
          isOpen={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={handleDeleteConfirm}
          title="Delete Student"
          message={`Are you sure you want to delete ${selectedStudent.name}? This action cannot be undone.`}
          confirmText="Delete"
          isConfirming={isDeleting}
        />
      )}
    </div>
  );
};

export default ManageStudents;
