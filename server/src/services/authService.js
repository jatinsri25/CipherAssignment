import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';

const SALT_ROUNDS = 10;

// create a jwt with user info baked in
function signToken(user) {
    return jwt.sign(
        { id: user._id.toString(), email: user.email, name: user.name },
        env.jwtSecret,
        { expiresIn: '7d' }
    );
}

export async function registerUser({ name, email, password }) {
    if (!name || !email || !password) {
        const err = new Error('Name, email and password are required.');
        err.statusCode = 400;
        throw err;
    }

    if (password.length < 6) {
        const err = new Error('Password must be at least 6 characters.');
        err.statusCode = 400;
        throw err;
    }

    // check if someone already signed up with this email
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
        const err = new Error('An account with this email already exists.');
        err.statusCode = 409;
        throw err;
    }

    const hash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hash
    });

    return {
        token: signToken(user),
        user: { id: user._id.toString(), name: user.name, email: user.email }
    };
}

export async function loginUser({ email, password }) {
    if (!email || !password) {
        const err = new Error('Email and password are required.');
        err.statusCode = 400;
        throw err;
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    // same error for both wrong email and wrong password (so attackers can't fish for emails)
    if (!user) {
        const err = new Error('Invalid email or password.');
        err.statusCode = 401;
        throw err;
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
        const err = new Error('Invalid email or password.');
        err.statusCode = 401;
        throw err;
    }

    return {
        token: signToken(user),
        user: { id: user._id.toString(), name: user.name, email: user.email }
    };
}

export function verifyToken(token) {
    try {
        return jwt.verify(token, env.jwtSecret);
    } catch {
        return null;
    }
}
