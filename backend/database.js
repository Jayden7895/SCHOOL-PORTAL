const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

// Import mock data from a backend-compatible JS file.
const {
    initialStudents,
    initialStaff,
    initialAnnouncements,
    initialActivityLogs,
    initialAttendanceRecords,
    initialTimetables,
    initialBlogPosts,
    initialAssignments
} = require('./mockData');


async function initializeDatabase() {
    const db = await open({
        filename: path.join(__dirname, 'database.sqlite'),
        driver: sqlite3.Database
    });

    await db.exec('PRAGMA foreign_keys = ON;');
    
    // Define all table schemas
    const schemas = [
        `CREATE TABLE IF NOT EXISTS students (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            admissionNumber TEXT NOT NULL UNIQUE,
            class TEXT,
            stream TEXT,
            profilePictureUrl TEXT,
            guardians TEXT,
            academicHistory TEXT,
            financeHistory TEXT,
            assignments TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS staff (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            role TEXT,
            subject TEXT,
            phone TEXT,
            email TEXT UNIQUE,
            avatarUrl TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS announcements (
            id TEXT PRIMARY KEY,
            subject TEXT,
            message TEXT,
            recipients TEXT,
            date TEXT,
            sentBy TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS activity_logs (
            id TEXT PRIMARY KEY,
            user TEXT,
            userRole TEXT,
            action TEXT,
            timestamp TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS attendance_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            class TEXT NOT NULL,
            stream TEXT NOT NULL,
            studentRecords TEXT,
            UNIQUE(date, class, stream)
        )`,
        `CREATE TABLE IF NOT EXISTS timetables (
            classIdentifier TEXT PRIMARY KEY,
            schedule TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS blog_posts (
            id TEXT PRIMARY KEY,
            title TEXT,
            excerpt TEXT,
            author TEXT,
            date TEXT,
            imageUrl TEXT
        )`,
         `CREATE TABLE IF NOT EXISTS assignments (
            id TEXT PRIMARY KEY,
            title TEXT,
            instructions TEXT,
            class TEXT,
            stream TEXT,
            subject TEXT,
            dueDate TEXT,
            createdAt TEXT,
            teacherName TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS enrollment_applications (
            id TEXT PRIMARY KEY,
            submissionDate TEXT,
            studentDetails TEXT,
            guardianDetails TEXT,
            academicDetails TEXT,
            documents TEXT
        )`
    ];

    // Execute all schema queries
    for (const schema of schemas) {
        await db.exec(schema);
    }
    
    // --- Seeding Logic ---
    const seedTable = async (tableName, data, columns, stringifyIndexes = []) => {
        const count = await db.get(`SELECT COUNT(*) as count FROM ${tableName}`);
        if (count.count === 0 && data.length > 0) {
            console.log(`Seeding ${tableName}...`);
            const placeholders = columns.map(() => '?').join(',');
            const stmt = await db.prepare(`INSERT INTO ${tableName} (${columns.join(',')}) VALUES (${placeholders})`);
            for (const item of data) {
                const values = columns.map((col, index) => {
                    let value = item[col];
                    if (value === undefined) {
                        value = null; // Convert undefined to null for SQLite
                    }
                    return stringifyIndexes.includes(index) ? JSON.stringify(value || (Array.isArray(value) ? [] : {})) : value;
                });
                await stmt.run(values);
            }
            await stmt.finalize();
        }
    };
    
    await seedTable('students', initialStudents, ['id', 'name', 'admissionNumber', 'class', 'stream', 'profilePictureUrl', 'guardians', 'academicHistory', 'financeHistory', 'assignments'], [6, 7, 8, 9]);
    await seedTable('staff', initialStaff, ['id', 'name', 'role', 'subject', 'phone', 'email', 'avatarUrl']);
    await seedTable('announcements', initialAnnouncements, ['id', 'subject', 'message', 'recipients', 'date', 'sentBy']);
    await seedTable('activity_logs', initialActivityLogs, ['id', 'user', 'userRole', 'action', 'timestamp']);
    await seedTable('attendance_records', initialAttendanceRecords, ['date', 'class', 'stream', 'studentRecords'], [3]);
    await seedTable('timetables', initialTimetables, ['classIdentifier', 'schedule'], [1]);
    await seedTable('blog_posts', initialBlogPosts, ['id', 'title', 'excerpt', 'author', 'date', 'imageUrl']);
    await seedTable('assignments', initialAssignments, ['id', 'title', 'instructions', 'class', 'stream', 'subject', 'dueDate', 'createdAt', 'teacherName']);

    return db;
}

module.exports = { initializeDatabase };