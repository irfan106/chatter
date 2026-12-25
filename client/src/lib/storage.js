// Small per-user values kept in this browser. Storage can be full or blocked, so failures are ignored.
export const readLocal = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(`chatter:${key}`)) ?? fallback;
    } catch {
        return fallback;
    }
};

export const writeLocal = (key, value) => {
    try {
        if (value === null || value === '') localStorage.removeItem(`chatter:${key}`);
        else localStorage.setItem(`chatter:${key}`, JSON.stringify(value));
    } catch {
        // Nothing useful to do: the app works without it.
    }
};

export const draftKey = (userId, cid, parentId) => `draft:${userId}:${cid}${parentId ? `:${parentId}` : ''}`;

export const clearDrafts = (userId) => {
    try {
        Object.keys(localStorage)
            .filter((key) => key.startsWith(`chatter:draft:${userId}:`))
            .forEach((key) => localStorage.removeItem(key));
    } catch {
        // See above.
    }
};
