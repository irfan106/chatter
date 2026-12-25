import { StreamChat } from 'stream-chat';

// The key is public (the client ships it too). The secret must only ever come from the environment.
const API_KEY = 'fp9uybjn3zx3';

export const stream = () => {
    if(!process.env.STREAM_API_SECRET) throw new Error('STREAM_API_SECRET is not set');

    return StreamChat.getInstance(process.env.STREAM_API_KEY || API_KEY, process.env.STREAM_API_SECRET);
};
