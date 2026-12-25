import { useCallback, useState } from 'react';

import { displayName } from '../lib/people';
import { readLocal, writeLocal } from '../lib/storage';

const useSavedMessages = (userId) => {
    const key = `saved:${userId}`;
    const [saved, setSaved] = useState(() => readLocal(key, []));

    const toggleSaved = useCallback((message, conversation) => {
        const exists = readLocal(key, []).some(({ id }) => id === message.id);
        const next = exists
            ? readLocal(key, []).filter(({ id }) => id !== message.id)
            : [{
                id: message.id,
                openId: message.parent_id || message.id,
                cid: message.cid,
                conversation,
                author: displayName(message.user),
                text: message.text || 'Attachment',
                createdAt: message.created_at,
            }, ...readLocal(key, [])];

        writeLocal(key, next.length ? next : null);
        setSaved(next);

        return !exists;
    }, [key]);

    return { saved, toggleSaved };
};

export default useSavedMessages;
