import { signup } from '../lib/auth.mjs';
import * as accounts from '../lib/blobAccounts.mjs';
import { respond } from '../lib/respond.mjs';

export default (req) => respond(async () => signup(accounts, await req.json().catch(() => null)));

export const config = {
    path: '/auth/signup',
    method: 'POST',
    rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
