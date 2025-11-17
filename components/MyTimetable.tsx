import React, { useMemo, useState, useEffect } from 'react';
import type { User, Staff, ClassTimetable } from '../types';
import { DAYS_OF_WEEK, TIME_SLOTS } from '../services/mockData';
import * as api from '../services/api';
import LoadingSpinner from './LoadingSpinner';

interface MyTimetableProps {
  user: User;
  staff: Staff[];
}

const MyTimetable: React.FC<MyTimetableProps> = ({ user, staff }) => {
  const [timetables, setTimetables] = useState<ClassTimetable[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTimetables = async () => {
        setIsLoading(true);
        try {
            const fetched = await api.getTimetables();
            setTimetables(fetched);
        } catch (error) {
            console.error("Failed to fetch timetables", error);
        } finally {
            setIsLoading(false);
        }
    };
    fetchTimetables();
  }, []);

  const currentUserStaffProfile = useMemo(() => {
    return staff.find(s => s.name === user.name && s.role === 'Teacher');
  }, [staff, user]);

  const teacherTimetable = useMemo(() => {
    if (!currentUserStaffProfile) return {};

    const schedule: Record<string, Record<string, { subject: string, classIdentifier: string } | null>> = {};

    timetables.forEach(classTimetable => {
      Object.entries(classTimetable.schedule).forEach(([startTime, daySchedule]) => {
        Object.entries(daySchedule).forEach(([day, lesson]) => {
          if (lesson && lesson.teacherId === currentUserStaffProfile.id) {
            if (!schedule[startTime]) schedule[startTime] = {};
            schedule[startTime][day] = {
              subject: lesson.subject,
              classIdentifier: classTimetable.classIdentifier,
            };
          }
        });
      });
    });
    return schedule;
  }, [timetables, currentUserStaffProfile]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">My Timetable</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Here is your personal teaching schedule for the week.</p>
      </div>

       <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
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
                                    const lessonInfo = teacherTimetable?.[startTime]?.[day];
                                    return (
                                        <td key={day} className="p-2 border border-gray-200 dark:border-gray-700 h-20 w-32">
                                            {lessonInfo ? (
                                                <div className="text-center bg-blue-50 dark:bg-blue-900/30 rounded-md p-2 h-full flex flex-col justify-center">
                                                    <p className="font-bold text-sm text-gray-800 dark:text-gray-100">{lessonInfo.subject}</p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">{lessonInfo.classIdentifier.replace('-', ' ')}</p>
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
    </div>
  );
};

export default MyTimetable;
