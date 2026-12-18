const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const courseRoutes = require('./routes/courseRoutes');
require('dotenv').config();

const pool = require('./db');

const app = express();

// Routes
const studentRoutes = require('./routes/studentRoutes');
const authRoutes = require('./routes/authRoutes');

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use('/api/students', studentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);

// Test Route
app.get('/', (req, res) => {
    res.send('Student Management API is Running!');
});

// Database Connection Test
app.get('/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.json({
            message: 'PostgreSQL Connected Successfully!',
            time: result.rows[0].now
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Database connection failed'
        });
    }
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});