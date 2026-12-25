import React, { useEffect, useState } from 'react';
import { StreamChat } from 'stream-chat';

import { Auth, Logo, Workspace } from './components';
import { clearSession, readSession } from './lib/session';
import { clearDrafts } from './lib/storage';

const apiKey = process.env.REACT_APP_STREAM_API_KEY || 'fp9uybjn3zx3';
const client = StreamChat.getInstance(apiKey, { baseURL: process.env.REACT_APP_STREAM_URL });

const connect = ({ token, userId, username, fullName, avatarURL }) =>
    client.connectUser({
        id: userId,
        name: username,
        fullName,
        image: avatarURL,
    }, token);

const App = () => {
    const [session, setSession] = useState(readSession);
    const [status, setStatus] = useState('connecting');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!session) return undefined;

        let current = true;
        setStatus('connecting');
        connect(session)
            .then(() => current && setStatus('ready'))
            .catch(() => current && setStatus('failed'));

        return () => {
            current = false;
            client.disconnectUser();
        };
    }, [session, attempt]);

    const signOut = () => {
        clearDrafts(session.userId);
        clearSession();
        setSession(null);
    };

    if (!session) return <Auth onAuthenticated={setSession} />;
    if (status === 'ready') return <Workspace client={client} onSignOut={signOut} />;

    return (
        <main className="splash">
            <Logo size={44} />
            {status === 'connecting' ? <p role="status">Opening your conversations…</p> : (
                <>
                    <h1>Chatter couldn't connect</h1>
                    <p>Check your internet connection and try again. If it keeps happening, sign out and back in.</p>
                    <div className="button-row">
                        <button type="button" className="button primary" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
                        <button type="button" className="button" onClick={signOut}>Sign out</button>
                    </div>
                </>
            )}
        </main>
    );
};

export default App;
