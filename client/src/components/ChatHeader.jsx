import React from 'react';
import { useChannelStateContext, useChatContext } from 'stream-chat-react';

import Avatar from './Avatar';
import { BackIcon, HashIcon, PanelIcon, SearchIcon } from './Icons';
import useUi from '../hooks/useUi';
import { plural } from '../lib/format';
import { conversationName, isDirect, otherMembers } from '../lib/people';

const ChatHeader = () => {
    const { channel } = useChannelStateContext();
    const { client } = useChatContext();
    const { panel, setNavOpen, setPanel } = useUi();

    const direct = isDirect(channel);
    const others = otherMembers(channel, client.userID);
    const count = channel.data?.member_count || others.length + 1;
    const online = others.filter((user) => user.online).length;

    let detail = channel.data?.description || `${plural(count, 'member')}, ${online + 1} online`;
    if (direct) detail = others.length === 1 ? (online ? 'Online' : 'Offline') : `${online} of ${others.length} online`;

    const toggle = (name) => setPanel(panel === name ? null : name);

    return (
        <header className="chat-header">
            <button type="button" className="icon-button back" aria-label="Back to conversations" onClick={() => setNavOpen(true)}><BackIcon /></button>
            {direct
                ? <Avatar user={others[0]} size={34} online={others.length === 1 ? online > 0 : undefined} />
                : <span className="hash"><HashIcon size={20} /></span>}
            <div className="chat-title">
                <h1>{conversationName(channel, client.userID)}</h1>
                <p>{detail}</p>
            </div>
            {!direct && (
                <button type="button" className="facepile" aria-label={`${plural(count, 'member')}, show details`} onClick={() => toggle('details')}>
                    {others.slice(0, 3).map((user) => <Avatar key={user.id} user={user} size={26} />)}
                    <span>{count}</span>
                </button>
            )}
            <button type="button" className="icon-button" aria-label="Search this conversation" title="Search this conversation" aria-pressed={panel === 'search'} onClick={() => toggle('search')}><SearchIcon /></button>
            <button type="button" className="icon-button" aria-label="Conversation details" title="Conversation details" aria-pressed={panel === 'details'} onClick={() => toggle('details')}><PanelIcon /></button>
        </header>
    );
};

export default ChatHeader;
