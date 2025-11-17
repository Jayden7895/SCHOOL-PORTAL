import React, { useState, useMemo } from 'react';
import type { User, Student, Assignment, AssignmentSubmission, Staff } from '../types';
import AssignmentFormModal from './AssignmentFormModal';
import ConfirmationModal from './ConfirmationModal';
import SubmissionViewModal from './SubmissionViewModal';
import { DocumentTextIcon, ChevronDownIcon, ChevronUpIcon } from './icons/Icons';
import { FORMS, STREAMS, SUBJECTS } from '../services/mockData';

interface AssignmentsProps {
  user: User;
  students: Student[];
  assignments: Assignment[];
  staff: Staff[];
  onAddAssignment: (data: Omit<Assignment, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateAssignment: (assignment: Assignment) => Promise<void>;
  onDeleteAssignment: (id: string) => Promise<void>;
  onSubmitAssignment: (studentId: string, assignmentId: string) => Promise<void>;
}

const getStatusColor = (status: AssignmentSubmission['status']) => {
  switch(status) {
    case 'Submitted': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
    case 'Graded': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
    case 'Not Submitted': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700';
  }
};

const StudentView: React.FC<Omit<AssignmentsProps, 'onAddAssignment' | 'onUpdateAssignment' | 'onDeleteAssignment'>> = ({ user, students, assignments, onSubmitAssignment }) => {
    const student = useMemo(() => {
        if (user.role === 'Student') return students.find(s => s.name === user.name);
        // For parent, just use the first student for this demo
        return students[0];
    }, [user, students]);

    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<string | null>(null);

    const studentAssignments = useMemo(() => {
        if (!student?.assignments) return { upcoming: [], past: [] };
        
        const enriched = student.assignments.map(sub => {
            const assignmentDetails = assignments.find(a => a.id === sub.assignmentId);
            return { ...sub, details: assignmentDetails };
        }).filter(a => a.details);

        const now = new Date();
        const upcoming = enriched.filter(a => new Date(a.details!.dueDate) >= now).sort((a,b) => new Date(a.details!.dueDate).getTime() - new Date(b.details!.dueDate).getTime());
        const past = enriched.filter(a => new Date(a.details!.dueDate) < now).sort((a,b) => new Date(b.details!.dueDate).getTime() - new Date(a.details!.dueDate).getTime());

        return { upcoming, past };

    }, [student, assignments]);
    
    const handleSubmit = async (assignmentId: string) => {
        if (!student) return;
        setIsSubmitting(assignmentId);
        try {
            await onSubmitAssignment(student.id, assignmentId);
        } finally {
            setIsSubmitting(null);
        }
    };

    const AssignmentCard: React.FC<{ assignment: (typeof studentAssignments.upcoming)[0], isPastDue?: boolean }> = ({ assignment, isPastDue }) => {
        const isExpanded = expandedId === assignment.assignmentId;
        return (
            <div className="border dark:border-gray-700 rounded-lg overflow-hidden">
                <button onClick={() => setExpandedId(isExpanded ? null : assignment.assignmentId)} className="w-full flex justify-between items-center px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700">
                     <div className="text-left">
                        <p className="font-semibold text-gray-800 dark:text-gray-100">{assignment.details!.title}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{assignment.details!.subject}</p>
                    </div>
                     <div className="flex items-center gap-4">
                        <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(assignment.status)}`}>
                            {assignment.status}
                        </span>
                        {isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
                    </div>
                </button>
                {isExpanded && (
                    <div className="p-4 space-y-4">
                        <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{assignment.details!.instructions}</p>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                           Due: <span className="font-medium">{new Date(assignment.details!.dueDate).toLocaleString()}</span>
                        </div>
                        {assignment.status === 'Graded' && (
                             <div className="p-3 bg-green-50 dark:bg-green-900/30 border-l-4 border-green-500">
                                <p className="font-bold text-sm text-green-800 dark:text-green-200">Grade: {assignment.grade}</p>
                                {assignment.feedback && <p className="text-sm text-green-700 dark:text-green-300 mt-1 italic">"{assignment.feedback}"</p>}
                            </div>
                        )}
                        {assignment.status === 'Not Submitted' && !isPastDue && (
                            <div className="flex justify-end">
                                <button
                                    onClick={() => handleSubmit(assignment.assignmentId)}
                                    disabled={!!isSubmitting}
                                    className="px-4 py-2 text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 disabled:bg-gray-400"
                                >
                                    {isSubmitting === assignment.assignmentId ? 'Submitting...' : 'Submit Work'}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Upcoming Assignments</h2>
                <div className="space-y-4">
                    {studentAssignments.upcoming.length > 0 ? (
                        studentAssignments.upcoming.map(a => <AssignmentCard key={a.assignmentId} assignment={a} />)
                    ) : <p className="text-gray-500 dark:text-gray-400">No upcoming assignments. Great job!</p>}
                </div>
            </div>
            <div>
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Past Assignments</h2>
                <div className="space-y-4">
                     {studentAssignments.past.length > 0 ? (
                        studentAssignments.past.map(a => <AssignmentCard key={a.assignmentId} assignment={a} isPastDue />)
                    ) : <p className="text-gray-500 dark:text-gray-400">No past assignments.</p>}
                </div>
            </div>
        </div>
    );
};

const TeacherAdminView: React.FC<AssignmentsProps> = (props) => {
    const { assignments, students, onAddAssignment, onUpdateAssignment, onDeleteAssignment, user, staff } = props;
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [isSubmissionsModalOpen, setIsSubmissionsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleOpenAddModal = () => {
        setModalMode('add');
        setSelectedAssignment(null);
        setIsFormModalOpen(true);
    };

    const handleOpenEditModal = (assignment: Assignment) => {
        setModalMode('edit');
        setSelectedAssignment(assignment);
        setIsFormModalOpen(true);
    };
    
    const handleOpenDeleteModal = (assignment: Assignment) => {
        setSelectedAssignment(assignment);
        setIsConfirmModalOpen(true);
    };
    
    const handleOpenSubmissionsModal = (assignment: Assignment) => {
        setSelectedAssignment(assignment);
        setIsSubmissionsModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (selectedAssignment) {
            setIsDeleting(true);
            await onDeleteAssignment(selectedAssignment.id);
            setIsDeleting(false);
            setIsConfirmModalOpen(false);
            setSelectedAssignment(null);
        }
    };
    
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Manage Assignments</h2>
                <button onClick={handleOpenAddModal} className="px-4 py-2 text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700">
                    Create New Assignment
                </button>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Class</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Subject</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Due Date</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {assignments.map(asg => (
                                <tr key={asg.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{asg.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{asg.class} {asg.stream}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{asg.subject}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(asg.dueDate).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button onClick={() => handleOpenSubmissionsModal(asg)} className="text-green-600 hover:text-green-800">View Submissions</button>
                                        <button onClick={() => handleOpenEditModal(asg)} className="text-brand-blue hover:text-blue-700">Edit</button>
                                        <button onClick={() => handleOpenDeleteModal(asg)} className="text-brand-red hover:text-red-700">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            
             <AssignmentFormModal
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                onSave={modalMode === 'add' ? onAddAssignment : onUpdateAssignment}
                assignment={selectedAssignment}
                mode={modalMode}
                user={user}
            />
            {selectedAssignment && (
                <>
                    <SubmissionViewModal
                        isOpen={isSubmissionsModalOpen}
                        onClose={() => setIsSubmissionsModalOpen(false)}
                        assignment={selectedAssignment}
                        students={students}
                    />
                    <ConfirmationModal
                        isOpen={isConfirmModalOpen}
                        onClose={() => setIsConfirmModalOpen(false)}
                        onConfirm={handleDeleteConfirm}
                        title="Delete Assignment"
                        message={`Are you sure you want to delete "${selectedAssignment.title}"? This will remove it for all students and cannot be undone.`}
                        confirmText="Delete"
                        isConfirming={isDeleting}
                    />
                </>
            )}
        </div>
    );
};


const Assignments: React.FC<AssignmentsProps> = (props) => {
    const { user } = props;
    const isTeacherOrAdmin = user.role === 'Administrator' || user.role === 'Teacher';
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Assignments</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    {isTeacherOrAdmin ? "Create and manage assignments for your classes." : "View your upcoming and past assignments."}
                </p>
            </div>

            {isTeacherOrAdmin ? <TeacherAdminView {...props} /> : <StudentView {...props} />}
        </div>
    );
};

export default Assignments;
