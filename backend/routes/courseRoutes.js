const express = require('express');
const router = express.Router();

const pool = require('../db');
const authenticateAdmin = require('../middleware/authMiddleware');

// Protect ALL Course API endpoints
router.use(authenticateAdmin);


// ==========================================
// GET ALL COURSES WITH ENROLLED STUDENTS
// ==========================================

router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                c.id,
                c.course_name,
                COUNT(s.id) OVER (PARTITION BY c.id)::int
                    AS students_enrolled,
                s.id AS student_id,
                s.name AS student_name,
                s.email AS student_email,
                s.age AS student_age

            FROM courses c

            LEFT JOIN students s
                ON LOWER(TRIM(s.course)) =
                   LOWER(TRIM(c.course_name))

            ORDER BY c.course_name ASC, s.name ASC
        `);

        res.status(200).json({
            message: 'Courses fetched successfully!',
            courses: result.rows
        });

    } catch (error) {
        console.error('Error fetching courses:', error);

        res.status(500).json({
            message: 'Failed to fetch courses.'
        });
    }
});


// ==========================================
// CREATE COURSE
// ==========================================

router.post('/', async (req, res) => {
    try {
        const courseName = req.body.course_name?.trim();

        if (!courseName) {
            return res.status(400).json({
                message: 'Course name is required.'
            });
        }

        if (courseName.length > 150) {
            return res.status(400).json({
                message: 'Course name cannot exceed 150 characters.'
            });
        }

        const result = await pool.query(
            `INSERT INTO courses (course_name)
             VALUES ($1)
             RETURNING *`,
            [courseName]
        );

        res.status(201).json({
            message: 'Course added successfully!',
            course: result.rows[0]
        });

    } catch (error) {

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'This course already exists.'
            });
        }

        console.error('Error adding course:', error);

        res.status(500).json({
            message: 'Failed to add course.'
        });
    }
});


// ==========================================
// UPDATE COURSE
// ==========================================

router.put('/:id', async (req, res) => {
    const courseId = Number(req.params.id);

    const courseName =
        typeof req.body.course_name === 'string'
            ? req.body.course_name.trim()
            : '';

    if (!Number.isInteger(courseId) || courseId <= 0) {
        return res.status(400).json({
            message: 'Invalid course ID.'
        });
    }

    if (!courseName) {
        return res.status(400).json({
            message: 'Course name is required.'
        });
    }

    if (courseName.length > 150) {
        return res.status(400).json({
            message: 'Course name cannot exceed 150 characters.'
        });
    }

    let client;

    try {
        client = await pool.connect();

        await client.query('BEGIN');

        // Find and lock the existing course
        const existingCourse = await client.query(
            'SELECT * FROM courses WHERE id = $1 FOR UPDATE',
            [courseId]
        );

        if (existingCourse.rowCount === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        const oldCourseName = existingCourse.rows[0].course_name;

        // Prevent duplicate course names
        const duplicate = await client.query(
            `SELECT id FROM courses
             WHERE id <> $1
             AND LOWER(TRIM(course_name)) = LOWER(TRIM($2))
             LIMIT 1`,
            [courseId, courseName]
        );

        if (duplicate.rowCount > 0) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                message: 'A course with this name already exists.'
            });
        }

        // Update all students enrolled in this course
        const updatedStudents = await client.query(
            `UPDATE students
             SET course = $1
             WHERE LOWER(TRIM(course)) = LOWER(TRIM($2))`,
            [courseName, oldCourseName]
        );

        // Update course name
        const result = await client.query(
            `UPDATE courses
             SET course_name = $1
             WHERE id = $2
             RETURNING *`,
            [courseName, courseId]
        );

        await client.query('COMMIT');

        res.status(200).json({
            message: 'Course updated successfully!',
            course: result.rows[0],
            studentsUpdated: updatedStudents.rowCount
        });

    } catch (error) {

        if (client) {
            await client.query('ROLLBACK').catch(() => {});
        }

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'This course already exists.'
            });
        }

        console.error('Error updating course:', error);

        res.status(500).json({
            message: 'Failed to update course.'
        });

    } finally {
        client?.release();
    }
});


// ==========================================
// DELETE COURSE
// ==========================================

router.delete('/:id', async (req, res) => {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
        return res.status(400).json({
            message: 'Invalid course ID.'
        });
    }

    let client;

    try {
        client = await pool.connect();

        await client.query('BEGIN');

        // Find and lock the course
        const existingCourse = await client.query(
            'SELECT * FROM courses WHERE id = $1 FOR UPDATE',
            [courseId]
        );

        if (existingCourse.rowCount === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        const courseName = existingCourse.rows[0].course_name;

        // Check enrolled students
        const enrollment = await client.query(
            `SELECT COUNT(*)::int AS students_enrolled
             FROM students
             WHERE LOWER(TRIM(course)) = LOWER(TRIM($1))`,
            [courseName]
        );

        const studentCount = enrollment.rows[0].students_enrolled;

        // Prevent deletion if students are enrolled
        if (studentCount > 0) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                message: `Cannot delete this course. ${studentCount} students are currently enrolled.`,
                studentsEnrolled: studentCount
            });
        }

        // Delete course if no students are enrolled
        await client.query(
            'DELETE FROM courses WHERE id = $1',
            [courseId]
        );

        await client.query('COMMIT');

        res.status(200).json({
            message: 'Course deleted successfully!'
        });

    } catch (error) {

        if (client) {
            await client.query('ROLLBACK').catch(() => {});
        }

        console.error('Error deleting course:', error);

        res.status(500).json({
            message: 'Failed to delete course.'
        });

    } finally {
        client?.release();
    }
});


module.exports = router;