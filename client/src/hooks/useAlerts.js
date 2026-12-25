import { useCallback, useEffect, useState } from 'react';

import { conversationName, displayName, isDirect } from '../lib/people';
import { readLocal, writeLocal } from '../lib/storage';

const supported = typeof window !== 'undefined' && 'Notification' in window;

// Keeps the unread total in the tab title and, when switched on, shows desktop alerts while the tab is hidden.
const useAlerts = (client, onOpen) => {
    const key = `alerts:${client.userID}`;
    const [enabled, setEnabled] = useState(
        () => supported && Notification.permission === 'granted' && readLocal(key, false),
    );

    useEffect(() => {
        const setTitle = (count) => { document.title = count ? `(${count}) Chatter` : 'Chatter'; };

        setTitle(client.user?.total_unread_count);

        const { unsubscribe } = client.on((event) => {
            if (typeof event.total_unread_count === 'number') setTitle(event.total_unread_count);
        });

        return () => {
            unsubscribe();
            setTitle(0);
        };
    }, [client]);

    useEffect(() => {
        if (!enabled) return undefined;

        const { unsubscribe } = client.on('message.new', ({ message, user, cid }) => {
            const channel = client.activeChannels[cid];

            if (!document.hidden || !channel || user?.id === client.userID || channel.muteStatus().muted) return;

            const name = displayName(user);
            const alert = new Notification(
                isDirect(channel) ? name : `${name} in ${conversationName(channel, client.userID)}`,
                { body: message.text || 'Sent an attachment', tag: cid },
            );

            alert.onclick = () => {
                window.focus();
                onOpen(cid);
                alert.close();
            };
        });

        return unsubscribe;
    }, [client, enabled, onOpen]);

    const toggle = useCallback(async () => {
        if (enabled) {
            writeLocal(key, null);
            setEnabled(false);
            return 'off';
        }

        if (!supported || (await Notification.requestPermission()) !== 'granted') return 'blocked';

        writeLocal(key, true);
        setEnabled(true);
        return 'on';
    }, [enabled, key]);

    return { enabled, toggle };
};

export default useAlerts;
