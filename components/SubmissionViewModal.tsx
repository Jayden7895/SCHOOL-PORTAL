import React, { useMemo } from 'react';
import type { Assignment, Student, AssignmentSubmission } from '../types';
import { XIcon } from './icons/Icons';

interface SubmissionViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: Assignment;
  students: Student[];
}

const getStatusColor = (status: AssignmentSubmission['status']) => {
  switch(status) {
    case 'Submitted': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
    case 'Graded': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
    case 'Not Submitted': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700';
  }
};

const SubmissionViewModal: React.FC<SubmissionViewModalProps> = ({ isOpen, onClose, assignment, students }) => {
  const submissions = useMemo(() => {
    return students
      .filter(s => s.class === assignment.class && s.stream === assignment.stream)
      .map(student => {
        const submission = student.assignments?.find(a => a.assignmentId === assignment.id);
        return {
          studentName: student.name,
          status: submission?.status || 'Not Submitted',
          submittedAt: submission?.submittedAt,
        };
      })
      .sort((a, b) => a.studentName.localeCompare(b.studentName));
  }, [assignment, students]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 transform transition-all max-h-[90vh] flex flex-col">
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Submissions for: {assignment.title}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{assignment.class} {assignment.stream} - Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
            </div>
            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><XIcon /></button>
          </div>
        </div>
        <div className="p-6 overflow-y-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Student Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Submission Date</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {submissions.map(sub => (
                <tr key={sub.studentName}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{sub.studentName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(sub.status)}`}>
                        {sub.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end items-center rounded-b-lg">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500">Close</button>
        </div>
      </div>
    </div>
  );
};

export default SubmissionViewModal;
