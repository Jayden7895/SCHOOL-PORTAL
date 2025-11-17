
import React from 'react';
import type { Student } from '../types';

interface StudentSelectorProps {
  students: Student[];
  selectedStudentId: string | null;
  onSelectStudent: (id: string) => void;
}

const StudentSelector: React.FC<StudentSelectorProps> = ({ students, selectedStudentId, onSelectStudent }) => {
  return (
    <div className="max-w-md">
      <label htmlFor="student-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Select Student
      </label>
      <select
        id="student-select"
        value={selectedStudentId || ''}
        onChange={(e) => onSelectStudent(e.target.value)}
        className="block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md shadow-sm"
      >
        {students.map((student) => (
          <option key={student.id} value={student.id}>
            {student.name} - {student.admissionNumber}
          </option>
        ))}
      </select>
    </div>
  );
};

export default StudentSelector;