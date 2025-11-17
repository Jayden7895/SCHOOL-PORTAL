import type { Student, Announcement, Staff, ActivityLog, AttendanceRecord, ClassTimetable, BlogPost, EnrollmentApplication, Assignment } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

// --- Helper for handling fetch responses ---
const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error: ${response.statusText} - ${errorText}`);
    }
    return response.json();
};

// --- Helper to parse JSON fields from backend data ---
const parseStudent = (student: any): Student => ({
    ...student,
    guardians: typeof student.guardians === 'string' ? JSON.parse(student.guardians || '[]') : student.guardians,
    academicHistory: typeof student.academicHistory === 'string' ? JSON.parse(student.academicHistory || '[]') : student.academicHistory,
    financeHistory: typeof student.financeHistory === 'string' ? JSON.parse(student.financeHistory || '[]') : student.financeHistory,
    assignments: typeof student.assignments === 'string' ? JSON.parse(student.assignments || '[]') : student.assignments,
});

const parseTimetable = (timetable: any): ClassTimetable => ({
    ...timetable,
    schedule: typeof timetable.schedule === 'string' ? JSON.parse(timetable.schedule || '{}') : timetable.schedule,
});

const parseEnrollment = (app: any): EnrollmentApplication => ({
    ...app,
    studentDetails: typeof app.studentDetails === 'string' ? JSON.parse(app.studentDetails || '{}') : app.studentDetails,
    guardianDetails: typeof app.guardianDetails === 'string' ? JSON.parse(app.guardianDetails || '{}') : app.guardianDetails,
    academicDetails: typeof app.academicDetails === 'string' ? JSON.parse(app.academicDetails || '{}') : app.academicDetails,
    documents: typeof app.documents === 'string' ? JSON.parse(app.documents || '{}') : app.documents,
});


// --- Student APIs ---
export const getStudents = async (): Promise<Student[]> => {
    const response = await fetch(`${API_BASE_URL}/students`);
    const students = await handleResponse(response);
    return students.map(parseStudent);
};

export const addStudent = (studentData: Omit<Student, 'id' | 'academicHistory' | 'financeHistory'>): Promise<Student> => {
    return fetch(`${API_BASE_URL}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData),
    }).then(handleResponse).then(parseStudent);
};

export const updateStudent = (studentId: string, updatedData: Student): Promise<Student> => {
    return fetch(`${API_BASE_URL}/students/${studentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
    }).then(handleResponse).then(parseStudent);
};

export const deleteStudent = (studentId: string): Promise<{ id: string }> => {
    return fetch(`${API_BASE_URL}/students/${studentId}`, {
        method: 'DELETE',
    }).then(handleResponse);
};

// --- Announcement APIs ---
export const getAnnouncements = (): Promise<Announcement[]> => {
    return fetch(`${API_BASE_URL}/announcements`).then(handleResponse);
};

export const addAnnouncement = (announcementData: Omit<Announcement, 'id' | 'date'>): Promise<Announcement> => {
    return fetch(`${API_BASE_URL}/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(announcementData),
    }).then(handleResponse);
};

// --- Staff APIs ---
export const getStaff = (): Promise<Staff[]> => {
    return fetch(`${API_BASE_URL}/staff`).then(handleResponse);
};

export const addStaff = (staffData: Omit<Staff, 'id'>): Promise<Staff> => {
    return fetch(`${API_BASE_URL}/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(staffData),
    }).then(handleResponse);
};

export const updateStaff = (staffId: string, updatedData: Staff): Promise<Staff> => {
    return fetch(`${API_BASE_URL}/staff/${staffId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
    }).then(handleResponse);
};

export const deleteStaff = (staffId: string): Promise<{ id: string }> => {
    return fetch(`${API_BASE_URL}/staff/${staffId}`, {
        method: 'DELETE',
    }).then(handleResponse);
};

// --- Activity Log APIs ---
export const getActivityLogs = (): Promise<ActivityLog[]> => {
    return fetch(`${API_BASE_URL}/activity-logs`).then(handleResponse);
};

export const addActivityLog = (logData: Omit<ActivityLog, 'id' | 'timestamp'>): Promise<ActivityLog> => {
    return fetch(`${API_BASE_URL}/activity-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData),
    }).then(handleResponse);
};

// --- Attendance APIs ---
export const getAttendanceRecords = (): Promise<AttendanceRecord[]> => {
    return fetch(`${API_BASE_URL}/attendance`).then(handleResponse);
};

export const saveAttendanceRecords = (newRecord: AttendanceRecord): Promise<AttendanceRecord> => {
    return fetch(`${API_BASE_URL}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRecord),
    }).then(handleResponse);
};

// --- Timetable APIs ---
export const getTimetables = async (): Promise<ClassTimetable[]> => {
    const response = await fetch(`${API_BASE_URL}/timetables`);
    const timetables = await handleResponse(response);
    return timetables.map(parseTimetable);
};

export const updateTimetable = (updatedTimetable: ClassTimetable): Promise<ClassTimetable> => {
    return fetch(`${API_BASE_URL}/timetables`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTimetable),
    }).then(handleResponse).then(parseTimetable);
};

// --- Blog Post APIs ---
export const getBlogPosts = (): Promise<BlogPost[]> => {
    return fetch(`${API_BASE_URL}/blog-posts`).then(handleResponse);
};

export const addBlogPost = (postData: Omit<BlogPost, 'id' | 'date'>): Promise<BlogPost> => {
    return fetch(`${API_BASE_URL}/blog-posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData),
    }).then(handleResponse);
};

export const updateBlogPost = (postId: string, updatedData: BlogPost): Promise<BlogPost> => {
    return fetch(`${API_BASE_URL}/blog-posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
    }).then(handleResponse);
};

export const deleteBlogPost = (postId: string): Promise<{ id: string }> => {
    return fetch(`${API_BASE_URL}/blog-posts/${postId}`, {
        method: 'DELETE',
    }).then(handleResponse);
};

// --- Enrollment APIs ---
export const submitEnrollmentApplication = (applicationData: Omit<EnrollmentApplication, 'id' | 'submissionDate'>): Promise<{ applicationId: string }> => {
    return fetch(`${API_BASE_URL}/enrollment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicationData),
    }).then(handleResponse);
};

// --- Assignment APIs ---
export const getAssignments = (): Promise<Assignment[]> => {
    return fetch(`${API_BASE_URL}/assignments`).then(handleResponse);
};

export const addAssignment = (assignmentData: Omit<Assignment, 'id' | 'createdAt'>): Promise<Assignment> => {
    return fetch(`${API_BASE_URL}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assignmentData),
    }).then(handleResponse);
};

export const updateAssignment = (assignmentId: string, updatedData: Assignment): Promise<Assignment> => {
    return fetch(`${API_BASE_URL}/assignments/${assignmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
    }).then(handleResponse);
};

export const deleteAssignment = (assignmentId: string): Promise<{ id: string }> => {
    return fetch(`${API_BASE_URL}/assignments/${assignmentId}`, {
        method: 'DELETE',
    }).then(handleResponse);
};
