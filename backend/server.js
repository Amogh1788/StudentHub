const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');
const app = express();
const studentRoutes = require('./routes/studentRoutes');
// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/students', studentRoutes);

// Test Route
app.get('/', (req, res) => {
    res.send('Student Management API is Running!');
});
app.get('/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({
            message: 'PostgreSQL Connected Successfully!',
            time: result.rows[0].now
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database connection failed' });
    }
});
// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});