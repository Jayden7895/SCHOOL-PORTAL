export interface SubjectPerformance {
  subject: string;
  cat1: number;
  cat2: number;
  exam: number;
  total: number;
  grade: string;
  remarks: string;
  teacher: string;
}

export interface TermData {
  term: number;
  year: number;
  subjects: SubjectPerformance[];
  overall: {
    totalMarks: number;
    average: number;
    grade: string;
    position: string;
    remarks: string;
  };
  attendance: {
    total: number;
    present: number;
  };
}

export interface FeeItem {
  description: string;
  amount: number;
}

export interface Payment {
  id: string;
  date: string;
  receiptNumber: string;
  amount: number;
  method: 'Bank Deposit' | 'M-Pesa' | 'Cheque';
}

export interface FeeStatement {
  term: number;
  year: number;
  items: FeeItem[];
  total: number;
  payments: Payment[];
  balance: number;
  dueDate: string;
}

export interface CommunicationLog {
  id: string;
  date: string;
  type: 'Phone Call' | 'Email' | 'SMS' | 'In-Person Meeting';
  notes: string;
  loggedBy: string;
}

export interface Guardian {
  name: string;
  relationship: 'Father' | 'Mother' | 'Guardian';
  phone: string;
  idNumber: string;
  nationality: string;
  communicationHistory?: CommunicationLog[];
}

export interface Assignment {
  id: string;
  title: string;
  instructions: string;
  class: string;
  stream: string;
  subject: string;
  dueDate: string;
  createdAt: string;
  teacherName: string;
}

export type SubmissionStatus = 'Not Submitted' | 'Submitted' | 'Graded';

export interface AssignmentSubmission {
  assignmentId: string;
  status: SubmissionStatus;
  submittedAt?: string;
  grade?: string;
  feedback?: string;
}

export interface Student {
  id: string;
  name: string;
  admissionNumber: string;
  class: string;
  stream: string;
  profilePictureUrl: string;
  guardians: Guardian[];
  academicHistory: TermData[];
  financeHistory: FeeStatement[];
  assignments?: AssignmentSubmission[];
}

export interface Staff {
  id: string;
  name: string;
  role: 'Teacher' | 'Principal' | 'Accountant' | 'Support Staff' | 'IT Technician';
  subject?: string;
  phone: string;
  email: string;
  avatarUrl: string;
}

export interface PerformanceTrend {
  term: string;
  average: number;
}

export interface Announcement {
  id: string;
  subject: string;
  message: string;
  recipients: string;
  date: string;
  sentBy: string;
}

export interface Notification {
  id: string;
  type: 'grade' | 'announcement' | 'attendance' | 'fee' | 'assignment';
  message: string;
  timestamp: string;
  read: boolean;
}

export type UserRole = 'admin' | 'teacher' | 'parent' | 'student' | 'it_technician';

export interface User {
  name: string;
  email: string;
  role: 'Administrator' | 'Teacher' | 'Parent' | 'Student' | 'IT Technician';
  avatarUrl: string;
  lastLogin: string;
}

export interface ActivityLog {
  id: string;
  user: string;
  userRole: User['role'];
  action: string;
  timestamp: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused';

export interface AttendanceRecord {
  date: string; // YYYY-MM-DD
  class: string;
  stream: string;
  studentRecords: Record<string, AttendanceStatus>; // { [studentId]: status }
}

export interface Lesson {
  subject: string;
  teacherId: string;
  teacherName: string;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
}

export interface ClassTimetable {
  classIdentifier: string; // e.g., "Form 1-North"
  schedule: Record<string, Record<string, Lesson | null>>; // schedule[timeSlot.startTime][day]
}

export type ColorMapping = Record<string, string>;

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  imageUrl: string;
}

export interface UploadedFile {
  name: string;
  type: string;
  size: number;
  base64: string;
}

export interface EnrollmentApplication {
  id: string;
  submissionDate: string;
  studentDetails: {
    firstName: string;
    middleName: string;
    lastName: string;
    dateOfBirth: string;
    gender: string;
  };
  guardianDetails: {
    fullName: string;
    relationship: string;
    phone: string;
    email: string;
    nationalId: string;
  };
  academicDetails: {
    previousSchool: string;
    kcpeIndexNo: string;
    kcpeYear: string;
    kcpeMarks: string;
  };
  documents: {
    birthCertificate: UploadedFile | null;
    kcpeResults: UploadedFile | null;
    guardianId: UploadedFile | null;
  };
}