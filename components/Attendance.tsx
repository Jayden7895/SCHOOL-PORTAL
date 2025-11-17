import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { Student, AttendanceStatus, AttendanceRecord } from '../types';
import { FORMS, STREAMS } from '../services/mockData';
import * as api from '../services/api';
import LoadingSpinner from './LoadingSpinner';

const statusOptions: AttendanceStatus[] = ['Present', 'Absent', 'Late', 'Excused'];

const getStatusColor = (status: AttendanceStatus): string => {
  switch (status) {
    case 'Present': return 'text-green-700 dark:text-green-300';
    case 'Absent': return 'text-red-700 dark:text-red-300';
    case 'Late': return 'text-yellow-700 dark:text-yellow-300';
    case 'Excused': return 'text-blue-700 dark:text-blue-300';
    default: return 'text-gray-700 dark:text-gray-300';
  }
};
const getStatusRingColor = (status: AttendanceStatus): string => {
  switch (status) {
    case 'Present': return 'ring-green-500';
    case 'Absent': return 'ring-red-500';
    case 'Late': return 'ring-yellow-500';
    case 'Excused': return 'ring-blue-500';
    default: return 'ring-gray-500';
  }
};

const Attendance: React.FC<{ students: Student[] }> = ({ students }) => {
    const [selectedClass, setSelectedClass] = useState(FORMS[0]);
    const [selectedStream, setSelectedStream] = useState(STREAMS[0]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [studentRecords, setStudentRecords] = useState<Record<string, AttendanceStatus>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const studentsForClass = useMemo(() => {
        return students
            .filter(s => s.class === selectedClass && s.stream === selectedStream)
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [students, selectedClass, selectedStream]);

    const fetchAttendance = useCallback(async () => {
        setIsLoading(true);
        try {
            const allRecords = await api.getAttendanceRecords();
            const recordForDay = allRecords.find(r => r.date === selectedDate && r.class === selectedClass && r.stream === selectedStream);
            
            const initialRecords: Record<string, AttendanceStatus> = {};
            studentsForClass.forEach(student => {
                initialRecords[student.id] = recordForDay?.studentRecords[student.id] || 'Present';
            });
            setStudentRecords(initialRecords);
        } catch (error) {
            console.error("Failed to fetch attendance records", error);
        } finally {
            setIsLoading(false);
        }
    }, [selectedDate, selectedClass, selectedStream, studentsForClass]);

    useEffect(() => {
        if (studentsForClass.length > 0) {
            fetchAttendance();
        } else {
            setStudentRecords({});
            setIsLoading(false);
        }
    }, [fetchAttendance, studentsForClass.length]);

    const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
        setStudentRecords(prev => ({ ...prev, [studentId]: status }));
    };

    const handleMarkAllPresent = () => {
        const allPresent: Record<string, AttendanceStatus> = {};
        studentsForClass.forEach(student => {
            allPresent[student.id] = 'Present';
        });
        setStudentRecords(allPresent);
    };

    const handleSave = async () => {
        setIsSaving(true);
        setSuccessMessage('');
        const recordToSave: AttendanceRecord = {
            date: selectedDate,
            class: selectedClass,
            stream: selectedStream,
            studentRecords: studentRecords,
        };
        try {
            await api.saveAttendanceRecords(recordToSave);
            setSuccessMessage('Attendance saved successfully!');
            setTimeout(() => setSuccessMessage(''), 4000);
        } catch (error) {
            console.error("Failed to save attendance", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Attendance Tracking</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Select a class and date to mark student attendance.</p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 pb-6 border-b dark:border-gray-700">
                    <div>
                        <label htmlFor="class-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class</label>
                        <select id="class-select" value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                            {FORMS.map(form => <option key={form} value={form}>{form}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="stream-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stream</label>
                        <select id="stream-select" value={selectedStream} onChange={e => setSelectedStream(e.target.value)} className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                            {STREAMS.map(stream => <option key={stream} value={stream}>{stream}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="date-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                        <input type="date" id="date-select" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
                     <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                        Student List ({studentsForClass.length})
                     </h2>
                     <div className="flex gap-2">
                        <button onClick={handleMarkAllPresent} className="px-4 py-2 text-sm font-medium rounded-md text-brand-blue bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-900/80">
                            Mark All Present
                        </button>
                        <button onClick={handleSave} disabled={isSaving} className="px-4 py-2 text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 disabled:bg-gray-400">
                            {isSaving ? 'Saving...' : 'Save Attendance'}
                        </button>
                     </div>
                </div>
                
                {successMessage && (
                    <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md my-4" role="alert">
                        <p>{successMessage}</p>
                    </div>
                )}

                {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <LoadingSpinner />
                    </div>
                ) : studentsForClass.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                             <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Student Name</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {studentsForClass.map(student => (
                                    <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">{student.name}</div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">{student.admissionNumber}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <fieldset>
                                                <legend className="sr-only">Attendance status for {student.name}</legend>
                                                <div className="flex items-center space-x-4">
                                                    {statusOptions.map(status => (
                                                        <div key={status} className="flex items-center">
                                                            <input
                                                                id={`${student.id}-${status}`}
                                                                name={`attendance-${student.id}`}
                                                                type="radio"
                                                                checked={studentRecords[student.id] === status}
                                                                onChange={() => handleStatusChange(student.id, status)}
                                                                className={`h-4 w-4 focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${getStatusRingColor(status)} border-gray-300 dark:border-gray-600 dark:bg-gray-900`}
                                                            />
                                                            <label htmlFor={`${student.id}-${status}`} className={`ml-2 block text-sm font-medium ${getStatusColor(status)}`}>
                                                                {status}
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                            </fieldset>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <p className="text-gray-500 dark:text-gray-400">No students found for the selected class and stream.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Attendance;
