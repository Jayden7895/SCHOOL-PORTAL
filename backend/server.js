const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./database');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increase limit for file uploads

let db;

// --- Helper to stringify object fields for DB insertion/update ---
const stringifyFields = (data, fields) => {
    const newData = { ...data };
    for (const field of fields) {
        if (newData[field] !== undefined) {
            newData[field] = JSON.stringify(newData[field]);
        }
    }
    return newData;
};

(async () => {
    db = await initializeDatabase();
    console.log("Database initialized.");

    // --- API Endpoints ---
    const router = express.Router();

    // Generic GET all
    router.get('/:resource', async (req, res) => {
        try {
            const items = await db.all(`SELECT * FROM ${req.params.resource.replace('-', '_')}`);
            res.json(items);
        } catch (err) => {
            res.status(500).json({ error: err.message });
        }
    });

    // --- Students ---
    router.post('/students', async (req, res) => {
        try {
            const studentData = stringifyFields(req.body, ['guardians', 'academicHistory', 'financeHistory', 'assignments']);
            const newStudent = {
                id: `student-${Date.now()}`,
                ...studentData,
                academicHistory: '[]',
                financeHistory: '[]',
                assignments: '[]',
                profilePictureUrl: studentData.profilePictureUrl || `https://picsum.photos/seed/${studentData.name.replace(/\s/g, '') || Date.now()}/200`,
            };
            await db.run(
                'INSERT INTO students (id, name, admissionNumber, class, stream, profilePictureUrl, guardians) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [newStudent.id, newStudent.name, newStudent.admissionNumber, newStudent.class, newStudent.stream, newStudent.profilePictureUrl, newStudent.guardians]
            );
            res.status(201).json(newStudent);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    router.put('/students/:id', async (req, res) => {
        try {
            const studentData = stringifyFields(req.body, ['guardians', 'academicHistory', 'financeHistory', 'assignments']);
            const result = await db.run(
                'UPDATE students SET name=?, admissionNumber=?, class=?, stream=?, profilePictureUrl=?, guardians=?, academicHistory=?, financeHistory=?, assignments=? WHERE id=?',
                [studentData.name, studentData.admissionNumber, studentData.class, studentData.stream, studentData.profilePictureUrl, studentData.guardians, studentData.academicHistory, studentData.financeHistory, studentData.assignments, req.params.id]
            );
            if (result.changes === 0) return res.status(404).json({ error: 'Student not found' });
            res.json(req.body); // Return original object, not stringified one
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    
    router.delete('/students/:id', async (req, res) => {
        try {
            const result = await db.run('DELETE FROM students WHERE id = ?', [req.params.id]);
            if (result.changes === 0) return res.status(404).json({ error: 'Student not found' });
            res.json({ id: req.params.id });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- Announcements ---
    router.post('/announcements', async (req, res) => {
        try {
            const newAnnouncement = {
                id: `anno-${Date.now()}`,
                date: new Date().toISOString(),
                ...req.body,
            };
            await db.run(
                'INSERT INTO announcements (id, subject, message, recipients, date, sentBy) VALUES (?, ?, ?, ?, ?, ?)',
                [newAnnouncement.id, newAnnouncement.subject, newAnnouncement.message, newAnnouncement.recipients, newAnnouncement.date, newAnnouncement.sentBy]
            );
            res.status(201).json(newAnnouncement);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

     // --- Staff ---
    router.post('/staff', async (req, res) => {
        try {
            const newStaff = {
                id: `staff-${Date.now()}`,
                ...req.body,
                avatarUrl: req.body.avatarUrl || `https://picsum.photos/seed/${req.body.name.replace(/\s/g, '') || Date.now()}/200`,
            };
            await db.run(
                'INSERT INTO staff (id, name, role, subject, phone, email, avatarUrl) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [newStaff.id, newStaff.name, newStaff.role, newStaff.subject || null, newStaff.phone, newStaff.email, newStaff.avatarUrl]
            );
            res.status(201).json(newStaff);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    router.put('/staff/:id', async (req, res) => {
        try {
            const { name, role, subject, phone, email, avatarUrl } = req.body;
            const result = await db.run(
                'UPDATE staff SET name=?, role=?, subject=?, phone=?, email=?, avatarUrl=? WHERE id=?',
                [name, role, subject || null, phone, email, avatarUrl, req.params.id]
            );
            if (result.changes === 0) return res.status(404).json({ error: 'Staff not found' });
            res.json(req.body);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    
    router.delete('/staff/:id', async (req, res) => {
        try {
            const result = await db.run('DELETE FROM staff WHERE id = ?', [req.params.id]);
            if (result.changes === 0) return res.status(404).json({ error: 'Staff not found' });
            res.json({ id: req.params.id });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    
    // --- Activity Logs ---
    router.get('/activity-logs', async (req, res) => {
        try {
            const items = await db.all('SELECT * FROM activity_logs ORDER BY timestamp DESC');
            res.json(items);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    
    router.post('/activity-logs', async (req, res) => {
        try {
            const newLog = {
                id: `log-${Date.now()}`,
                timestamp: new Date().toISOString(),
                ...req.body,
            };
            await db.run(
                'INSERT INTO activity_logs (id, user, userRole, action, timestamp) VALUES (?, ?, ?, ?, ?)',
                [newLog.id, newLog.user, newLog.userRole, newLog.action, newLog.timestamp]
            );
            res.status(201).json(newLog);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    
    // --- Attendance ---
    router.post('/attendance', async (req, res) => {
        try {
            const { date, class: className, stream, studentRecords } = req.body;
            await db.run(
                'INSERT INTO attendance_records (date, class, stream, studentRecords) VALUES (?, ?, ?, ?) ON CONFLICT(date, class, stream) DO UPDATE SET studentRecords=excluded.studentRecords',
                [date, className, stream, JSON.stringify(studentRecords)]
            );
            res.status(201).json(req.body);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- Timetables ---
    router.post('/timetables', async (req, res) => {
        try {
            const { classIdentifier, schedule } = req.body;
            await db.run(
                'INSERT INTO timetables (classIdentifier, schedule) VALUES (?, ?) ON CONFLICT(classIdentifier) DO UPDATE SET schedule=excluded.schedule',
                [classIdentifier, JSON.stringify(schedule)]
            );
            res.status(201).json(req.body);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    
    // --- Blog Posts ---
    router.post('/blog-posts', async (req, res) => {
        try {
            const newPost = {
                id: `blog-${Date.now()}`,
                date: new Date().toISOString(),
                ...req.body,
            };
            await db.run(
                'INSERT INTO blog_posts (id, title, excerpt, author, date, imageUrl) VALUES (?, ?, ?, ?, ?, ?)',
                [newPost.id, newPost.title, newPost.excerpt, newPost.author, newPost.date, newPost.imageUrl]
            );
            res.status(201).json(newPost);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    router.put('/blog-posts/:id', async (req, res) => {
        try {
            const { title, excerpt, author, date, imageUrl } = req.body;
            const result = await db.run(
                'UPDATE blog_posts SET title=?, excerpt=?, author=?, date=?, imageUrl=? WHERE id=?',
                [title, excerpt, author, date, imageUrl, req.params.id]
            );
            if (result.changes === 0) return res.status(404).json({ error: 'Post not found' });
            res.json(req.body);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    router.delete('/blog-posts/:id', async (req, res) => {
        try {
            const result = await db.run('DELETE FROM blog_posts WHERE id = ?', [req.params.id]);
            if (result.changes === 0) return res.status(404).json({ error: 'Post not found' });
            res.json({ id: req.params.id });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- Assignments ---
    router.post('/assignments', async (req, res) => {
        try {
            const newAsg = {
                id: `asg-${Date.now()}`,
                createdAt: new Date().toISOString(),
                ...req.body,
            };
            await db.run('BEGIN TRANSACTION');
            await db.run(
                'INSERT INTO assignments (id, title, instructions, class, stream, subject, dueDate, createdAt, teacherName) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [newAsg.id, newAsg.title, newAsg.instructions, newAsg.class, newAsg.stream, newAsg.subject, newAsg.dueDate, newAsg.createdAt, newAsg.teacherName]
            );
            // This is a complex operation, simplified here. A real app might use a job queue.
            const students = await db.all('SELECT id, assignments FROM students WHERE class = ? AND stream = ?', [newAsg.class, newAsg.stream]);
            for (const student of students) {
                const assignments = JSON.parse(student.assignments || '[]');
                if (!assignments.some(a => a.assignmentId === newAsg.id)) {
                    assignments.push({ assignmentId: newAsg.id, status: 'Not Submitted' });
                    await db.run('UPDATE students SET assignments = ? WHERE id = ?', [JSON.stringify(assignments), student.id]);
                }
            }
            await db.run('COMMIT');
            res.status(201).json(newAsg);
        } catch (err) {
            await db.run('ROLLBACK');
            res.status(500).json({ error: err.message });
        }
    });
     router.put('/assignments/:id', async (req, res) => {
        try {
            const { title, instructions, class: className, stream, subject, dueDate } = req.body;
            const result = await db.run(
                'UPDATE assignments SET title=?, instructions=?, class=?, stream=?, subject=?, dueDate=? WHERE id=?',
                [title, instructions, className, stream, subject, dueDate, req.params.id]
            );
            if (result.changes === 0) return res.status(404).json({ error: 'Assignment not found' });
            res.json(req.body);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    router.delete('/assignments/:id', async (req, res) => {
        try {
            await db.run('BEGIN TRANSACTION');
            const result = await db.run('DELETE FROM assignments WHERE id = ?', [req.params.id]);
            if (result.changes === 0) {
                 await db.run('ROLLBACK');
                 return res.status(404).json({ error: 'Assignment not found' });
            }
            // Also remove from students
            const students = await db.all('SELECT id, assignments FROM students');
             for (const student of students) {
                let assignments = JSON.parse(student.assignments || '[]');
                const initialLength = assignments.length;
                assignments = assignments.filter(a => a.assignmentId !== req.params.id);
                if (assignments.length < initialLength) {
                     await db.run('UPDATE students SET assignments = ? WHERE id = ?', [JSON.stringify(assignments), student.id]);
                }
            }
            await db.run('COMMIT');
            res.json({ id: req.params.id });
        } catch (err) {
            await db.run('ROLLBACK');
            res.status(500).json({ error: err.message });
        }
    });
    
    // --- Enrollment ---
    router.post('/enrollment', async (req, res) => {
        try {
            const appData = stringifyFields(req.body, ['studentDetails', 'guardianDetails', 'academicDetails', 'documents']);
            const newApp = {
                id: `APP-${Date.now()}`,
                submissionDate: new Date().toISOString(),
                ...appData
            };
            await db.run(
                'INSERT INTO enrollment_applications (id, submissionDate, studentDetails, guardianDetails, academicDetails, documents) VALUES (?, ?, ?, ?, ?, ?)',
                [newApp.id, newApp.submissionDate, newApp.studentDetails, newApp.guardianDetails, newApp.academicDetails, newApp.documents]
            );
            res.status(201).json({ applicationId: newApp.id });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });


    app.use('/api', router);

    app.listen(PORT, () => {
        console.log(`Backend server running on http://localhost:${PORT}`);
    });

})();