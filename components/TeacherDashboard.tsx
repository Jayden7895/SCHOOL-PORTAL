import React, { useMemo } from 'react';
import SummaryCard from './SummaryCard';
import { AcademicCapIcon, UsersIcon, PencilSquareIcon, BellIcon, ArrowDownTrayIcon, PrinterIcon } from './icons/Icons';
import type { User, Student } from '../types';

interface TeacherDashboardProps {
  setCurrentView: (view: string) => void;
  user: User;
  students: Student[];
}

const gradeColor = (grade: string) => {
  if (grade.startsWith('A')) return 'text-green-500 font-bold';
  if (grade.startsWith('B')) return 'text-blue-500 font-semibold';
  if (grade.startsWith('C')) return 'text-yellow-500';
  if (grade.startsWith('D')) return 'text-orange-500';
  return 'text-red-500';
};

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ setCurrentView, user, students }) => {
  // Mock data for a teacher's context
  const teacherData = {
    classes: ['Form 3 North', 'Form 3 South', 'Form 4 East'],
    subjects: ['Mathematics', 'Physics'],
    totalStudents: 135,
    recentActivity: [
      "You posted a new announcement: 'Physics CAT 2 Reminder'",
      "Grades for 'Asha Wanjiru' in Mathematics were updated.",
      "3 new messages in 'Form 3 Parents' group.",
    ]
  };

  const coordinatedClass = 'Form 3 North';

  const classStudentsPerformance = useMemo(() => {
    const classStudents = students.filter(s => `${s.class} ${s.stream}` === coordinatedClass);

    const performanceData = classStudents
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
  }, [students, coordinatedClass]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Teacher's Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back, {user.name}!</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Classes Assigned" 
          value={String(teacherData.classes.length)}
          icon={<AcademicCapIcon />}
          color="bg-blue-500"
        />
        <SummaryCard 
          title="Total Students" 
          value={String(teacherData.totalStudents)}
          icon={<UsersIcon />}
          color="bg-green-500"
        />
         <SummaryCard 
          title="Subjects Taught" 
          value={String(teacherData.subjects.length)}
          icon={<PencilSquareIcon />}
          color="bg-yellow-500"
        />
         <SummaryCard 
          title="Unread Messages" 
          value="3"
          icon={<BellIcon />}
          color="bg-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
           <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">My Classes</h2>
           <div className="space-y-3">
            {teacherData.classes.map(className => (
                <div key={className} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                    <p className="font-medium text-gray-800 dark:text-gray-200">{className}</p>
                    <div className="flex gap-2">
                         <button onClick={() => setCurrentView('mark-entry')} className="text-sm text-brand-blue hover:underline">Enter Marks</button>
                         <button className="text-sm text-gray-500 dark:text-gray-400 hover:underline">View Students</button>
                    </div>
                </div>
            ))}
           </div>
        </div>
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm space-y-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Quick Links</h2>
           <button onClick={() => setCurrentView('mark-entry')} className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/50 dark:hover:bg-blue-900/80 rounded-md font-medium text-brand-blue">
            Go to Mark Entry
          </button>
           <button onClick={() => setCurrentView('communication')} className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/50 dark:hover:bg-blue-900/80 rounded-md font-medium text-brand-blue">
            Go to Communication
          </button>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2 mb-4">
            <div>
                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">
                    Class Performance List: {coordinatedClass}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Performance ranking for the latest term.
                </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                <button onClick={() => alert('Downloading performance list...')} className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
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
                    {classStudentsPerformance.length > 0 ? (
                        classStudentsPerformance.map((perf, index) => (
                            <tr key={perf.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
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

    </div>
  );
};

export default TeacherDashboard;