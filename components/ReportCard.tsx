
import React from 'react';
import type { TermData } from '../types';

interface ReportCardProps {
  termData: TermData;
}

const gradeColor = (grade: string) => {
  if (grade.startsWith('A')) return 'text-green-500 font-bold';
  if (grade.startsWith('B')) return 'text-blue-500 font-semibold';
  if (grade.startsWith('C')) return 'text-yellow-500';
  if (grade.startsWith('D')) return 'text-orange-500';
  return 'text-red-500';
};

const ReportCard: React.FC<ReportCardProps> = ({ termData }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-700/50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Subject</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">CAT 1 (30)</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">CAT 2 (30)</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Exam (70)</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total (100)</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Grade</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Remarks</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Teacher</th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {termData.subjects.map((subject) => (
            <tr key={subject.subject} className="hover:bg-gray-50 dark:hover:bg-gray-700">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{subject.subject}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{subject.cat1}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{subject.cat2}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{subject.exam}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200 font-semibold">{subject.total}</td>
              <td className={`px-6 py-4 whitespace-nowrap text-sm ${gradeColor(subject.grade)}`}>{subject.grade}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{subject.remarks}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{subject.teacher}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-gray-100 dark:bg-gray-700">
          <tr className="font-bold text-gray-800 dark:text-gray-100">
            <td colSpan={4} className="px-6 py-4 text-right">Overall</td>
            <td className="px-6 py-4">{termData.overall.totalMarks}</td>
            <td className={`px-6 py-4 ${gradeColor(termData.overall.grade)}`}>{termData.overall.grade} ({termData.overall.average.toFixed(1)}%)</td>
            <td colSpan={2} className="px-6 py-4">Position: {termData.overall.position}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default ReportCard;