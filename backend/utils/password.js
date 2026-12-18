const argon2 = require('argon2');
const { createHmac } = require('crypto');

// Retrieve Pepper from environment variables
const getPepper = () => {
    const pepper = process.env.PASSWORD_PEPPER;

    if (!pepper || !/^[a-f0-9]{64}$/i.test(pepper)) {
        throw new Error('Invalid or missing PASSWORD_PEPPER configuration.');
    }

    return Buffer.from(pepper, 'hex');
};

// Apply HMAC-SHA256 Pepper
const pepperPassword = (password) => {
    if (typeof password !== 'string' || password.length === 0) {
        throw new Error('Password must be a non-empty string.');
    }

    return createHmac('sha256', getPepper())
        .update(password, 'utf8')
        .digest();
};

// Hash password using Argon2id
const hashAdminPassword = async (password) => {
    const pepperedPassword = pepperPassword(password);

    return await argon2.hash(pepperedPassword, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
        hashLength: 32,
        saltLength: 16
    });
};

// Verify password
const verifyAdminPassword = async (password, storedHash) => {
    if (typeof storedHash !== 'string' || !storedHash.startsWith('$argon2id$')) {
        return false;
    }

    const pepperedPassword = pepperPassword(password);

    return await argon2.verify(storedHash, pepperedPassword);
};

module.exports = {
    hashAdminPassword,
    verifyAdminPassword
};