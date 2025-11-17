import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { subjectTeachers } from '../services/mockData';
import StudentSelector from './StudentSelector';
import type { Student, TermData, SubjectPerformance } from '../types';

type Marks = {
  cat1: string;
  cat2: string;
  exam: string;
};

type Errors = {
  cat1?: string;
  cat2?: string;
  exam?: string;
};

interface MarkEntryProps {
    students: Student[];
    onUpdateStudent: (student: Student) => Promise<void>;
}

const getGradeAndRemarks = (total: number): { grade: string; remarks: string } => {
  if (total >= 80) return { grade: 'A', remarks: 'Excellent' };
  if (total >= 75) return { grade: 'A-', remarks: 'Very Good' };
  if (total >= 70) return { grade: 'B+', remarks: 'Good' };
  if (total >= 65) return { grade: 'B', remarks: 'Good' };
  if (total >= 60) return { grade: 'B-', remarks: 'Above Average' };
  if (total >= 55) return { grade: 'C+', remarks: 'Average' };
  if (total >= 50) return { grade: 'C', remarks: 'Average' };
  if (total >= 45) return { grade: 'C-', remarks: 'Needs Improvement' };
  if (total >= 40) return { grade: 'D+', remarks: 'Needs Improvement' };
  if (total >= 35) return { grade: 'D', remarks: 'Poor' };
  if (total >= 30) return { grade: 'D-', remarks: 'Very Poor' };
  return { grade: 'E', remarks: 'Fail' };
};

const MarkEntry: React.FC<MarkEntryProps> = ({ students, onUpdateStudent }) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(students[0]?.id || null);
  const [selectedTerm, setSelectedTerm] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedTeacher, setSelectedTeacher] = useState<string>('');
  const [marks, setMarks] = useState<Marks>({ cat1: '', cat2: '', exam: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draft, setDraft] = useState<Marks | null>(null);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear + 1 - i);

  const selectedStudent = useMemo(() =>
    students.find(student => student.id === selectedStudentId),
    [selectedStudentId, students]
  );
  
  const { termIndex, isNewTerm } = useMemo(() => {
    if (!selectedStudent || selectedTerm === null || selectedYear === null) {
      return { termIndex: -1, isNewTerm: false };
    }
    const index = selectedStudent.academicHistory.findIndex(h => h.term === selectedTerm && h.year === selectedYear);
    return { termIndex: index, isNewTerm: index === -1 };
  }, [selectedStudent, selectedTerm, selectedYear]);


  const getDraftKey = useCallback((): string | null => {
    if (!selectedStudentId || selectedTerm === null || selectedYear === null || !selectedSubject) {
      return null;
    }
    return `draft_marks_${selectedStudentId}_${selectedTerm}_${selectedYear}_${selectedSubject}`;
  }, [selectedStudentId, selectedTerm, selectedYear, selectedSubject]);

  const subjects = useMemo(() => {
    if (!selectedStudent) return [];
    if (selectedStudent.academicHistory.length > 0) {
      const lastTerm = selectedStudent.academicHistory[selectedStudent.academicHistory.length - 1];
      return lastTerm.subjects.map(s => s.subject);
    }
    return Object.keys(subjectTeachers);
  }, [selectedStudent]);

  const availableTeachers = useMemo(() => {
    if (!selectedSubject) return [];
    return subjectTeachers[selectedSubject] || [];
  }, [selectedSubject]);
  
  useEffect(() => {
    if (selectedStudent) {
        if (selectedStudent.academicHistory.length > 0) {
            const latestTerm = [...selectedStudent.academicHistory].sort((a,b) => b.year - a.year || b.term - a.term)[0];
            setSelectedTerm(latestTerm.term);
            setSelectedYear(latestTerm.year);
        } else {
            setSelectedTerm(1);
            setSelectedYear(new Date().getFullYear());
        }
    } else {
        setSelectedTerm(null);
        setSelectedYear(null);
    }
}, [selectedStudent]);
  
  useEffect(() => {
    if (subjects.length > 0 && !selectedSubject) {
      setSelectedSubject(subjects[0]);
    } else if (subjects.length > 0 && !subjects.includes(selectedSubject)) {
      setSelectedSubject(subjects[0]);
    } else if (subjects.length === 0) {
      setSelectedSubject('');
    }
  }, [subjects, selectedSubject]);

  useEffect(() => {
    if (!selectedStudentId && students.length > 0) {
        setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudentId]);

  useEffect(() => {
    setErrors({});
    setSuccessMessage('');

    if (selectedStudent && selectedTerm !== null && selectedYear !== null && selectedSubject) {
      const draftKey = getDraftKey();

      if (isNewTerm) {
        setMarks({ cat1: '', cat2: '', exam: '' });
        setDraft(null); // No drafts for a completely new term entry form
        setSelectedTeacher(availableTeachers.length > 0 ? availableTeachers[0] : '');
      } else {
        const termData = selectedStudent.academicHistory[termIndex];
        const subjectData = termData?.subjects.find(s => s.subject === selectedSubject);
        
        const officialMarks: Marks = subjectData 
          ? { cat1: String(subjectData.cat1), cat2: String(subjectData.cat2), exam: String(subjectData.exam) }
          : { cat1: '', cat2: '', exam: '' };
        
        const savedDraftJson = draftKey ? localStorage.getItem(draftKey) : null;
        if (savedDraftJson) {
          const parsedDraft = JSON.parse(savedDraftJson);
          setDraft(parsedDraft);
        } else {
          setDraft(null);
        }

        setMarks(officialMarks);
        setSelectedTeacher(subjectData?.teacher || (availableTeachers.length > 0 ? availableTeachers[0] : ''));
      }
    } else {
      setMarks({ cat1: '', cat2: '', exam: '' });
      setDraft(null);
      setSelectedTeacher('');
    }
  }, [selectedStudent, selectedTerm, selectedYear, selectedSubject, termIndex, isNewTerm, availableTeachers, getDraftKey]);


  useEffect(() => {
    const draftKey = getDraftKey();
    if (!draftKey) return;
    
    const handler = setTimeout(() => {
      const hasDraftableMarks = marks.cat1 || marks.cat2 || marks.exam;
      if (hasDraftableMarks) {
        localStorage.setItem(draftKey, JSON.stringify(marks));
      } else {
        localStorage.removeItem(draftKey);
      }
    }, 1000);

    return () => clearTimeout(handler);
  }, [marks, getDraftKey]);

  const validateField = (name: keyof Marks, value: string): string | undefined => {
    const numValue = Number(value);
    if (value === '') return "Required";
    if (isNaN(numValue)) return "Must be a number";
    if (name === 'cat1' || name === 'cat2') {
      if (numValue < 0 || numValue > 30) return "Must be between 0-30";
    }
    if (name === 'exam') {
      if (numValue < 0 || numValue > 70) return "Must be between 0-70";
    }
    return undefined;
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target as { name: keyof Marks, value: string };
    setMarks(prev => ({ ...prev, [name]: value }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleLoadDraft = () => {
    if (draft) {
      setMarks(draft);
    }
    setDraft(null);
  };

  const handleDiscardDraft = useCallback(() => {
    const draftKey = getDraftKey();
    if (draftKey) {
      localStorage.removeItem(draftKey);
    }
    setDraft(null);
  }, [getDraftKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let validationErrors: Errors = {};
    (Object.keys(marks) as Array<keyof Marks>).forEach(key => {
        const error = validateField(key, marks[key]);
        if (error) validationErrors[key] = error;
    });

    if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
    }

    if (!selectedStudent || selectedTerm === null || selectedYear === null) return;
    
    setIsSubmitting(true);
    setSuccessMessage('');

    const cat1 = Number(marks.cat1);
    const cat2 = Number(marks.cat2);
    const exam = Number(marks.exam);
    const total = cat1 + cat2 + exam;
    const { grade, remarks } = getGradeAndRemarks(total);

    const updatedStudent = JSON.parse(JSON.stringify(selectedStudent));
    let termSubjects: SubjectPerformance[];

    if (isNewTerm) {
      const newTermData: TermData = {
        term: selectedTerm,
        year: selectedYear,
        subjects: subjects.map(subjectName => {
          if (subjectName === selectedSubject) {
            return { subject: subjectName, cat1, cat2, exam, total, grade, remarks, teacher: selectedTeacher };
          }
          return { subject: subjectName, cat1: 0, cat2: 0, exam: 0, total: 0, grade: 'N/A', remarks: '', teacher: subjectTeachers[subjectName]?.[0] || '' };
        }),
        overall: { totalMarks: 0, average: 0, grade: '', position: 'N/A', remarks: '' },
        attendance: { total: 0, present: 0 },
      };
      updatedStudent.academicHistory.push(newTermData);
      termSubjects = newTermData.subjects;
    } else {
      const subjectIndex = updatedStudent.academicHistory[termIndex].subjects.findIndex(s => s.subject === selectedSubject);
      if (subjectIndex === -1) {
          setIsSubmitting(false);
          return;
      };
      updatedStudent.academicHistory[termIndex].subjects[subjectIndex] = {
        ...updatedStudent.academicHistory[termIndex].subjects[subjectIndex],
        cat1, cat2, exam, total, grade, remarks, teacher: selectedTeacher,
      };
      termSubjects = updatedStudent.academicHistory[termIndex].subjects;
    }
    
    const finalTermIndex = isNewTerm ? updatedStudent.academicHistory.length - 1 : termIndex;
    const totalMarks = termSubjects.reduce((acc: number, curr: { total: number; }) => acc + curr.total, 0);
    const average = totalMarks > 0 ? totalMarks / termSubjects.length : 0;
    const { grade: overallGrade, remarks: overallRemarks } = getGradeAndRemarks(average);
    
    updatedStudent.academicHistory[finalTermIndex].overall.totalMarks = totalMarks;
    updatedStudent.academicHistory[finalTermIndex].overall.average = average;
    updatedStudent.academicHistory[finalTermIndex].overall.grade = overallGrade;
    if (isNewTerm) {
      updatedStudent.academicHistory[finalTermIndex].overall.remarks = "First entry for the term.";
    }
    
    try {
        await onUpdateStudent(updatedStudent);
        setSuccessMessage(`Marks for ${selectedSubject} updated successfully for Term ${selectedTerm}, ${selectedYear}!`);
        handleDiscardDraft();
        setTimeout(() => setSuccessMessage(''), 4000);
    } catch (error) {
        console.error("Failed to update marks", error);
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const isFormValid = Object.values(errors).every(e => !e) && Object.values(marks).every(m => m !== '');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Enter Student Marks</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Select a student, term, and subject to enter or update their scores.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm max-w-5xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="sm:col-span-2 lg:col-span-1">
                <StudentSelector students={students} selectedStudentId={selectedStudentId} onSelectStudent={setSelectedStudentId} />
            </div>
            <div>
              <label htmlFor="term-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Term
              </label>
              <select
                id="term-select"
                value={selectedTerm ?? ''}
                onChange={(e) => setSelectedTerm(Number(e.target.value))}
                className="block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md shadow-sm"
                disabled={!selectedStudent}
              >
                <option value={1}>Term 1</option>
                <option value={2}>Term 2</option>
                <option value={3}>Term 3</option>
              </select>
            </div>
            <div>
              <label htmlFor="year-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Year
              </label>
              <select
                id="year-select"
                value={selectedYear ?? ''}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md shadow-sm"
                disabled={!selectedStudent}
              >
                 {years.map(year => <option key={year} value={year}>{year}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="subject-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Subject
              </label>
              <select
                id="subject-select"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md shadow-sm"
                disabled={!selectedStudent || subjects.length === 0}
              >
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
                <label htmlFor="teacher-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Teacher
                </label>
                {availableTeachers.length > 1 ? (
                    <select
                        id="teacher-select"
                        value={selectedTeacher}
                        onChange={(e) => setSelectedTeacher(e.target.value)}
                        className="block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md shadow-sm"
                        disabled={!selectedSubject}
                    >
                        {availableTeachers.map((teacher) => (
                            <option key={teacher} value={teacher}>{teacher}</option>
                        ))}
                    </select>
                ) : (
                    <div className="block w-full px-3 py-2.5 text-base border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-900/50 dark:text-gray-400 sm:text-sm rounded-md">
                        {selectedSubject ? (availableTeachers[0] || 'N/A') : '...'}
                    </div>
                )}
            </div>
          </div>
          
          <hr className="dark:border-gray-600" />

          {selectedStudent && selectedSubject ? (
            <div className="space-y-4">
               {draft && (
                 <div className="bg-yellow-100 dark:bg-yellow-900/30 border-l-4 border-yellow-500 text-yellow-800 dark:text-yellow-200 p-4 rounded-md my-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" role="alert">
                    <div>
                        <p className="font-bold">Unsaved Draft Found</p>
                        <p className="text-sm">CAT 1: {draft.cat1 || 'N/A'}, CAT 2: {draft.cat2 || 'N/A'}, Exam: {draft.exam || 'N/A'}</p>
                    </div>
                    <div className="flex-shrink-0 flex gap-2 self-start sm:self-center">
                        <button type="button" onClick={handleLoadDraft} className="px-4 py-2 text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 shadow-sm">
                            Load Draft
                        </button>
                        <button type="button" onClick={handleDiscardDraft} className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 shadow-sm">
                            Discard
                        </button>
                    </div>
                 </div>
               )}
               <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">
                    Entering marks for <span className="text-brand-blue">{selectedStudent.name}</span>
                    {isNewTerm && <span className="text-yellow-500 text-sm ml-2 font-normal">(New Term)</span>}
                </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                <div>
                  <label htmlFor="cat1" className="block text-sm font-medium text-gray-700 dark:text-gray-300">CAT 1 (out of 30)</label>
                  <input type="number" name="cat1" id="cat1" value={marks.cat1} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                  {errors.cat1 && <p className="mt-1 text-sm text-red-600">{errors.cat1}</p>}
                </div>
                <div>
                  <label htmlFor="cat2" className="block text-sm font-medium text-gray-700 dark:text-gray-300">CAT 2 (out of 30)</label>
                  <input type="number" name="cat2" id="cat2" value={marks.cat2} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                   {errors.cat2 && <p className="mt-1 text-sm text-red-600">{errors.cat2}</p>}
                </div>
                <div>
                  <label htmlFor="exam" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Final Exam (out of 70)</label>
                  <input type="number" name="exam" id="exam" value={marks.exam} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
                   {errors.exam && <p className="mt-1 text-sm text-red-600">{errors.exam}</p>}
                </div>
              </div>
               {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mt-4" role="alert">
                    <p>{successMessage}</p>
                </div>
              )}
            </div>
            
          ) : (
            <div className="text-center py-10">
                <p className="text-gray-500 dark:text-gray-400">Please select a student and subject to enter marks.</p>
            </div>
          )}

          <div className="flex justify-end pt-4">
             <button type="submit" disabled={!isFormValid || isSubmitting} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed">
                {isSubmitting ? 'Saving...' : 'Save Marks'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MarkEntry;
