// Errors from Stream and Twilio can carry the whole request, including the server's token, so only log these fields.
export const logError = (context, { name, code, status, message, stack } = {}) => {
    const place = stack?.split('\n').find((line) => line.trim().startsWith('at '))?.trim();

    console.error(context, { name, code, status, message, place });
};
