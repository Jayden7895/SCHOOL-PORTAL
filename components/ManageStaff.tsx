import React, { useState, useMemo } from 'react';
import type { Staff } from '../types';
import StaffFormModal from './StaffFormModal';
import ConfirmationModal from './ConfirmationModal';
import DetailsViewModal from './DetailsViewModal';
import { ChevronDownIcon, ChevronUpIcon, ArrowDownTrayIcon, PrinterIcon } from './icons/Icons';

interface ManageStaffProps {
  staff: Staff[];
  onAdd: (staffData: Omit<Staff, 'id'>) => Promise<void>;
  onUpdate: (staff: Staff) => Promise<void>;
  onDelete: (staffId: string) => Promise<void>;
}

const STAFF_ROLES: Staff['role'][] = ['Principal', 'Accountant', 'Teacher', 'Support Staff'];


const StaffRoleSection: React.FC<{
    role: string;
    staff: Staff[];
    onView: (staffMember: Staff) => void;
    onEdit: (staffMember: Staff) => void;
    onDelete: (staffMember: Staff) => void;
}> = ({ role, staff: staffMembers, onView, onEdit, onDelete }) => {
    const [isOpen, setIsOpen] = useState(true);

    if (staffMembers.length === 0) return null;

    // A simple pluralization for the title
    const title = role === 'Support Staff' ? role : (role.endsWith('s') ? `${role}es` : `${role}s`);

    return (
        <div className="border dark:border-gray-700 rounded-lg overflow-hidden">
            <button
                className="w-full flex justify-between items-center px-6 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100">{title} ({staffMembers.length})</h3>
                {isOpen ? <ChevronUpIcon className="w-5 h-5 text-gray-500" /> : <ChevronDownIcon className="w-5 h-5 text-gray-500" />}
            </button>
            {isOpen && (
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-100 dark:bg-gray-900/50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Subject</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Email</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Phone</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {staffMembers.map((member) => (
                                <tr key={member.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10">
                                                <img className="h-10 w-10 rounded-full object-cover" src={member.avatarUrl} alt={member.name} />
                                            </div>
                                            <div className="ml-4">
                                                <button onClick={() => onView(member)} className="text-left font-medium text-gray-900 dark:text-white hover:underline focus:outline-none">
                                                    {member.name}
                                                </button>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{member.subject || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{member.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{member.phone}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button onClick={() => onEdit(member)} className="text-brand-blue hover:text-blue-700 dark:hover:text-blue-400">Edit</button>
                                        <button onClick={() => onDelete(member)} className="text-brand-red hover:text-red-700 dark:hover:text-red-400">Delete</button>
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


const ManageStaff: React.FC<ManageStaffProps> = ({ staff, onAdd, onUpdate, onDelete }) => {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredStaff = useMemo(() => {
    return staff.filter(member =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.role.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [staff, searchTerm]);

  const groupedStaff = useMemo(() => {
    const groups: Record<string, Staff[]> = {};
    STAFF_ROLES.forEach(role => (groups[role] = []));

    filteredStaff.forEach(member => {
      if (groups[member.role]) {
        groups[member.role].push(member);
      }
    });
    return groups;
  }, [filteredStaff]);


  const handleOpenAddModal = () => {
    setModalMode('add');
    setSelectedStaff(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (staffMember: Staff) => {
    setModalMode('edit');
    setSelectedStaff(staffMember);
    setIsFormModalOpen(true);
  };

  const handleOpenDeleteModal = (staffMember: Staff) => {
    setSelectedStaff(staffMember);
    setIsConfirmModalOpen(true);
  };

  const handleOpenViewModal = (staffMember: Staff) => {
      setSelectedStaff(staffMember);
      setIsViewModalOpen(true);
  }

  const handleSaveStaff = async (staffData: Parameters<typeof onAdd>[0] | Staff) => {
    if (modalMode === 'add') {
      await onAdd(staffData as Parameters<typeof onAdd>[0]);
    } else {
      await onUpdate(staffData as Staff);
    }
  };

  const handleDeleteConfirm = async () => {
    if (selectedStaff) {
      setIsDeleting(true);
      await onDelete(selectedStaff.id);
      setIsDeleting(false);
      setIsConfirmModalOpen(false);
      setSelectedStaff(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Manage Staff</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Add, edit, or remove staff records from the system.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by name, role, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-72 form-input py-2 px-4 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-md focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-brand-blue focus:outline-none"
          />
           <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap justify-end">
             <button onClick={() => alert('Downloading staff list...')} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                <ArrowDownTrayIcon/> Download List
            </button>
            <button onClick={() => window.print()} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                <PrinterIcon/> Print List
            </button>
            <button
              onClick={handleOpenAddModal}
              className="w-full sm:w-auto inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue"
            >
              Add New Staff
            </button>
          </div>
        </div>

        <div className="space-y-4">
            {STAFF_ROLES.map(role => (
                <StaffRoleSection
                    key={role}
                    role={role}
                    staff={groupedStaff[role]}
                    onView={handleOpenViewModal}
                    onEdit={handleOpenEditModal}
                    onDelete={handleOpenDeleteModal}
                />
            ))}
            {filteredStaff.length === 0 && (
                <div className="text-center py-10">
                    <p className="text-gray-500 dark:text-gray-400">No staff members found matching your search.</p>
                </div>
            )}
        </div>
      </div>
      
      <StaffFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveStaff}
        staffMember={selectedStaff}
        mode={modalMode}
      />

      <DetailsViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        item={selectedStaff}
      />
      
      {selectedStaff && (
        <ConfirmationModal
          isOpen={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={handleDeleteConfirm}
          title="Delete Staff Member"
          message={`Are you sure you want to delete ${selectedStaff.name}? This action cannot be undone.`}
          confirmText="Delete"
          isConfirming={isDeleting}
        />
      )}
    </div>
  );
};

export default ManageStaff;
