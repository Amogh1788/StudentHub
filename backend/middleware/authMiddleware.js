const jwt = require('jsonwebtoken');
const pool = require('../db');

async function authenticateAdmin(req, res, next) {
    try {
        const token = req.cookies?.studenthub_token;

        if (!token) {
            return res.status(401).json({
                message: 'Authentication required.'
            });
        }

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                issuer: 'StudentHub',
                audience: 'StudentHub-Admin'
            }
        );

        // Retrieve administrator and current token version
        const result = await pool.query(
            'SELECT id, username, token_version FROM admins WHERE id = $1',
            [decoded.sub]
        );

        if (result.rowCount === 0) {
            return res.status(401).json({
                message: 'Administrator account not found.'
            });
        }

        const admin = result.rows[0];

        // Check whether the JWT has been invalidated
        if (decoded.tokenVersion !== admin.token_version) {
            return res.status(401).json({
                message: 'Session expired. Please log in again.'
            });
        }

        req.admin = {
            id: admin.id,
            username: admin.username
        };

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired session.'
        });
    }
}

module.exports = authenticateAdmin;