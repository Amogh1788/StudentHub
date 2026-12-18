const express = require('express');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const authenticateAdmin = require('../middleware/authMiddleware');
const pool = require('../db');

const {
    verifyAdminPassword
} = require('../utils/password');

const router = express.Router();

// Limit unsuccessful login attempts
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        message: 'Too many login attempts. Please try again after 15 minutes.'
    }
});

// ADMIN LOGIN API
router.post('/login', loginLimiter, async (req, res) => {

    try {
        const username = typeof req.body.username === 'string'
            ? req.body.username.trim().toLowerCase()
            : '';

        const password = typeof req.body.password === 'string'
            ? req.body.password
            : '';

        // Validate input
        if (!username || !password) {
            return res.status(400).json({
                message: 'Username and password are required.'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured.');
        }

        // Find administrator in PostgreSQL
        const result = await pool.query(
    'SELECT id, username, password_hash, token_version FROM admins WHERE username = $1',
    [username]
);

        if (result.rowCount === 0) {
            return res.status(401).json({
                message: 'Invalid username or password.'
            });
        }

        const admin = result.rows[0];

        // Verify password using Argon2id and Pepper
        const isValidPassword = await verifyAdminPassword(
            password,
            admin.password_hash
        );

        if (!isValidPassword) {
            return res.status(401).json({
                message: 'Invalid username or password.'
            });
        }

        // Generate JWT
        const token = jwt.sign(
    {
        username: admin.username,
        tokenVersion: admin.token_version
    },
    process.env.JWT_SECRET,
    {
        subject: String(admin.id),
        expiresIn: '8h',
        issuer: 'StudentHub',
        audience: 'StudentHub-Admin'
    }
);

        // Set authentication cookie
        res.cookie('studenthub_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 8 * 60 * 60 * 1000,
            path: '/'
        });

        // Update last login time
        await pool.query(
            'UPDATE admins SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
            [admin.id]
        );

        return res.status(200).json({
            message: 'Login successful!',
            admin: {
                id: admin.id,
                username: admin.username
            }
        });

    } catch (error) {

        console.error('Login Error:', error);

        return res.status(500).json({
            message: 'Unable to process login at this time.'
        });
    }

});
    // CHECK ADMIN AUTHENTICATION
router.get('/me', authenticateAdmin, (req, res) => {
    res.status(200).json({
        authenticated: true,
        admin: {
            id: req.admin.id,
            username: req.admin.username
        }
    });
});

// ADMIN LOGOUT API
router.post('/logout', authenticateAdmin, async (req, res) => {
    try {
        // Invalidate all previously issued JWTs
        await pool.query(
            `UPDATE admins
             SET token_version = token_version + 1
             WHERE id = $1`,
            [req.admin.id]
        );

        // Clear authentication cookie
        res.clearCookie('studenthub_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/'
        });

        return res.status(200).json({
            message: 'Logged out successfully!'
        });

    } catch (error) {
        console.error('Logout Error:', error);

        return res.status(500).json({
            message: 'Unable to log out. Please try again.'
        });
    }
});
module.exports = router;