import { useState } from 'react';

export default function AuthPage({ onAuth }) {
    const [mode, setMode] = useState('login'); // 'login' or 'register'
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        // basic client-side checks before hitting the API
        if (!email.trim() || !password.trim()) {
            setError('Please fill in all fields.');
            return;
        }
        if (mode === 'register' && !name.trim()) {
            setError('Please enter your name.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        setLoading(true);
        try {
            const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
            const url = mode === 'register' ? `${API}/auth/register` : `${API}/auth/login`;

            const body = mode === 'register'
                ? { name: name.trim(), email: email.trim(), password }
                : { email: email.trim(), password };

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await res.json();

            if (!res.ok) throw new Error(data.message || 'Something went wrong.');

            // save token and user info for session persistence
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            onAuth(data.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function toggleMode() {
        setMode((m) => (m === 'login' ? 'register' : 'login'));
        setError('');
    }

    return (
        <div className="auth-page">
            <div className="auth-page__container">
                <div className="auth-page__card">

                    <div className="auth-page__logo">
                        <h1>CipherSQLStudio</h1>
                        <p>Master SQL with real-time practice</p>
                    </div>

                    {/* tab switcher */}
                    <div className="auth-page__tabs">
                        <button
                            type="button"
                            className={`auth-page__tab ${mode === 'login' ? 'auth-page__tab--active' : ''}`}
                            onClick={() => { setMode('login'); setError(''); }}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            className={`auth-page__tab ${mode === 'register' ? 'auth-page__tab--active' : ''}`}
                            onClick={() => { setMode('register'); setError(''); }}
                        >
                            Sign Up
                        </button>
                    </div>

                    {error && <p className="auth-page__error">{error}</p>}

                    <form className="auth-page__form" onSubmit={handleSubmit}>
                        {mode === 'register' && (
                            <div className="auth-page__field">
                                <label className="auth-page__label" htmlFor="auth-name">Name</label>
                                <input
                                    id="auth-name"
                                    className="auth-page__input"
                                    type="text"
                                    placeholder="Your name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoComplete="name"
                                />
                            </div>
                        )}

                        <div className="auth-page__field">
                            <label className="auth-page__label" htmlFor="auth-email">Email</label>
                            <input
                                id="auth-email"
                                className="auth-page__input"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                            />
                        </div>

                        <div className="auth-page__field">
                            <label className="auth-page__label" htmlFor="auth-password">Password</label>
                            <input
                                id="auth-password"
                                className="auth-page__input"
                                type="password"
                                placeholder="At least 6 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                            />
                        </div>

                        <button type="submit" className="auth-page__submit" disabled={loading}>
                            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                        </button>
                    </form>

                    <p className="auth-page__footer">
                        {mode === 'login'
                            ? <>Don&#39;t have an account? <a onClick={toggleMode} role="button" tabIndex={0}>Sign up</a></>
                            : <>Already have an account? <a onClick={toggleMode} role="button" tabIndex={0}>Sign in</a></>
                        }
                    </p>
                </div>
            </div>
        </div>
    );
}
