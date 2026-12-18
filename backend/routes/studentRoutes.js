const express = require('express');
const router = express.Router();

const pool = require('../db');
const authenticateAdmin = require('../middleware/authMiddleware');

// Protect ALL Student CRUD endpoints
router.use(authenticateAdmin);

// CREATE Student
router.post('/', async (req, res) => {
    try {
        const { name, email, course, age } = req.body;

        const result = await pool.query(
            'INSERT INTO students (name, email, course, age) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, email, course, age]
        );

        res.status(201).json({
            message: 'Student added successfully!',
            student: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to add student' });
    }
});

// READ All Students
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM students ORDER BY id ASC'
        );

        res.status(200).json({
            message: 'Students fetched successfully!',
            students: result.rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

// UPDATE Student
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, course, age } = req.body;

        const result = await pool.query(
            'UPDATE students SET name = $1, email = $2, course = $3, age = $4 WHERE id = $5 RETURNING *',
            [name, email, course, age, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json({
            message: 'Student updated successfully!',
            student: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update student' });
    }
});

// DELETE Student
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM students WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json({
            message: 'Student deleted successfully!',
            student: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete student' });
    }
});

module.exports = router;