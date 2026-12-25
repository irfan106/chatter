import { login } from '../lib/auth.mjs';
import * as accounts from '../lib/blobAccounts.mjs';
import { respond } from '../lib/respond.mjs';

export default (req) => respond(async () => login(accounts, await req.json().catch(() => null)));

export const config = {
    path: '/auth/login',
    method: 'POST',
    rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
