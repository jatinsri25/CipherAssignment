export default function Header({ user, onLogout }) {
    // grab first letter of each word for the avatar
    const initials = (user?.name || '?')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <header className="app-shell__header">
            <div className="app-shell__branding">
                <div>
                    <h1>CipherSQLStudio</h1>
                    <p>Practice SQL assignments with real-time execution and hint-only guidance.</p>
                </div>
            </div>

            <div className="app-shell__user-menu">
                <div className="app-shell__user-info">
                    <span className="app-shell__user-name">{user?.name || 'User'}</span>
                    <span className="app-shell__user-email">{user?.email || ''}</span>
                </div>
                <div className="app-shell__avatar">{initials}</div>
                <button type="button" className="app-shell__logout-btn" onClick={onLogout}>
                    Logout
                </button>
            </div>
        </header>
    );
}
