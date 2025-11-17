import React, { useState, useMemo, useEffect } from 'react';
import type { Student, PerformanceTrend, User } from '../types';
import StudentSelector from './StudentSelector';
import SummaryCard from './SummaryCard';
import PerformanceChart from './PerformanceChart';
import ReportCard from './ReportCard';
import { UserGroupIcon, ChartBarIcon, DocumentCheckIcon, ArrowDownTrayIcon, PrinterIcon } from './icons/Icons';

interface AcademicsProps {
  user: User;
  theme: 'light' | 'dark';
  students: Student[];
}

const gradeColor = (grade: string) => {
  if (grade.startsWith('A')) return 'text-green-500 font-bold';
  if (grade.startsWith('B')) return 'text-blue-500 font-semibold';
  if (grade.startsWith('C')) return 'text-yellow-500';
  if (grade.startsWith('D')) return 'text-orange-500';
  return 'text-red-500';
};


const Academics: React.FC<AcademicsProps> = ({ user, theme, students }) => {
  const isParent = user.role === 'Parent';
  const isStudent = user.role === 'Student';
  const canSelectStudent = user.role === 'Parent' || user.role === 'Administrator' || user.role === 'Teacher';

  // If student, find their specific ID. If parent/teacher/admin, default to the first student.
  const defaultStudentId = useMemo(() => {
    if (isStudent) {
      const studentUser = students.find(s => s.name === user.name);
      return studentUser?.id || null;
    }
    return students[0]?.id || null;
  }, [isStudent, user.name, students]);
  
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  
  useEffect(() => {
    setSelectedStudentId(defaultStudentId);
  }, [defaultStudentId]);
  
  const [selectedTermIndex, setSelectedTermIndex] = useState<number>(0);

  const selectedStudent = useMemo(() => 
    students.find(student => student.id === selectedStudentId), 
    [selectedStudentId, students]
  );
  
  // Effect to reset the term index when the student changes
  useEffect(() => {
    if (selectedStudent && selectedStudent.academicHistory.length > 0) {
        setSelectedTermIndex(selectedStudent.academicHistory.length - 1);
    } else {
        setSelectedTermIndex(0);
    }
  }, [selectedStudent]);


  const currentTermData = useMemo(() => 
    selectedStudent?.academicHistory[selectedTermIndex],
    [selectedStudent, selectedTermIndex]
  );
  
  const performanceTrend = useMemo((): PerformanceTrend[] => {
    if (!selectedStudent) return [];
    return selectedStudent.academicHistory.map(term => ({
      term: `Term ${term.term} ${term.year}`,
      average: term.overall.average,
    }));
  }, [selectedStudent]);

  const classPerformanceList = useMemo(() => {
    if (!selectedStudent) return [];

    const classmates = students.filter(s => s.class === selectedStudent.class && s.stream === selectedStudent.stream);

    const performanceData = classmates
      .map(student => {
        if (!student.academicHistory || student.academicHistory.length === 0) {
          return null;
        }
        const latestTerm = [...student.academicHistory].sort((a, b) => b.year - a.year || b.term - a.term)[0];
        return {
          id: student.id,
          name: student.name,
          admissionNumber: student.admissionNumber,
          totalMarks: latestTerm.overall.totalMarks,
          average: latestTerm.overall.average,
          grade: latestTerm.overall.grade,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);

    performanceData.sort((a, b) => b.totalMarks - a.totalMarks);

    return performanceData;
  }, [students, selectedStudent]);

  const formPerformanceList = useMemo(() => {
    if (!selectedStudent) return [];

    const formMates = students.filter(s => s.class === selectedStudent.class);

    const performanceData = formMates
      .map(student => {
        if (!student.academicHistory || student.academicHistory.length === 0) {
          return null;
        }
        const latestTerm = [...student.academicHistory].sort((a, b) => b.year - a.year || b.term - a.term)[0];
        return {
          id: student.id,
          name: student.name,
          admissionNumber: student.admissionNumber,
          totalMarks: latestTerm.overall.totalMarks,
          average: latestTerm.overall.average,
          grade: latestTerm.overall.grade,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);

    performanceData.sort((a, b) => b.totalMarks - a.totalMarks);

    return performanceData;
  }, [students, selectedStudent]);


  const handleStudentChange = (id: string) => {
    setSelectedStudentId(id);
    const student = students.find(s => s.id === id);
    if (student && student.academicHistory.length > 0) {
        setSelectedTermIndex(student.academicHistory.length - 1);
    } else {
        setSelectedTermIndex(0);
    }
  };
  
  const handleTermChange = (index: number) => {
    setSelectedTermIndex(index);
  }

  if (!selectedStudent) {
    return (
      <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
        <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-200">No Student Data Available</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
            {canSelectStudent ? 'Please select a student to view their academic dashboard.' : 'Your academic records are not available at this time.'}
        </p>
        {canSelectStudent && <div className="mt-4"><StudentSelector students={students} selectedStudentId={selectedStudentId} onSelectStudent={handleStudentChange} /></div>}
      </div>
    );
  }

  if (!currentTermData) {
      return (
          <div className="space-y-6">
               <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Academic Center</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        {canSelectStudent ? `Viewing records for ${selectedStudent.name}` : `Welcome, ${selectedStudent.name}`}
                    </p>
                </div>
                 {canSelectStudent && <StudentSelector students={students} selectedStudentId={selectedStudentId} onSelectStudent={handleStudentChange} />}
                 <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                    <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">No Academic History Found</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">There are no report cards available for this student yet.</p>
                </div>
          </div>
      )
  }

  const attendancePercentage = currentTermData.attendance.total > 0 ? (currentTermData.attendance.present / currentTermData.attendance.total) * 100 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Academic Center</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
            {canSelectStudent ? `Viewing records for ${selectedStudent.name}` : `Detailed performance for Term ${currentTermData.term}, ${currentTermData.year}`}
        </p>
      </div>

      {canSelectStudent && <StudentSelector students={students} selectedStudentId={selectedStudentId} onSelectStudent={handleStudentChange} />}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Overall Grade" 
          value={currentTermData.overall.grade} 
          icon={<UserGroupIcon />}
          color="bg-blue-500"
        />
        <SummaryCard 
          title="Average Score" 
          value={`${currentTermData.overall.average.toFixed(1)}%`}
          icon={<ChartBarIcon />}
          color="bg-green-500"
        />
        <SummaryCard 
          title="Class Position" 
          value={currentTermData.overall.position}
          icon={<DocumentCheckIcon />}
          color="bg-yellow-500"
        />
        <SummaryCard 
          title="Attendance" 
          value={`${attendancePercentage.toFixed(1)}%`}
          icon={<UserGroupIcon />}
          color="bg-purple-500"
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
           <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Performance Trend</h2>
          <PerformanceChart data={performanceTrend} theme={theme} />
        </div>
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm space-y-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Student Details</h2>
          <div className="flex items-center space-x-4">
            <img 
              src={selectedStudent.profilePictureUrl} 
              alt={selectedStudent.name} 
              className="w-20 h-20 rounded-full object-cover border-4 border-gray-200 dark:border-gray-600"
            />
            <div>
              <p className="font-bold text-lg text-gray-800 dark:text-gray-100">{selectedStudent.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Adm No: {selectedStudent.admissionNumber}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{selectedStudent.class} {selectedStudent.stream}</p>
            </div>
          </div>
           <div className="pt-4">
              <h3 className="text-md font-semibold text-gray-700 dark:text-gray-200">Principal's Remarks</h3>
              <p className="text-gray-600 dark:text-gray-300 italic mt-1 bg-gray-50 dark:bg-gray-700/50 p-3 rounded-md">
                "{currentTermData.overall.remarks}"
              </p>
            </div>
        </div>
      </div>

      {/* Report Card */}
       <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Detailed Report Card</h2>
          <div className="flex items-center gap-4">
              {selectedStudent.academicHistory.length > 1 && (
                <div className="flex space-x-2">
                    {selectedStudent.academicHistory.map((term, index) => (
                        <button
                            key={index}
                            onClick={() => handleTermChange(index)}
                            className={`px-3 py-1 text-sm rounded-md ${selectedTermIndex === index ? 'bg-brand-blue text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        >
                            Term {term.term}
                        </button>
                    ))}
                </div>
              )}
               <div className="flex items-center gap-2">
                    <button onClick={() => alert('Downloading report card...')} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                        <ArrowDownTrayIcon/> Download
                    </button>
                    <button onClick={() => window.print()} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                        <PrinterIcon/> Print
                    </button>
                </div>
          </div>
        </div>
        <ReportCard termData={currentTermData} />
       </div>

        {/* Class Performance List */}
        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2 mb-4">
                <div>
                    <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">
                        Class Performance: {selectedStudent.class} {selectedStudent.stream}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Performance ranking for the latest term. Your position is highlighted.
                    </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                    <button onClick={() => alert('Downloading class performance list...')} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                        <ArrowDownTrayIcon/> Download
                    </button>
                    <button onClick={() => window.print()} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                        <PrinterIcon/> Print
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Pos</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Adm No.</th>
                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total Marks</th>
                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Average (%)</th>
                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Grade</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {classPerformanceList.length > 0 ? (
                            classPerformanceList.map((perf, index) => (
                                <tr key={perf.id} className={`${perf.id === selectedStudent.id ? 'bg-blue-50 dark:bg-blue-900/30' : 'hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-700 dark:text-gray-300">{index + 1}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{perf.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{perf.admissionNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center font-semibold text-gray-800 dark:text-gray-200">{perf.totalMarks}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-500 dark:text-gray-400">{perf.average.toFixed(1)}</td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-center ${gradeColor(perf.grade)}`}>{perf.grade}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                                    No performance data available for this class.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
      </div>

      {/* Form Performance List */}
      <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2 mb-4">
                <div>
                    <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">
                        Form Performance: {selectedStudent.class}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Performance ranking for the latest term across all streams in your form. Your position is highlighted.
                    </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                    <button onClick={() => alert('Downloading form performance list...')} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                        <ArrowDownTrayIcon/> Download
                    </button>
                    <button onClick={() => window.print()} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                        <PrinterIcon/> Print
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Pos</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Adm No.</th>
                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total Marks</th>
                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Average (%)</th>
                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Grade</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {formPerformanceList.length > 0 ? (
                            formPerformanceList.map((perf, index) => (
                                <tr key={perf.id} className={`${perf.id === selectedStudent.id ? 'bg-blue-50 dark:bg-blue-900/30' : 'hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-700 dark:text-gray-300">{index + 1}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{perf.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{perf.admissionNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center font-semibold text-gray-800 dark:text-gray-200">{perf.totalMarks}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-500 dark:text-gray-400">{perf.average.toFixed(1)}</td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-center ${gradeColor(perf.grade)}`}>{perf.grade}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                                    No performance data available for this form.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
      </div>
    </div>
  );
};

export default Academics;