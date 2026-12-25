// Stream calls this for every event. Offline members of a conversation get a text about new messages.
import createTwilio from 'twilio';

import { stream } from './stream.mjs';

export const handleWebhook = async (accounts, rawBody, signature) => {
    // Without this check anyone could make the server text people.
    if(!signature || !stream().verifyWebhook(rawBody, signature)) return { status: 401, body: { message: 'Bad signature' } };

    const { message, user: sender, type, members = [] } = JSON.parse(rawBody);

    if(type !== 'message.new') return { status: 200, body: { sent: 0 } };

    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_MESSAGING_SERVICE_SID } = process.env;

    if(!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) return { status: 200, body: { sent: 0 } };

    const twilio = createTwilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    const offline = members.filter(({ user_id, user }) => user_id !== sender.id && !user.online);

    const results = await Promise.allSettled(offline.map(async ({ user_id }) => {
        const to = await accounts.findPhoneNumber(user_id);

        if(!to) return false;

        await twilio.messages.create({
            body: `You have a new message from ${message.user.fullName} - ${message.text}`,
            messagingServiceSid: TWILIO_MESSAGING_SERVICE_SID,
            to,
        });

        return true;
    }));

    // Twilio's messages can include the phone number, so only its codes are logged.
    results.filter(({ status }) => status === 'rejected').forEach(({ reason }) => console.error('Text not sent', { code: reason.code, status: reason.status }));

    return { status: 200, body: { sent: results.filter(({ value }) => value).length } };
};
