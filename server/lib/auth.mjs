// Sign up and sign in, shared by the local Express server and the Netlify functions.
// `accounts` is where people are stored: see accounts.js (local file) and blobAccounts.mjs (Netlify).
import { randomBytes } from 'node:crypto';

import bcrypt from 'bcryptjs';

import { stream } from './stream.mjs';

const isText = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 200;

const reply = (status, body) => ({ status, body });

export const signup = async (accounts, details) => {
    const { fullName, username, password, phoneNumber } = details || {};

    if(![fullName, username, password].every(isText)) return reply(400, { message: 'Missing details' });
    if(phoneNumber && !isText(phoneNumber)) return reply(400, { message: 'Missing details' });

    // Also covers people who joined before accounts were stored privately and haven't been copied over yet.
    const { users } = await stream().queryUsers({ name: username });

    if(users.length || await accounts.findByUsername(username)) return reply(409, { message: 'Username taken' });

    const userId = randomBytes(16).toString('hex');
    const passwordHash = await bcrypt.hash(password, 10);

    // The username can still be taken by someone who signed up while the password was being hashed.
    const added = await accounts.addAccount({ userId, username, fullName, passwordHash, phoneNumber });

    if(!added) return reply(409, { message: 'Username taken' });

    return reply(200, { token: stream().createToken(userId), fullName, username, userId });
};

export const login = async (accounts, details) => {
    const { username, password } = details || {};

    if(![username, password].every(isText)) return reply(400, { message: 'Missing details' });

    const account = await accounts.findByUsername(username);

    if(!account) return reply(400, { message: 'User not found' });
    if(!await bcrypt.compare(password, account.passwordHash)) return reply(401, { message: 'Incorrect password' });

    return reply(200, { token: stream().createToken(account.userId), fullName: account.fullName, username, userId: account.userId });
};
