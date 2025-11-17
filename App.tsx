import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoadingSpinner from './components/LoadingSpinner';
import AnnouncementViewModal from './components/AnnouncementViewModal';
import { mockNotifications, mockUsers } from './services/mockData';
import * as api from './services/api';
import type { Notification, Announcement, UserRole, User, Student, Staff, Assignment } from './types';

// Lazy load all page components
const MarkEntry = lazy(() => import('./components/MarkEntry'));
const Settings = lazy(() => import('./components/Settings'));
const Communication = lazy(() => import('./components/Communication'));
const Finance = lazy(() => import('./components/Finance'));
const Profile = lazy(() => import('./components/Profile'));
const LoginPage = lazy(() => import('./components/LoginPage'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const TeacherDashboard = lazy(() => import('./components/TeacherDashboard'));
const StudentDashboard = lazy(() => import('./components/StudentDashboard'));
const Academics = lazy(() => import('./components/Academics'));
const Attendance = lazy(() => import('./components/Attendance'));
const ManageStudents = lazy(() => import('./components/ManageStudents'));
const ManageStaff = lazy(() => import('./components/ManageStaff'));
const ManageGuardians = lazy(() => import('./components/ManageGuardians'));
const ActivityLog = lazy(() => import('./components/ActivityLog'));
const Timetable = lazy(() => import('./components/Timetable'));
const MyTimetable = lazy(() => import('./components/MyTimetable'));
const ManageBlog = lazy(() => import('./components/ManageBlog'));
const Assignments = lazy(() => import('./components/Assignments'));


const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('login');
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [viewingAnnouncement, setViewingAnnouncement] = useState<Announcement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });

  const fetchDashboardData = useCallback(async () => {
    try {
      const [fetchedStudents, fetchedAnnouncements, fetchedStaff, fetchedAssignments] = await Promise.all([
        api.getStudents(),
        api.getAnnouncements(),
        api.getStaff(),
        api.getAssignments(),
      ]);
      setStudents(fetchedStudents);
      setAnnouncements(fetchedAnnouncements);
      setStaff(fetchedStaff);
      setAssignments(fetchedAssignments);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      const initialFetch = async () => {
        setIsLoading(true);
        await fetchDashboardData();
        setIsLoading(false);
      }
      initialFetch();
      const intervalId = setInterval(fetchDashboardData, 30000); // Refresh dashboard data every 30 seconds
      return () => clearInterval(intervalId); // Cleanup on logout/unmount
    } else {
        setIsLoading(false);
    }
  }, [currentUser, fetchDashboardData]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const logActivity = useCallback(async (action: string, user: User | null = currentUser) => {
    if (!user) return;
    try {
        // No longer managing activityLogs state here, just sending to API
        await api.addActivityLog({
            user: user.name,
            userRole: user.role,
            action,
        });
    } catch (error) {
        console.error("Failed to log activity", error);
    }
  }, [currentUser]);

  const addNotification = (message: string, type: Notification['type']) => {
    const newNotification: Notification = {
      id: `notif-${Date.now()}`,
      type,
      message,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const handleAddAnnouncement = async (announcement: Omit<Announcement, 'id' | 'date' | 'sentBy'>) => {
    const sentBy = currentUser?.name || 'Admin User';
    await api.addAnnouncement({ ...announcement, sentBy });
    addNotification(`New announcement: "${announcement.subject}"`, 'announcement');
    await logActivity(`Sent Announcement: "${announcement.subject}"`);
    await fetchDashboardData(); // Re-fetch dashboard data
  };

  const handleAddStudent = async (studentData: Omit<Student, 'id' | 'academicHistory' | 'financeHistory'>) => {
    await api.addStudent(studentData);
    await logActivity(`Added Student: ${studentData.name}`);
    await fetchDashboardData();
  };

  const handleUpdateStudent = async (student: Student) => {
    await api.updateStudent(student.id, student);
    await logActivity(`Updated details for Student: ${student.name}`);
    await fetchDashboardData();
  };

  const handleDeleteStudent = async (studentId: string) => {
    const studentName = students.find(s => s.id === studentId)?.name || `ID: ${studentId}`;
    await api.deleteStudent(studentId);
    await logActivity(`Deleted Student: ${studentName}`);
    await fetchDashboardData();
  };

  const handleAddStaff = async (staffData: Omit<Staff, 'id'>) => {
    await api.addStaff(staffData);
    await logActivity(`Added Staff: ${staffData.name}`);
    await fetchDashboardData();
  };

  const handleUpdateStaff = async (staffMember: Staff) => {
    await api.updateStaff(staffMember.id, staffMember);
    await logActivity(`Updated Staff: ${staffMember.name}`);
    await fetchDashboardData();
  };

  const handleDeleteStaff = async (staffId: string) => {
    const staffName = staff.find(s => s.id === staffId)?.name || `ID: ${staffId}`;
    await api.deleteStaff(staffId);
    await logActivity(`Deleted Staff: ${staffName}`);
    await fetchDashboardData();
  };

  const handleAddAssignment = async (assignmentData: Omit<Assignment, 'id' | 'createdAt'>) => {
      await api.addAssignment(assignmentData);
      await logActivity(`Created Assignment: ${assignmentData.title}`);
      addNotification(`New Assignment Posted: "${assignmentData.title}" for ${assignmentData.class}`, 'assignment');
      await fetchDashboardData();
  };

  const handleUpdateAssignment = async (assignment: Assignment) => {
      await api.updateAssignment(assignment.id, assignment);
      await logActivity(`Updated Assignment: ${assignment.title}`);
      await fetchDashboardData();
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
      const asgTitle = assignments.find(a => a.id === assignmentId)?.title || `ID: ${assignmentId}`;
      await api.deleteAssignment(assignmentId);
      await logActivity(`Deleted Assignment: ${asgTitle}`);
      await fetchDashboardData();
  };

  const handleAssignmentSubmit = async (studentId: string, assignmentId: string) => {
      const student = students.find(s => s.id === studentId);
      if (!student || !student.assignments) return;

      const updatedStudent = JSON.parse(JSON.stringify(student));
      const submissionIndex = updatedStudent.assignments.findIndex((sub: any) => sub.assignmentId === assignmentId);

      if (submissionIndex > -1) {
          updatedStudent.assignments[submissionIndex].status = 'Submitted';
          updatedStudent.assignments[submissionIndex].submittedAt = new Date().toISOString();
          
          await handleUpdateStudent(updatedStudent); // This already re-fetches
          await logActivity(`Submitted assignment for student: ${student.name}`);
      }
  };


  const handleLogin = (role: UserRole) => {
    const user = mockUsers[role];
    if (user) {
      setCurrentUser(user);
      logActivity('Logged In', user);
      switch (user.role) {
        case 'Administrator': setCurrentView('admin-dashboard'); break;
        case 'Teacher': setCurrentView('teacher-dashboard'); break;
        case 'IT Technician': setCurrentView('manage-blog'); break;
        default: setCurrentView('student-dashboard');
      }
    }
  };
  
  const handleLogout = () => {
    logActivity('Logged Out');
    setCurrentUser(null);
    setCurrentView('login');
    setStudents([]);
    setAnnouncements([]);
    setStaff([]);
    setAssignments([]);
  };
  
  const navigateToDashboard = () => {
    if (currentUser) {
        switch (currentUser.role) {
            case 'Administrator': setCurrentView('admin-dashboard'); break;
            case 'Teacher': setCurrentView('teacher-dashboard'); break;
            case 'IT Technician': setCurrentView('manage-blog'); break;
            default: setCurrentView('student-dashboard'); break;
        }
    }
  }

  if (isLoading && currentView !== 'login') {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
        <LoadingSpinner />
      </div>
    );
  }

  if (!currentUser) {
    return (
        <Suspense fallback={<div className="flex items-center justify-center h-screen"><LoadingSpinner /></div>}>
            <LoginPage onLogin={handleLogin} />
        </Suspense>
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'admin-dashboard':
        return currentUser.role === 'Administrator'
          ? <AdminDashboard setCurrentView={setCurrentView} announcements={announcements} students={students} staff={staff} onViewAnnouncement={setViewingAnnouncement} />
          : null;
      case 'teacher-dashboard':
        return currentUser.role === 'Teacher'
          ? <TeacherDashboard setCurrentView={setCurrentView} user={currentUser} students={students} />
          : null;
      case 'student-dashboard':
        return ['Student', 'Parent'].includes(currentUser.role)
          ? <StudentDashboard user={currentUser} students={students} announcements={announcements} setCurrentView={setCurrentView} assignments={assignments} onViewAnnouncement={setViewingAnnouncement} />
          : null;
      case 'academics':
        return <Academics user={currentUser} theme={theme} students={students} />;
      case 'assignments':
        return ['Student', 'Parent', 'Administrator', 'Teacher'].includes(currentUser.role)
          ? <Assignments
              user={currentUser}
              students={students}
              assignments={assignments}
              onAddAssignment={handleAddAssignment}
              onUpdateAssignment={handleUpdateAssignment}
              onDeleteAssignment={handleDeleteAssignment}
              onSubmitAssignment={handleAssignmentSubmit}
              staff={staff}
            />
          : null;
      case 'attendance':
        return ['Administrator', 'Teacher'].includes(currentUser.role)
          ? <Attendance students={students} />
          : null;
      case 'mark-entry':
        return ['Administrator', 'Teacher'].includes(currentUser.role)
          ? <MarkEntry students={students} onUpdateStudent={handleUpdateStudent} />
          : null;
      case 'settings':
         return ['Administrator', 'Teacher', 'IT Technician'].includes(currentUser.role)
          ? <Settings user={currentUser} theme={theme} setTheme={setTheme} />
          : null;
      case 'communication':
        return <Communication announcements={announcements} addAnnouncement={handleAddAnnouncement} onViewAnnouncement={setViewingAnnouncement} />;
      case 'finance':
        return ['Administrator', 'Parent', 'Student'].includes(currentUser.role)
          ? <Finance user={currentUser} students={students} />
          : null;
      case 'profile':
        return <Profile setCurrentView={setCurrentView} user={currentUser} />;
      case 'manage-students':
        return currentUser.role === 'Administrator'
          ? <ManageStudents students={students} onAdd={handleAddStudent} onUpdate={handleUpdateStudent} onDelete={handleDeleteStudent} />
          : null;
      case 'manage-staff':
        return currentUser.role === 'Administrator'
          ? <ManageStaff staff={staff} onAdd={handleAddStaff} onUpdate={handleUpdateStaff} onDelete={handleDeleteStaff} />
          : null;
      case 'manage-guardians':
        return currentUser.role === 'Administrator'
          ? <ManageGuardians students={students} onAddStudent={handleAddStudent} onUpdateStudent={handleUpdateStudent} />
          : null;
       case 'timetable':
        return currentUser.role === 'Administrator'
          ? <Timetable 
              staff={staff} 
              addNotification={addNotification}
              logActivity={logActivity}
            />
          : null;
      case 'my-timetable':
        return currentUser.role === 'Teacher'
          ? <MyTimetable user={currentUser} staff={staff} />
          : null;
      case 'activity-log':
        return currentUser.role === 'Administrator'
          ? <ActivityLog />
          : null;
       case 'manage-blog':
        return currentUser.role === 'IT Technician'
          ? <ManageBlog logActivity={logActivity} />
          : null;
      default:
        return null;
    }
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 font-sans">
      <Sidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen}
        currentView={currentView}
        setCurrentView={setCurrentView}
        user={currentUser}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
          setCurrentView={setCurrentView}
          notifications={notifications}
          setNotifications={setNotifications}
          onLogout={handleLogout}
          user={currentUser}
          onNavigateHome={navigateToDashboard}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 md:p-6 lg:p-8 relative">
          <Suspense fallback={
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100/50 dark:bg-gray-900/50">
                <LoadingSpinner />
            </div>
          }>
            {renderContent()}
          </Suspense>
        </main>
        <AnnouncementViewModal
          isOpen={!!viewingAnnouncement}
          onClose={() => setViewingAnnouncement(null)}
          announcement={viewingAnnouncement}
        />
      </div>
    </div>
  );
};

export default App;
