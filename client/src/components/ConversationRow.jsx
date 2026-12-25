import React from 'react';
import { useChatContext } from 'stream-chat-react';

import Avatar from './Avatar';
import { BellOffIcon, HashIcon, PencilIcon } from './Icons';
import useUi from '../hooks/useUi';
import { conversationName, isDirect, otherMembers } from '../lib/people';
import { draftKey, readLocal } from '../lib/storage';

const ConversationRow = ({ active, channel, unread }) => {
    const { client } = useChatContext();
    const { openChannel } = useUi();
    const name = conversationName(channel, client.userID);
    const muted = channel.muteStatus().muted;
    const waiting = !active && !muted && unread > 0;
    const others = isDirect(channel) ? otherMembers(channel, client.userID) : [];
    const drafted = !active && !!readLocal(draftKey(client.userID, channel.cid), '');

    return (
        <button
            type="button"
            className={`row ${waiting ? 'is-unread' : ''} ${muted ? 'is-muted' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => openChannel(channel)}
        >
            {isDirect(channel)
                ? <Avatar user={others[0]} size={24} online={others.length === 1 ? !!others[0].online : undefined} />
                : <span className="hash"><HashIcon size={16} /></span>}
            <span className="row-name">{name}</span>
            {drafted && <span className="row-icon" title="Unsent draft"><PencilIcon size={14} /></span>}
            {muted && <span className="row-icon" title="Muted"><BellOffIcon size={14} /></span>}
            {waiting && <span className="badge" aria-label={`${unread} unread`}>{unread > 99 ? '99+' : unread}</span>}
        </button>
    );
};

export default ConversationRow;
