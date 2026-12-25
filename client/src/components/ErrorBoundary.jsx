import React from 'react';

import Logo from './Logo';

class ErrorBoundary extends React.Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;

        return (
            <main className="splash">
                <Logo size={44} />
                <h1>Chatter stopped working</h1>
                <p>Reload the page to carry on. Messages you already sent are safe.</p>
                <button type="button" className="button primary" onClick={() => window.location.reload()}>Reload</button>
            </main>
        );
    }
}

export default ErrorBoundary;
