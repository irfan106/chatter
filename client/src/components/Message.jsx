import React, { useMemo, useRef, useState } from 'react';
import {
    Attachment, EditMessageForm, MessageActions, MessageInput, MessageStatus,
    ReactionSelector, SimpleReactionsList, renderText, useChannelStateContext, useChatContext, useMessageContext,
} from 'stream-chat-react';

import Avatar from './Avatar';
import { BookmarkIcon, MoreIcon, PinIcon, SmileIcon, ThreadIcon } from './Icons';
import useUi from '../hooks/useUi';
import { formatTime, plural } from '../lib/format';
import { conversationName, displayName } from '../lib/people';

const ActionsIcon = () => <MoreIcon />;

const Quoted = ({ message }) => (
    <blockquote className="quoted">
        <strong>{displayName(message.user)}</strong>
        <span>{message.deleted_at ? 'This message was deleted.' : message.text || 'Attachment'}</span>
    </blockquote>
);

const Message = () => {
    const {
        clearEditingState, editing, getMessageActions, groupStyles, handleAction, handleOpenThread, handleRetry, highlighted,
        initialMessage, message, onMentionsClickMessage, onReactionListClick, reactionSelectorRef, showDetailedReactions, threadList,
    } = useMessageContext();
    const { channel } = useChannelStateContext();
    const { client } = useChatContext();
    const { flashId, saved, toast, toggleSaved } = useUi();
    const wrapperRef = useRef(null);
    const [opensUp, setOpensUp] = useState(false);
    const text = useMemo(() => renderText(message.text, message.mentioned_users), [message.text, message.mentioned_users]);

    if (message.deleted_at || message.type === 'deleted') return <p className="system-message">This message was deleted.</p>;

    const position = groupStyles?.[0] || 'single';
    const first = initialMessage || position === 'top' || position === 'single';
    const actions = getMessageActions();
    const sent = message.type === 'regular' || message.type === 'reply';
    const interactive = sent && !initialMessage && !editing && message.status !== 'sending' && message.status !== 'failed';
    const isSaved = saved.some(({ id }) => id === message.id);
    const hasReactions = !!message.latest_reactions?.length;

    // Menus open towards the roomier half of the screen so they never leave the message list.
    const placeMenus = () => setOpensUp(wrapperRef.current.getBoundingClientRect().top > window.innerHeight / 2);
    const save = () => toast(toggleSaved(message, conversationName(channel, client.userID)) ? 'Message saved' : 'Removed from saved messages');

    return (
        <article
            ref={wrapperRef}
            tabIndex={-1}
            onMouseEnter={placeMenus}
            onFocus={placeMenus}
            className={['message', first && 'is-first', (highlighted || flashId === message.id) && 'is-highlighted', message.pinned && 'is-pinned', message.status === 'sending' && 'is-sending', opensUp && 'opens-up'].filter(Boolean).join(' ')}
        >
            <div className="message-gutter">
                {first ? <Avatar user={message.user} size={36} /> : <time>{formatTime(message.created_at)}</time>}
            </div>
            <div className="message-main">
                {message.pinned && <p className="message-flag"><PinIcon size={13} /> Pinned{message.pinned_by && ` by ${displayName(message.pinned_by)}`}</p>}
                {first && (
                    <p className="message-author">
                        <strong>{displayName(message.user)}</strong>
                        <time>{formatTime(message.created_at)}</time>
                        {message.type === 'ephemeral' && <span>Only visible to you</span>}
                    </p>
                )}
                {editing ? (
                    <MessageInput clearEditingState={clearEditingState} Input={EditMessageForm} message={message} />
                ) : (
                    <>
                        {message.quoted_message && <Quoted message={message.quoted_message} />}
                        {message.text && <div className="message-text" onClick={onMentionsClickMessage}>{text}</div>}
                        {message.attachments?.length > 0 && <Attachment actionHandler={handleAction} attachments={message.attachments} />}
                    </>
                )}
                {message.status === 'failed' && (
                    <button type="button" className="message-failed" onClick={() => handleRetry(message)}>Not sent. Try again</button>
                )}
                {hasReactions && <SimpleReactionsList />}
                {!threadList && message.reply_count > 0 && (
                    <button type="button" className="message-replies" onClick={handleOpenThread}>
                        {(message.thread_participants || []).slice(0, 3).map((user) => <Avatar key={user.id} user={user} size={20} />)}
                        {plural(message.reply_count, 'reply', 'replies')}
                    </button>
                )}
            </div>
            <MessageStatus />
            {interactive && (
                <div className={showDetailedReactions ? 'message-tools is-open' : 'message-tools'}>
                    {actions.includes('react') && (
                        <button type="button" aria-label="Add a reaction" title="Add a reaction" onClick={onReactionListClick}><SmileIcon /></button>
                    )}
                    {actions.includes('reply') && !threadList && (
                        <button type="button" aria-label="Reply in thread" title="Reply in thread" onClick={handleOpenThread}><ThreadIcon /></button>
                    )}
                    <button type="button" aria-label={isSaved ? 'Remove from saved' : 'Save for later'} title={isSaved ? 'Remove from saved' : 'Save for later'} aria-pressed={isSaved} onClick={save}>
                        <BookmarkIcon filled={isSaved} />
                    </button>
                    <MessageActions ActionsIcon={ActionsIcon} messageWrapperRef={wrapperRef} customWrapperClass="message-more" />
                    {showDetailedReactions && <ReactionSelector ref={reactionSelectorRef} />}
                </div>
            )}
        </article>
    );
};

export default Message;
