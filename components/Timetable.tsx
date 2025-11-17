import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import type { Staff, ClassTimetable, Lesson, ColorMapping, Notification } from '../types';
import { FORMS, STREAMS, SUBJECTS, DAYS_OF_WEEK, TIME_SLOTS } from '../services/mockData';
import * as api from '../services/api';
import { XIcon, CogIcon } from './icons/Icons';
import LoadingSpinner from './LoadingSpinner';

interface LessonModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (lesson: Lesson) => void;
    onDelete: () => void;
    teachers: Staff[];
    currentLesson: Lesson | null;
    modalData: { day: string, startTime: string } | null;
}

const LessonModal: React.FC<LessonModalProps> = ({ isOpen, onClose, onSave, onDelete, teachers, currentLesson, modalData }) => {
    const [subject, setSubject] = useState('');
    const [teacherId, setTeacherId] = useState('');

    useEffect(() => {
        setSubject(currentLesson?.subject || '');
        setTeacherId(currentLesson?.teacherId || '');
    }, [currentLesson, isOpen]);

    if (!isOpen || !modalData) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const teacher = teachers.find(t => t.id === teacherId);
        if (subject && teacher) {
            onSave({ subject, teacherId, teacherName: teacher.name });
        }
    };

    const teachersForSubject = teachers.filter(t => t.role === 'Teacher' && (!t.subject || t.subject === subject));

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg m-4">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <div className="flex justify-between items-start">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                                {currentLesson ? 'Edit' : 'Add'} Lesson
                            </h2>
                            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><XIcon /></button>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{modalData.day} at {modalData.startTime}</p>
                        <div className="mt-4 space-y-4">
                            <div>
                                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
                                <select id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                                    <option value="">Select Subject</option>
                                    {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="teacher" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Teacher</label>
                                <select id="teacher" value={teacherId} onChange={(e) => setTeacherId(e.target.value)} required disabled={!subject} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm disabled:bg-gray-100 dark:disabled:bg-gray-600">
                                    <option value="">Select Teacher</option>
                                    {teachersForSubject.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-between items-center rounded-b-lg">
                        {currentLesson ? (
                            <button type="button" onClick={onDelete} className="px-4 py-2 text-sm font-medium text-white bg-brand-red rounded-md shadow-sm hover:bg-red-700">Delete Lesson</button>
                        ) : <div />}
                        <div className="flex space-x-3">
                            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500">Cancel</button>
                            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-brand-blue rounded-md shadow-sm hover:bg-blue-700">Save</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

interface TimetableProps {
    staff: Staff[];
    addNotification: (message: string, type: Notification['type']) => void;
    logActivity: (action: string) => Promise<void>;
}

const getTextColorForBackground = (hexColor: string): string => {
    if (!hexColor || hexColor === 'transparent' || hexColor.length < 7) return 'text-gray-800 dark:text-gray-100';
    try {
        const r = parseInt(hexColor.slice(1, 3), 16);
        const g = parseInt(hexColor.slice(3, 5), 16);
        const b = parseInt(hexColor.slice(5, 7), 16);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return luminance > 0.5 ? 'text-gray-800' : 'text-white';
    } catch (e) {
        return 'text-gray-800 dark:text-gray-100';
    }
};

const Timetable: React.FC<TimetableProps> = ({ staff, addNotification, logActivity }) => {
    const [allTimetables, setAllTimetables] = useState<ClassTimetable[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedForm, setSelectedForm] = useState(FORMS[0]);
    const [selectedStream, setSelectedStream] = useState(STREAMS[0]);
    const [classTimetable, setClassTimetable] = useState<ClassTimetable | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalData, setModalData] = useState<{ day: string, startTime: string } | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    
    const [draggedItem, setDraggedItem] = useState<{ from: { day: string, startTime: string }, lesson: Lesson } | null>(null);
    const [dragOverCell, setDragOverCell] = useState<{ day: string, startTime: string } | null>(null);
    const isDragging = useRef(false);

    const [colorSettings, setColorSettings] = useState<ColorMapping>({});
    const [colorBy, setColorBy] = useState<'subject' | 'teacher'>('subject');
    const [showColorSettings, setShowColorSettings] = useState(false);

    useEffect(() => {
        const fetchTimetables = async () => {
            setIsLoading(true);
            try {
                const fetched = await api.getTimetables();
                setAllTimetables(fetched);
            } catch (error) {
                console.error("Failed to fetch timetables", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchTimetables();

        try {
            const savedSettings = localStorage.getItem('timetable_color_settings');
            if (savedSettings) setColorSettings(JSON.parse(savedSettings));
            
            const savedColorBy = localStorage.getItem('timetable_color_by');
            if (savedColorBy === 'subject' || savedColorBy === 'teacher') setColorBy(savedColorBy as 'subject' | 'teacher');
        } catch (e) {
            console.error("Failed to load color settings from localStorage", e);
        }
    }, []);
    
    const classIdentifier = `${selectedForm}-${selectedStream}`;

    const setupTimetable = useCallback(() => {
        const existing = allTimetables.find(t => t.classIdentifier === classIdentifier);
        if (existing) {
            setClassTimetable(JSON.parse(JSON.stringify(existing)));
        } else {
            setClassTimetable({ classIdentifier, schedule: {} });
        }
    }, [allTimetables, classIdentifier]);

    useEffect(() => {
        if (!isLoading) {
            setupTimetable();
        }
    }, [isLoading, setupTimetable]);

    const handleCellClick = (day: string, startTime: string) => {
        if (isDragging.current) return;
        setModalData({ day, startTime });
        setIsModalOpen(true);
    };
    
    const handleDragStart = (e: React.DragEvent, day: string, startTime: string, lesson: Lesson) => {
        isDragging.current = true;
        setDraggedItem({ from: { day, startTime }, lesson });
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent, day: string, startTime: string) => {
        e.preventDefault();
        if (draggedItem && (draggedItem.from.day !== day || draggedItem.from.startTime !== startTime)) {
            setDragOverCell({ day, startTime });
        }
    };

    const handleDragLeave = () => {
        setDragOverCell(null);
    };

    const handleDrop = (toDay: string, toStartTime: string) => {
        if (!draggedItem || !classTimetable) return;

        const { from, lesson: draggedLesson } = draggedItem;
        
        if (from.day === toDay && from.startTime === toStartTime) return;
        
        const newSchedule = JSON.parse(JSON.stringify(classTimetable.schedule));
        
        const destinationLesson = newSchedule[toStartTime]?.[toDay] || null;

        if (!newSchedule[toStartTime]) newSchedule[toStartTime] = {};
        newSchedule[toStartTime][toDay] = draggedLesson;
        
        if (!newSchedule[from.startTime]) newSchedule[from.startTime] = {};
        newSchedule[from.startTime][from.day] = destinationLesson;
        
        setClassTimetable({ ...classTimetable, schedule: newSchedule });
    };

    const handleDragEnd = () => {
        setTimeout(() => { isDragging.current = false; }, 50);
        setDraggedItem(null);
        setDragOverCell(null);
    };

    const handleSaveLesson = (lesson: Lesson) => {
        if (!modalData || !classTimetable) return;
        const { day, startTime } = modalData;

        const newSchedule = { ...classTimetable.schedule };
        if (!newSchedule[startTime]) newSchedule[startTime] = {};
        newSchedule[startTime][day] = lesson;

        setClassTimetable({ ...classTimetable, schedule: newSchedule });
        setIsModalOpen(false);
        setModalData(null);
    };
    
    const handleDeleteLesson = () => {
        if (!modalData || !classTimetable) return;
        const { day, startTime } = modalData;
        const newSchedule = { ...classTimetable.schedule };
        if (newSchedule[startTime]) {
            newSchedule[startTime][day] = null;
        }
        setClassTimetable({ ...classTimetable, schedule: newSchedule });
        setIsModalOpen(false);
        setModalData(null);
    };

    const handleSaveChanges = async () => {
        if (!classTimetable) return;
        setIsSaving(true);
        try {
            const updated = await api.updateTimetable(classTimetable);
            setAllTimetables(prev => prev.map(t => t.classIdentifier === updated.classIdentifier ? updated : t));
            addNotification('Timetable changes have been saved successfully.', 'grade');
            await logActivity(`Updated timetable for ${classTimetable.classIdentifier}`);
        } catch (error) {
            console.error("Failed to save timetable", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleColorChange = (name: string, color: string) => {
        const newSettings = { ...colorSettings, [name]: color };
        setColorSettings(newSettings);
        localStorage.setItem('timetable_color_settings', JSON.stringify(newSettings));
    };

    const handleColorByChange = (value: 'subject' | 'teacher') => {
        setColorBy(value);
        localStorage.setItem('timetable_color_by', value);
    };

    const uniqueSubjects = useMemo(() => Array.from(new Set(staff.filter(s => s.subject).map(s => s.subject))).sort() as string[], [staff]);
    const uniqueTeachers = useMemo(() => staff.filter(s => s.role === 'Teacher').map(t => t.name).sort(), [staff]);
    const colorList = colorBy === 'subject' ? uniqueSubjects : uniqueTeachers;

    const currentLesson = modalData ? classTimetable?.schedule?.[modalData.startTime]?.[modalData.day] || null : null;
    const teachers = useMemo(() => staff.filter(s => s.role === 'Teacher'), [staff]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Timetable Management</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Plan and manage weekly lesson schedules. Click any time slot to add or edit a lesson, or drag and drop existing lessons to arrange the timetable.</p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                 <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 pb-4 border-b dark:border-gray-700">
                    <div className="flex gap-4">
                        <div>
                            <label htmlFor="form-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Form</label>
                            <select id="form-select" value={selectedForm} onChange={e => setSelectedForm(e.target.value)} className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                                {FORMS.map(form => <option key={form} value={form}>{form}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="stream-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stream</label>
                            <select id="stream-select" value={selectedStream} onChange={e => setSelectedStream(e.target.value)} className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm">
                                {STREAMS.map(stream => <option key={stream} value={stream}>{stream}</option>)}
                            </select>
                        </div>
                    </div>
                     <div className="flex gap-2">
                         <button onClick={() => setShowColorSettings(!showColorSettings)} className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 flex items-center gap-2">
                             <CogIcon className="w-5 h-5"/> Color Settings
                         </button>
                        <button onClick={handleSaveChanges} disabled={isSaving || isLoading} className="px-4 py-2 text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 disabled:bg-gray-400">
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                {showColorSettings && (
                    <div className="p-4 mb-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg border dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Color Settings</h3>
                        <div className="mb-4">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-4">Color lessons by:</span>
                            <label className="mr-4"><input type="radio" name="colorBy" value="subject" checked={colorBy === 'subject'} onChange={() => handleColorByChange('subject')} className="mr-1" /> Subject</label>
                            <label><input type="radio" name="colorBy" value="teacher" checked={colorBy === 'teacher'} onChange={() => handleColorByChange('teacher')} className="mr-1" /> Teacher</label>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-48 overflow-y-auto">
                            {colorList.map(item => (
                                <div key={item} className="flex items-center gap-2">
                                    <input type="color" value={colorSettings[item] || '#ffffff'} onChange={e => handleColorChange(item, e.target.value)} className="w-8 h-8 rounded-md border-none cursor-pointer" />
                                    <span className="text-sm text-gray-700 dark:text-gray-200 truncate">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {isLoading ? (
                     <div className="flex justify-center items-center h-64">
                        <LoadingSpinner />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse border border-gray-200 dark:border-gray-700">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-gray-700/50">
                                    <th className="p-2 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-500 dark:text-gray-300">Time</th>
                                    {DAYS_OF_WEEK.map(day => (
                                        <th key={day} className="p-2 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-500 dark:text-gray-300">{day}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {TIME_SLOTS.map(({ startTime, endTime }) => {
                                    const isBreak = startTime === '10:00' || startTime === '12:20';
                                    return (
                                    <tr key={startTime}>
                                        <td className="p-2 border border-gray-200 dark:border-gray-700 text-xs text-center text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50">
                                            {startTime}<br/>|<br/>{endTime}
                                        </td>
                                        {isBreak ? (
                                            <td colSpan={5} className="p-2 border border-gray-200 dark:border-gray-700 text-center font-semibold text-gray-700 dark:text-gray-200 bg-yellow-100 dark:bg-yellow-900/30">
                                                {startTime === '10:00' ? 'SHORT BREAK' : 'LUNCH BREAK'}
                                            </td>
                                        ) : DAYS_OF_WEEK.map(day => {
                                            const lesson = classTimetable?.schedule?.[startTime]?.[day];
                                            const colorKey = lesson ? (colorBy === 'subject' ? lesson.subject : lesson.teacherName) : '';
                                            const bgColor = colorKey ? (colorSettings[colorKey] || 'transparent') : 'transparent';
                                            const textColor = getTextColorForBackground(bgColor);

                                            return (
                                                <td key={day} 
                                                    onClick={() => handleCellClick(day, startTime)}
                                                    onDragOver={(e) => handleDragOver(e, day, startTime)}
                                                    onDrop={() => handleDrop(day, startTime)}
                                                    onDragLeave={handleDragLeave}
                                                    className={`p-1 border border-gray-200 dark:border-gray-700 h-20 w-32 transition-colors duration-150 ${
                                                        dragOverCell?.day === day && dragOverCell?.startTime === startTime ? 'bg-blue-100 dark:bg-blue-900/50' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                                                    }`}>
                                                    {lesson ? (
                                                        <div draggable
                                                            onDragStart={(e) => handleDragStart(e, day, startTime, lesson)}
                                                            onDragEnd={handleDragEnd}
                                                            className={`text-center p-1 rounded-md h-full flex flex-col justify-center cursor-move shadow-sm transition-all duration-150 ${textColor} ${
                                                                draggedItem?.from.day === day && draggedItem?.from.startTime === startTime ? 'opacity-40 scale-95' : ''
                                                            }`}
                                                            style={{ backgroundColor: bgColor === 'transparent' ? '' : bgColor }}
                                                        >
                                                            <p className="font-bold text-sm">{lesson.subject}</p>
                                                            <p className="text-xs">{lesson.teacherName}</p>
                                                        </div>
                                                    ) : (
                                                        <div className="h-full w-full"></div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                )})}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <LessonModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveLesson}
                onDelete={handleDeleteLesson}
                teachers={teachers}
                currentLesson={currentLesson}
                modalData={modalData}
            />
        </div>
    );
};

export default Timetable;
