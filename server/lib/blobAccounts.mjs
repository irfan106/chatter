// Accounts on Netlify. Site-wide blobs are private: only the functions can read them.
// Each account is written once, under its username, so two people can never claim the same one.
import { createHash } from 'node:crypto';

import { getStore } from '@netlify/blobs';

// Hashed because blob keys have a length limit that a long name could exceed.
const encode = (text) => createHash('sha256').update(text).digest('hex');

export const usernameKey = (username) => `username/${encode(username)}`;
export const phoneKey = (userId) => `phone/${encode(userId)}`;

const store = () => getStore({ name: 'accounts', consistency: 'strong' });

export const findByUsername = (username) => store().get(usernameKey(username), { type: 'json' });

export const findPhoneNumber = (userId) => store().get(phoneKey(userId));

// Returns false when the username is already taken.
export const addAccount = async ({ phoneNumber, ...account }) => {
    const { modified } = await store().setJSON(usernameKey(account.username), account, { onlyIfNew: true });

    if(modified && phoneNumber) await store().set(phoneKey(account.userId), phoneNumber);

    return modified;
};
