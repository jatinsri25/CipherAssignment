import { verifyToken } from '../services/authService.js';

// this middleware is "optional" — it tries to read the JWT
// but doesn't block the request if there's no token.
// we use it so we can attach the userId to attempt logs.
export function optionalAuth(req, _res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';

    if (token) {
        const payload = verifyToken(token);
        if (payload) {
            req.userId = payload.id;
            req.userName = payload.name;
        }
    }

    // default to anonymous if no valid token
    req.userId = req.userId || 'anonymous';
    next();
}
