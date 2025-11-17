import type { Student, Guardian, Announcement, Notification, User, Staff, ActivityLog, SubjectPerformance, TermData, FeeStatement, AttendanceRecord, ClassTimetable, TimeSlot, BlogPost, Assignment, AssignmentSubmission } from '../types';

export const FORMS = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
export const STREAMS = ['North', 'South', 'East', 'West'];
export const SUBJECTS = ['Mathematics', 'English', 'Kiswahili', 'Chemistry', 'Physics', 'Biology', 'History', 'Geography'];
const STAFF_ROLES: Staff['role'][] = ['Teacher', 'Principal', 'Accountant', 'Support Staff', 'IT Technician'];


// --- Data Generation Helpers ---

const firstNames = ['Asha', 'Brian', 'Fatuma', 'David', 'Grace', 'Peter', 'Mary', 'John', 'Esther', 'Samuel', 'Faith', 'Joseph', 'Jane', 'Paul', 'Joyce', 'Daniel', 'Ann', 'James', 'Catherine', 'Michael'];
const lastNames = ['Wanjiru', 'Okello', 'Ali', 'Mwangi', 'Akinyi', 'Koech', 'Njoroge', 'Otieno', 'Kariuki', 'Ochieng', 'Kamau', 'Ouma', 'Wafula', 'Cheruiyot', 'Muthoni'];
const NATIONALITIES = ['Kenyan', 'Ugandan', 'Tanzanian', 'Rwandan', 'South Sudanese'];
const RELATIONSHIPS: Guardian['relationship'][] = ['Father', 'Mother', 'Guardian'];


const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomNumber = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;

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

const generateSubjectPerformance = (basePerformance: number, teacher: string): SubjectPerformance => {
    const cat1 = Math.round(getRandomNumber(basePerformance - 10, basePerformance + 5) * 0.3);
    const cat2 = Math.round(getRandomNumber(basePerformance - 10, basePerformance + 8) * 0.3);
    const exam = Math.round(getRandomNumber(basePerformance - 15, basePerformance + 10) * 0.7);

    const clamp = (num: number, min: number, max: number) => Math.max(min, Math.min(num, max));
    const finalCat1 = clamp(cat1, 5, 30);
    const finalCat2 = clamp(cat2, 5, 30);
    const finalExam = clamp(exam, 10, 70);

    const total = finalCat1 + finalCat2 + finalExam;
    const { grade, remarks } = getGradeAndRemarks(total);

    return {
        subject: getRandomElement(SUBJECTS),
        cat1: finalCat1,
        cat2: finalCat2,
        exam: finalExam,
        total,
        grade,
        remarks,
        teacher,
    };
};

const generateTermData = (term: number, year: number, basePerformance: number): TermData => {
    const subjects = SUBJECTS.map(subject => 
        generateSubjectPerformance(basePerformance, `Teacher ${subject.substring(0,3)}`)
    );
    
    const totalMarks = subjects.reduce((acc, s) => acc + s.total, 0);
    const average = totalMarks / subjects.length;
    const { grade, remarks } = getGradeAndRemarks(average);

    return {
        term,
        year,
        subjects,
        overall: {
            totalMarks,
            average,
            grade,
            position: `${getRandomNumber(1, 45)}/45`,
            remarks: remarks + '. ' + (average > 70 ? 'Excellent work.' : 'Room for improvement.'),
        },
        attendance: {
            total: 65,
            present: getRandomNumber(58, 65),
        },
    };
};

const generateFinanceHistory = (year: number): FeeStatement[] => {
    const history: FeeStatement[] = [];
    for (let term = 1; term <= 3; term++) {
        const tuition = 30000;
        const boarding = 15000;
        const activity = 2500;
        const total = tuition + boarding + activity;
        const paid = getRandomNumber(total - 5000, total);
        const balance = total - paid;
        history.push({
            term,
            year,
            items: [
                { description: 'Tuition Fees', amount: tuition },
                { description: 'Boarding Fees', amount: boarding },
                { description: 'Activity Fee', amount: activity },
            ],
            total,
            payments: [{
                id: `pay-${term}-${Date.now()}`,
                date: new Date(year, (term-1) * 4 + 1, 15).toISOString(),
                receiptNumber: `R-${year}-0${getRandomNumber(100, 999)}`,
                amount: paid,
                method: getRandomElement(['Bank Deposit', 'M-Pesa']),
            }],
            balance,
            dueDate: new Date(year, (term-1) * 4 + 1, 20).toISOString(),
        });
    }
    return history;
};

const generateGuardians = (studentLastName: string, addSampleHistory: boolean): Guardian[] => {
    const guardians: Guardian[] = [];
    const numGuardians = getRandomNumber(1, 2);

    const g1Relationship = numGuardians === 2 ? 'Father' : getRandomElement(RELATIONSHIPS);
    const g1: Guardian = {
        name: `${getRandomElement(firstNames)} ${studentLastName}`,
        phone: `07${String(getRandomNumber(10000000, 99999999))}`,
        idNumber: String(getRandomNumber(20000000, 40000000)),
        nationality: Math.random() < 0.95 ? 'Kenyan' : getRandomElement(NATIONALITIES),
        relationship: g1Relationship,
        communicationHistory: addSampleHistory ? [
            {
                id: `comm-${Date.now()}-1`,
                date: new Date(Date.now() - 5 * 86400000).toISOString(),
                type: 'Phone Call',
                notes: 'Called to discuss fee balance. Parent promised to clear by end of the week.',
                loggedBy: 'Mr. Kamau',
            },
            {
                id: `comm-${Date.now()}-2`,
                date: new Date(Date.now() - 15 * 86400000).toISOString(),
                type: 'Email',
                notes: 'Emailed parent about upcoming parent-teacher meetings.',
                loggedBy: 'Admin User',
            }
        ] : [],
    };
    guardians.push(g1);

    if (numGuardians === 2) {
        const g2: Guardian = {
            name: `${getRandomElement(firstNames)} ${studentLastName}`,
            phone: `07${String(getRandomNumber(10000000, 99999999))}`,
            idNumber: String(getRandomNumber(20000000, 40000000)),
            nationality: g1.nationality,
            relationship: 'Mother',
            communicationHistory: [],
        };
        guardians.push(g2);
    }
    return guardians;
};


const generateStudents = (count: number): Student[] => {
    const students: Student[] = [];
    const currentYear = new Date().getFullYear();

    for (let i = 0; i < count; i++) {
        const lastName = getRandomElement(lastNames);
        const name = `${getRandomElement(firstNames)} ${lastName}`;
        const formIndex = i % FORMS.length;
        const basePerformance = getRandomNumber(40, 85);
        const addSampleHistory = i < 5; // Add history for the first few students
        const guardians = generateGuardians(lastName, addSampleHistory);
        const studentClass = FORMS[formIndex];
        const studentStream = getRandomElement(STREAMS);

        const studentAssignments: AssignmentSubmission[] = [];
        initialAssignments.forEach(asg => {
            if (asg.class === studentClass && asg.stream === studentStream) {
                if (asg.id === 'asg-3' && i < 15) { // First 15 students in this class have a graded past assignment
                    studentAssignments.push({
                        assignmentId: 'asg-3',
                        status: 'Graded',
                        submittedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
                        grade: getRandomElement(['A', 'A-', 'B+', 'B']),
                        feedback: 'Good work. Please check the comments on your paper.'
                    });
                } else {
                    studentAssignments.push({
                        assignmentId: asg.id,
                        status: 'Not Submitted'
                    });
                }
            }
        });

        students.push({
            id: `student-${i + 1}`,
            name,
            admissionNumber: `SCH/${String(i + 1).padStart(3, '0')}/${currentYear - formIndex}`,
            class: studentClass,
            stream: studentStream,
            profilePictureUrl: `https://picsum.photos/seed/${name.replace(' ', '')}/200`,
            guardians,
            academicHistory: [
                generateTermData(1, currentYear, basePerformance),
                generateTermData(2, currentYear, basePerformance + getRandomNumber(-5, 5)),
                generateTermData(3, currentYear, basePerformance + getRandomNumber(-5, 8)),
            ],
            financeHistory: generateFinanceHistory(currentYear),
            assignments: studentAssignments,
        });
    }
    return students;
};

const generateStaff = (count: number): Staff[] => {
    const staff: Staff[] = [];
    // Ensure at least one of each role
    staff.push({
        id: 'staff-principal',
        name: 'Mrs. Maina',
        role: 'Principal',
        phone: '0700112233',
        email: 'maina.p@schoolportal.com',
        avatarUrl: 'https://picsum.photos/seed/principal/200',
    });
    staff.push({
        id: 'staff-accountant-1',
        name: 'Mr. Kamau',
        role: 'Accountant',
        phone: '0799887766',
        email: 'kamau.a@schoolportal.com',
        avatarUrl: 'https://picsum.photos/seed/accountant1/200',
    });
     staff.push({
        id: 'staff-it-1',
        name: 'Alex Mwangi',
        role: 'IT Technician',
        phone: '0711223344',
        email: 'alex.m@schoolportal.com',
        avatarUrl: 'https://picsum.photos/seed/alexmwangi/200',
    });

    for (let i = 3; i < count; i++) {
        const name = `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`;
        const isTeacher = i < count - 5; // Majority are teachers
        // FIX: Use 'as const' to ensure role is inferred as a literal type, not a generic string.
        const role = isTeacher ? 'Teacher' : getRandomElement(['Accountant', 'Support Staff'] as const);
        
        staff.push({
            id: `staff-${i + 1}`,
            name,
            role,
            subject: role === 'Teacher' ? getRandomElement(SUBJECTS) : undefined,
            phone: `07${String(getRandomNumber(10000000, 99999999))}`,
            email: `${name.split(' ')[0].toLowerCase()}.${i}@schoolportal.com`,
            avatarUrl: `https://picsum.photos/seed/${name.replace(' ', '')}/200`,
        });
    }
    return staff;
};

// --- Generated Data ---
export const initialStaff: Staff[] = generateStaff(30);

export const initialAssignments: Assignment[] = [
    {
        id: 'asg-1',
        title: 'Essay: The Role of Technology in Modern Kenya',
        instructions: 'Write a 500-word essay on the impact of mobile technology on Kenyan society. Please cite at least two sources.',
        class: 'Form 4',
        stream: 'North',
        subject: 'English',
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString(), // 7 days from now
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        teacherName: initialStaff.find(s => s.subject === 'English')?.name || 'Ms. Were',
    },
    {
        id: 'asg-2',
        title: 'Algebra Worksheet - Chapter 3',
        instructions: 'Complete all questions from the attached worksheet on quadratic equations.',
        class: 'Form 3',
        stream: 'North',
        subject: 'Mathematics',
        dueDate: new Date(Date.now() + 3 * 86400000).toISOString(), // 3 days from now
        createdAt: new Date().toISOString(),
        teacherName: initialStaff.find(s => s.subject === 'Mathematics')?.name || 'Mr. Otieno',
    },
    {
        id: 'asg-3',
        title: 'Lab Report: Titration Experiment',
        instructions: 'Submit your full lab report for the acid-base titration experiment conducted last week.',
        class: 'Form 4',
        stream: 'North',
        subject: 'Chemistry',
        dueDate: new Date(Date.now() - 2 * 86400000).toISOString(), // Past due
        createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
        teacherName: initialStaff.find(s => s.subject === 'Chemistry')?.name || 'Mr. Kimani',
    }
];

export const initialStudents: Student[] = generateStudents(500);


export const subjectTeachers: Record<string, string[]> = {
  'Mathematics': ['Mr. Otieno', 'Mrs. Kamau'],
  'English': ['Ms. Were'],
  'Kiswahili': ['Mwl. Juma', 'Mwl. Akinyi'],
  'Chemistry': ['Mr. Kimani'],
  'Physics': ['Ms. Davis'],
  'Biology': ['Dr. Said'],
  'History': ['Mr. Onyango'],
  'Geography': ['Mrs. Ali'],
};

export const initialAnnouncements: Announcement[] = [
    {
        id: 'anno-1',
        subject: 'Mid-term Break Announcement',
        message: 'This is to inform all students and parents that the school will break for mid-term on the 20th of July and resume on the 28th of July. We wish you all a restful break.',
        recipients: 'All Students',
        date: '2024-07-15T10:00:00Z',
        sentBy: 'Principal',
    },
    {
        id: 'anno-2',
        subject: 'Form 3 & 4 Science Congress',
        message: 'All Form 3 and 4 students are reminded about the upcoming Science and Engineering Fair. Please submit your projects to Mr. Kimani by this Friday.',
        recipients: 'Form 3 & Form 4 Students',
        date: '2024-07-12T14:30:00Z',
        sentBy: 'Head of Science Dept.',
    }
];

export const mockNotifications: Notification[] = [
    {
        id: 'notif-1',
        type: 'announcement',
        message: 'New announcement: Mid-term Break',
        timestamp: '2024-07-15T10:05:00Z',
        read: false,
    },
    {
        id: 'notif-2',
        type: 'grade',
        message: 'Term 2 grades for Asha Wanjiru have been updated.',
        timestamp: '2024-07-14T18:00:00Z',
        read: false,
    },
     {
        id: 'notif-3',
        type: 'fee',
        message: 'Term 3 fee statements are now available.',
        timestamp: '2024-07-11T09:00:00Z',
        read: true,
    },
     {
        id: 'notif-4',
        type: 'attendance',
        message: 'Brian Okello was marked absent on July 10th.',
        timestamp: '2024-07-10T16:00:00Z',
        read: true,
    }
];

export const mockUsers: Record<string, User> = {
  admin: {
    name: 'Admin User',
    email: 'admin@schoolportal.com',
    role: 'Administrator',
    avatarUrl: 'https://picsum.photos/seed/admin/200',
    lastLogin: new Date(Date.now() - 30 * 60 * 1000).toLocaleString(),
  },
  teacher: {
    name: initialStaff.find(s => s.role === 'Teacher')?.name || 'Sample Teacher',
    email: initialStaff.find(s => s.role === 'Teacher')?.email || 'teacher@schoolportal.com',
    role: 'Teacher',
    avatarUrl: 'https://picsum.photos/seed/teacher/200',
    lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000).toLocaleString(),
  },
  parent: {
    name: initialStudents[0].guardians[0]?.name || 'Sample Parent',
    email: 'parent@email.com',
    role: 'Parent',
    avatarUrl: 'https://picsum.photos/seed/parent/200',
    lastLogin: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleString(),
  },
  student: {
    name: initialStudents[0].name,
    email: 'student@student.schoolportal.com',
    role: 'Student',
    avatarUrl: initialStudents[0].profilePictureUrl,
    lastLogin: new Date(Date.now() - 5 * 60 * 60 * 1000).toLocaleString(),
  },
  it_technician: {
    name: 'Alex Mwangi',
    email: 'alex.m@schoolportal.com',
    role: 'IT Technician',
    avatarUrl: 'https://picsum.photos/seed/alexmwangi/200',
    lastLogin: new Date(Date.now() - 60 * 60 * 1000).toLocaleString(),
  },
};

export const schoolStats = {
  totalStudents: 500,
  totalStaff: 45,
  feesCollectedPercentage: 85,
  attendancePercentage: 92,
};

export const initialActivityLogs: ActivityLog[] = [
    {
        id: 'log-1',
        user: 'Admin User',
        userRole: 'Administrator',
        action: 'Logged In',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
    {
        id: 'log-2',
        user: 'Admin User',
        userRole: 'Administrator',
        action: 'Sent Announcement: "Mid-term Break Announcement"',
        timestamp: '2024-07-15T10:00:00Z',
    },
    {
        id: 'log-3',
        user: 'Mr. Otieno',
        userRole: 'Teacher',
        action: 'Updated marks for Asha Wanjiru in Mathematics',
        timestamp: '2024-07-14T18:00:00Z',
    },
];

export const initialAttendanceRecords: AttendanceRecord[] = [
    {
        date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday's date
        class: 'Form 1',
        stream: 'North',
        studentRecords: {
            'student-1': 'Present',
            'student-12': 'Present',
            'student-23': 'Absent',
            'student-34': 'Late',
            'student-45': 'Excused',
        }
    }
];

// --- Timetable Data ---
export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const TIME_SLOTS: TimeSlot[] = [
  { startTime: '08:00', endTime: '08:40' },
  { startTime: '08:40', endTime: '09:20' },
  { startTime: '09:20', endTime: '10:00' },
  { startTime: '10:00', endTime: '10:20' }, // Short Break
  { startTime: '10:20', endTime: '11:00' },
  { startTime: '11:00', endTime: '11:40' },
  { startTime: '11:40', endTime: '12:20' },
  { startTime: '12:20', endTime: '13:20' }, // Lunch Break
  { startTime: '13:20', endTime: '14:00' },
  { startTime: '14:00', endTime: '14:40' },
  { startTime: '14:40', endTime: '15:20' },
];

const teacherForSubject = (subject: string): Staff => {
  return initialStaff.find(s => s.subject === subject && s.role === 'Teacher') || initialStaff.find(s => s.role === 'Teacher')!;
}

export const initialTimetables: ClassTimetable[] = [
  {
    classIdentifier: 'Form 1-North',
    schedule: {
      '08:00': {
        'Monday': { subject: 'Mathematics', teacherId: teacherForSubject('Mathematics').id, teacherName: teacherForSubject('Mathematics').name },
        'Tuesday': { subject: 'English', teacherId: teacherForSubject('English').id, teacherName: teacherForSubject('English').name },
        'Wednesday': { subject: 'Mathematics', teacherId: teacherForSubject('Mathematics').id, teacherName: teacherForSubject('Mathematics').name },
        'Thursday': { subject: 'Kiswahili', teacherId: teacherForSubject('Kiswahili').id, teacherName: teacherForSubject('Kiswahili').name },
        'Friday': { subject: 'Physics', teacherId: teacherForSubject('Physics').id, teacherName: teacherForSubject('Physics').name },
      },
      '08:40': {
        'Monday': { subject: 'Mathematics', teacherId: teacherForSubject('Mathematics').id, teacherName: teacherForSubject('Mathematics').name },
        'Tuesday': { subject: 'English', teacherId: teacherForSubject('English').id, teacherName: teacherForSubject('English').name },
        'Wednesday': { subject: 'Mathematics', teacherId: teacherForSubject('Mathematics').id, teacherName: teacherForSubject('Mathematics').name },
        'Thursday': { subject: 'Kiswahili', teacherId: teacherForSubject('Kiswahili').id, teacherName: teacherForSubject('Kiswahili').name },
        'Friday': { subject: 'Physics', teacherId: teacherForSubject('Physics').id, teacherName: teacherForSubject('Physics').name },
      },
       '09:20': {
        'Monday': { subject: 'Kiswahili', teacherId: teacherForSubject('Kiswahili').id, teacherName: teacherForSubject('Kiswahili').name },
        'Tuesday': { subject: 'Biology', teacherId: teacherForSubject('Biology').id, teacherName: teacherForSubject('Biology').name },
        'Wednesday': { subject: 'English', teacherId: teacherForSubject('English').id, teacherName: teacherForSubject('English').name },
        'Thursday': { subject: 'Geography', teacherId: teacherForSubject('Geography').id, teacherName: teacherForSubject('Geography').name },
        'Friday': { subject: 'Chemistry', teacherId: teacherForSubject('Chemistry').id, teacherName: teacherForSubject('Chemistry').name },
      },
       '10:20': {
        'Monday': { subject: 'Physics', teacherId: teacherForSubject('Physics').id, teacherName: teacherForSubject('Physics').name },
        'Tuesday': { subject: 'Chemistry', teacherId: teacherForSubject('Chemistry').id, teacherName: teacherForSubject('Chemistry').name },
        'Wednesday': { subject: 'Biology', teacherId: teacherForSubject('Biology').id, teacherName: teacherForSubject('Biology').name },
        'Thursday': { subject: 'History', teacherId: teacherForSubject('History').id, teacherName: teacherForSubject('History').name },
        'Friday': { subject: 'Geography', teacherId: teacherForSubject('Geography').id, teacherName: teacherForSubject('Geography').name },
      },
    },
  },
];


export const initialBlogPosts: BlogPost[] = [
    {
        id: 'blog-1',
        title: 'Our School Shines at the National Science Fair',
        date: '2024-07-20T10:00:00Z',
        excerpt: 'Our Form 3 students brought home the top prize for their innovative water purification project. Their hard work and dedication have made our entire school community proud.',
        author: 'Mr. David Otieno, Head of Science',
        imageUrl: 'https://images.unsplash.com/photo-1576765608866-5b518331398c?q=80&w=2940&auto=format&fit=crop',
    },
    {
        id: 'blog-2',
        title: 'Eagles Football Team Wins Regional Championship!',
        date: '2024-07-18T15:30:00Z',
        excerpt: "A thrilling final match saw our Eagles clinch the victory in the last minute. Congratulations to the team and Coach Koech for an unforgettable season of teamwork and perseverance.",
        author: 'School Administration',
        imageUrl: 'https://images.unsplash.com/photo-1526233139043-453FF4180451?q=80&w=2940&auto=format&fit=crop',
    },
    {
        id: 'blog-3',
        title: 'A Word from the Principal: The Importance of Community',
        date: '2024-07-15T09:00:00Z',
        excerpt: "As we approach the mid-term break, I want to reflect on the strength of our school community. It's the collaboration between students, parents, and teachers that forms the foundation of our success.",
        author: 'Dr. Evelyn Kamau, Principal',
        imageUrl: 'https://images.unsplash.com/photo-15964961818ee?q=80&w=2940&auto=format&fit=crop',
    }
];