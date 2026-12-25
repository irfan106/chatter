import React, { useEffect, useRef } from 'react';
import { MessageInputFlat, useChannelStateContext, useChatContext, useMessageInputContext } from 'stream-chat-react';

import { SendIcon } from './Icons';
import { draftKey, readLocal, writeLocal } from '../lib/storage';

export const SendButton = ({ sendMessage }) => {
    const { numberOfUploads, text } = useMessageInputContext();

    return (
        <button type="button" className="send" aria-label="Send message" disabled={!text.trim() && !numberOfUploads} onClick={sendMessage}>
            <SendIcon />
        </button>
    );
};

// Unsent text is kept per conversation, so switching away or reloading doesn't lose it.
const Composer = () => {
    const { client } = useChatContext();
    const { channel } = useChannelStateContext();
    const { insertText, parent, text } = useMessageInputContext();
    const key = draftKey(client.userID, channel.cid, parent?.id);
    const restored = useRef(false);

    useEffect(() => {
        if (!restored.current) {
            restored.current = true;
            const draft = readLocal(key, '');
            if (draft && !text) {
                insertText(draft);
                return;
            }
        }

        writeLocal(key, text.trim() ? text : null);
    }, [key, text]); // eslint-disable-line react-hooks/exhaustive-deps

    return <MessageInputFlat />;
};

export default Composer;
