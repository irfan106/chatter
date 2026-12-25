export const displayName = (user) => user?.fullName || user?.name || user?.id || 'Unknown';

export const initials = (name = '') => {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : (words[0] || '?').slice(0, 2);

    return letters.toUpperCase();
};

// Each person keeps the same colour everywhere, so a face is easy to find while scanning.
export const toneFor = (key = '') => {
    let hash = 7;
    for (let i = 0; i < key.length; i += 1) hash = (hash * 131 + key.charCodeAt(i)) % 99991;

    return (hash >> 3) % 8;
};

export const otherMembers = (channel, userId) =>
    Object.values(channel?.state?.members || {})
        .map(({ user }) => user)
        .filter((user) => user && user.id !== userId);

export const isDirect = (channel) => channel?.type === 'messaging';

// Channels made without a name get an id like "!members-KVAp6…" from Stream, which nobody should see.
export const givenName = (channel) => {
    const name = channel?.data?.name?.trim() || '';

    return name.startsWith('!members-') ? '' : name;
};

const listNames = (names) => {
    if (names.length < 3) return names.join(' and ');
    if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]}`;

    return `${names[0]}, ${names[1]} and ${names.length - 2} others`;
};

export const conversationName = (channel, userId) => {
    if (!channel) return '';

    const name = !isDirect(channel) && givenName(channel);
    if (name) return name;

    return listNames(otherMembers(channel, userId).map(displayName)) || 'Just you';
};
