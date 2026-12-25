import * as accounts from '../lib/blobAccounts.mjs';
import { respond } from '../lib/respond.mjs';
import { handleWebhook } from '../lib/textAlerts.mjs';

export default (req) => respond(async () => handleWebhook(accounts, await req.text(), req.headers.get('x-signature')));

export const config = { path: '/stream-webhook', method: 'POST' };
