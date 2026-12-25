import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Chat, Streami18n, useChatContext } from 'stream-chat-react';

import ChatView from './ChatView';
import ConversationDialog from './ConversationDialog';
import QuickSwitcher from './QuickSwitcher';
import Sidebar from './Sidebar';
import useAlerts from '../hooks/useAlerts';
import useSavedMessages from '../hooks/useSavedMessages';
import { UiContext } from '../hooks/useUi';

// Stream's menu labels, reworded so each one says what it does.
const i18n = new Streami18n({
    language: 'en',
    translationsForLanguage: {
        Reply: 'Quote in a reply',
        Pin: 'Pin for everyone',
        Flag: 'Report message',
        Mute: 'Mute this person',
        Unmute: 'Unmute this person',
        'Edit Message': 'Edit',
        Send: 'Save',
    },
});

const Shell = ({ onSignOut }) => {
    const { client, setActiveChannel } = useChatContext();
    const [dialog, setDialog] = useState(null);
    const [panel, setPanel] = useState(null);
    const [navOpen, setNavOpen] = useState(true);
    const [target, setTarget] = useState(null);
    const [flashId, setFlashId] = useState(null);
    const [notice, setNotice] = useState(null);
    const { saved, toggleSaved } = useSavedMessages(client.userID);

    const toast = useCallback((text) => setNotice({ text, id: Date.now() }), []);

    useEffect(() => {
        if (!notice) return undefined;

        const timer = setTimeout(() => setNotice(null), 4000);

        return () => clearTimeout(timer);
    }, [notice]);

    // Marks the message someone jumped to long enough to spot it.
    useEffect(() => {
        if (!flashId) return undefined;

        const timer = setTimeout(() => setFlashId(null), 2500);

        return () => clearTimeout(timer);
    }, [flashId]);

    const openChannel = useCallback((channel) => {
        setActiveChannel(channel);
        setNavOpen(false);
    }, [setActiveChannel]);

    const openMessage = useCallback(async (cid, messageId) => {
        try {
            const [type, ...id] = cid.split(':');
            const channel = client.activeChannels[cid] || client.channel(type, id.join(':'));
            if (!channel.initialized) await channel.watch({ presence: true });
            openChannel(channel);
            if (messageId) setTarget({ cid, messageId });
        } catch {
            toast("That conversation isn't available anymore.");
        }
    }, [client, openChannel, toast]);

    const alerts = useAlerts(client, openMessage);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setDialog('switcher');
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const ui = useMemo(() => ({
        alerts, flashId, onSignOut, openChannel, openMessage, panel, saved, setDialog, setFlashId, setNavOpen, setPanel, setTarget, target, toast, toggleSaved,
    }), [alerts, flashId, onSignOut, openChannel, openMessage, panel, saved, target, toast, toggleSaved]);

    return (
        <UiContext.Provider value={ui}>
            <div className={navOpen ? 'workspace nav-open' : 'workspace'}>
                <Sidebar />
                <ChatView />
            </div>
            {dialog === 'switcher' && <QuickSwitcher />}
            {dialog && dialog !== 'switcher' && <ConversationDialog key={dialog} mode={dialog} />}
            <div className="toast-region" role="status">{notice && <p key={notice.id} className="toast">{notice.text}</p>}</div>
        </UiContext.Provider>
    );
};

const Workspace = ({ client, onSignOut }) => (
    <Chat client={client} i18nInstance={i18n} theme="team light">
        <Shell onSignOut={onSignOut} />
    </Chat>
);

export default Workspace;
