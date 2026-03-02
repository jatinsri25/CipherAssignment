import { Router } from 'express';
import { registerUser, loginUser, verifyToken } from '../services/authService.js';

export const authRouter = Router();

// POST /api/auth/register - create a new account
authRouter.post('/register', async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const result = await registerUser({ name, email, password });
        res.status(201).json(result);
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/login - sign in with existing credentials
authRouter.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await loginUser({ email, password });
        res.json(result);
    } catch (err) {
        next(err);
    }
});

// GET /api/auth/me - get current user from the JWT
authRouter.get('/me', async (req, res, next) => {
    try {
        const header = req.headers.authorization || '';
        const token = header.startsWith('Bearer ') ? header.slice(7) : '';

        if (!token) {
            const err = new Error('No token provided.');
            err.statusCode = 401;
            throw err;
        }

        const decoded = verifyToken(token);
        if (!decoded) {
            const err = new Error('Invalid or expired token.');
            err.statusCode = 401;
            throw err;
        }

        res.json({ user: { id: decoded.id, name: decoded.name, email: decoded.email } });
    } catch (err) {
        next(err);
    }
});
