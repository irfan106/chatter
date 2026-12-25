import React, { useEffect } from 'react';
import {
    Channel, MessageInput, MessageList, Thread, Window,
    useChannelActionContext, useChannelStateContext, useChatContext,
} from 'stream-chat-react';

import Avatar from './Avatar';
import ChatHeader from './ChatHeader';
import Composer, { SendButton } from './Composer';
import { ClipIcon, CloseIcon, SmileIcon } from './Icons';
import Message from './Message';
import SidePanel, { SavedPanel } from './SidePanel';
import useUi from '../hooks/useUi';
import { formatDay, formatTime, plural } from '../lib/format';
import { conversationName, displayName, isDirect } from '../lib/people';

const DateSeparator = ({ date, unread }) => (
    <div className={unread ? 'day-divider is-new' : 'day-divider'}><span>{unread ? 'New messages' : formatDay(date)}</span></div>
);

const SystemMessage = ({ message }) => (
    <p className="system-message">{message.text} <time>{formatTime(message.created_at)}</time></p>
);

const QuotePreview = ({ quotedMessage }) => {
    const { setQuotedMessage } = useChannelActionContext();

    return (
        <div className="quote-preview">
            <p><strong>Replying to {displayName(quotedMessage.user)}</strong><span>{quotedMessage.text || 'Attachment'}</span></p>
            <button type="button" className="icon-button" aria-label="Cancel reply" title="Cancel reply" onClick={() => setQuotedMessage(undefined)}>
                <CloseIcon size={16} />
            </button>
        </div>
    );
};

const StartOfConversation = () => {
    const { channel } = useChannelStateContext();
    const { client } = useChatContext();
    const name = conversationName(channel, client.userID);

    return (
        <div className="chat-empty">
            <h2>{isDirect(channel) ? `Say hello to ${name}` : `Start ${name}`}</h2>
            <p>{isDirect(channel)
                ? 'Only the people in this conversation can read it.'
                : 'Post the first message so people know what this channel is for.'}
            </p>
        </div>
    );
};

const NoConversation = () => {
    const { panel, setDialog } = useUi();

    return (
        <div className="chat-layout">
            <div className="chat-empty is-page">
                <h2>Pick up a conversation</h2>
                <p>Create a channel for your team, or message one person directly.</p>
                <div className="button-row">
                    <button type="button" className="button primary" onClick={() => setDialog('team')}>New channel</button>
                    <button type="button" className="button" onClick={() => setDialog('messaging')}>New message</button>
                </div>
            </div>
            {panel === 'saved' && <SavedPanel />}
        </div>
    );
};

const ThreadHeader = ({ closeThread, thread }) => (
    <header className="panel-header">
        <h2>Thread{thread.reply_count > 0 && <small>{plural(thread.reply_count, 'reply', 'replies')}</small>}</h2>
        <button type="button" className="icon-button" aria-label="Close thread" onClick={closeThread}><CloseIcon /></button>
    </header>
);

const ThreadStart = () => <div className="day-divider"><span>Replies</span></div>;

const threadInputProps = {
    Input: Composer,
    additionalTextareaProps: { placeholder: 'Reply in thread', 'aria-label': 'Reply in thread' },
};

const Conversation = () => {
    const { channel, thread } = useChannelStateContext();
    const { closeThread, jumpToMessage } = useChannelActionContext();
    const { client } = useChatContext();
    const { panel, setFlashId, setPanel, setTarget, target, toast } = useUi();
    const threadId = thread?.id;

    // The thread and the side panel share one column, so opening either closes the other.
    useEffect(() => { if (threadId) setPanel(null); }, [threadId, setPanel]);
    useEffect(() => { if (panel) closeThread(new Event('close')); }, [panel]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (target?.cid !== channel.cid) return;

        setTarget(null);
        jumpToMessage(target.messageId)
            .then(() => setFlashId(target.messageId))
            .catch(() => toast("That message isn't available anymore."));
    }, [target, channel.cid]); // eslint-disable-line react-hooks/exhaustive-deps

    const name = conversationName(channel, client.userID);

    return (
        <div className="chat-layout">
            <Window>
                <ChatHeader />
                <MessageList />
                <MessageInput
                    focus
                    additionalTextareaProps={{ placeholder: `Message ${name}`, 'aria-label': `Message ${name}` }}
                />
            </Window>
            <Thread additionalMessageInputProps={threadInputProps} />
            <SidePanel />
        </div>
    );
};

const EmojiIcon = () => <SmileIcon size={20} />;
const FileUploadIcon = () => <ClipIcon size={20} />;

const ChatView = () => (
    <main className="chat">
        <Channel
            Avatar={Avatar}
            DateSeparator={DateSeparator}
            EmojiIcon={EmojiIcon}
            EmptyPlaceholder={<NoConversation />}
            EmptyStateIndicator={StartOfConversation}
            FileUploadIcon={FileUploadIcon}
            Input={Composer}
            Message={Message}
            MessageSystem={SystemMessage}
            QuotedMessagePreview={QuotePreview}
            SendButton={SendButton}
            ThreadHeader={ThreadHeader}
            ThreadStart={ThreadStart}
        >
            <Conversation />
        </Channel>
    </main>
);

export default ChatView;
