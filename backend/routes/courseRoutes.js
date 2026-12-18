const express = require('express');
const router = express.Router();

const pool = require('../db');
const authenticateAdmin = require('../middleware/authMiddleware');

// Protect ALL Course API endpoints
router.use(authenticateAdmin);

// GET All Courses with Enrolled Students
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
// CREATE Course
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
module.exports = router;