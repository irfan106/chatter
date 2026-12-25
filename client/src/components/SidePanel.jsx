import React, { useEffect, useState } from 'react';
import { useChannelStateContext, useChatContext } from 'stream-chat-react';

import Avatar from './Avatar';
import { BellIcon, BellOffIcon, CloseIcon, LeaveIcon, PencilIcon, SearchIcon } from './Icons';
import useDebounced from '../hooks/useDebounced';
import useUi from '../hooks/useUi';
import { formatMoment, plural } from '../lib/format';
import { displayName, isDirect } from '../lib/people';

const Panel = ({ title, children }) => {
    const { setPanel } = useUi();

    return (
        <aside className="panel" aria-label={title}>
            <header className="panel-header">
                <h2>{title}</h2>
                <button type="button" className="icon-button" aria-label={`Close ${title.toLowerCase()}`} onClick={() => setPanel(null)}><CloseIcon /></button>
            </header>
            <div className="panel-body">{children}</div>
        </aside>
    );
};

const MessageCard = ({ author, createdAt, text, place, onOpen, onRemove }) => {
    const { setPanel } = useUi();

    const open = () => {
        // On small screens the panel covers the conversation, so get it out of the way.
        if (window.matchMedia('(max-width: 1023px)').matches) setPanel(null);
        onOpen();
    };

    return (
        <li className="message-card">
            <button type="button" onClick={open}>
                <span className="message-card-meta"><strong>{author}</strong> <time>{formatMoment(createdAt)}</time></span>
                <span className="message-card-text">{text}</span>
                {place && <small>{place}</small>}
            </button>
            {onRemove && <button type="button" className="icon-button" aria-label="Remove from saved" title="Remove from saved" onClick={onRemove}><CloseIcon size={14} /></button>}
        </li>
    );
};

export const SavedPanel = () => {
    const { openMessage, saved, toggleSaved } = useUi();

    return (
        <Panel title="Saved messages">
            {!saved.length && <p className="quiet">Point at a message and choose the bookmark to keep it here. Saved messages stay in this browser and only you can see them.</p>}
            <ul className="message-cards">
                {saved.map((item) => (
                    <MessageCard
                        key={item.id}
                        {...item}
                        place={item.conversation}
                        onOpen={() => openMessage(item.cid, item.openId)}
                        onRemove={() => toggleSaved(item)}
                    />
                ))}
            </ul>
        </Panel>
    );
};

const SearchPanel = () => {
    const { channel } = useChannelStateContext();
    const { openMessage } = useUi();
    const [query, setQuery] = useState('');
    const [search, setSearch] = useState({ text: '', results: [], failed: false });
    const text = query.trim();
    const settled = useDebounced(text, 300);

    useEffect(() => {
        if (settled.length < 2) return undefined;

        let current = true;
        channel.search(settled, { limit: 30 })
            .then(({ results }) => current && setSearch({ text: settled, results: results.map(({ message }) => message), failed: false }))
            .catch(() => current && setSearch({ text: settled, results: [], failed: true }));

        return () => { current = false; };
    }, [channel, settled]);

    const finished = text.length >= 2 && search.text === text;

    let note = 'Type at least two letters to search every message in this conversation.';
    if (text.length >= 2) note = 'Searching…';
    if (finished && search.failed) note = "Search didn't work. Try again.";
    else if (finished) note = search.results.length ? plural(search.results.length, 'message') : `No messages contain "${text}".`;

    return (
        <Panel title="Search">
            <div className="panel-search">
                <SearchIcon size={16} />
                <input type="search" autoFocus aria-label="Search this conversation" placeholder="Search this conversation" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <p className="quiet" role="status">{note}</p>
            {finished && (
                <ul className="message-cards">
                    {search.results.map((message) => (
                        <MessageCard
                            key={message.id}
                            author={displayName(message.user)}
                            createdAt={message.created_at}
                            text={message.text}
                            onOpen={() => openMessage(channel.cid, message.parent_id || message.id)}
                        />
                    ))}
                </ul>
            )}
        </Panel>
    );
};

const DetailsPanel = () => {
    const { channel } = useChannelStateContext();
    const { client, setActiveChannel } = useChatContext();
    const { openMessage, setDialog, setNavOpen, setPanel, toast } = useUi();
    const [pinned, setPinned] = useState([]);
    const [muted, setMuted] = useState(() => channel.muteStatus().muted);
    const [confirming, setConfirming] = useState(false);
    const direct = isDirect(channel);

    useEffect(() => {
        let current = true;
        const load = () => channel.getPinnedMessages({ limit: 20 })
            .then(({ messages }) => current && setPinned(messages))
            .catch(() => {});

        load();
        const { unsubscribe } = channel.on('message.updated', load);

        return () => {
            current = false;
            unsubscribe();
        };
    }, [channel]);

    const members = Object.values(channel.state.members)
        .filter(({ user }) => user)
        .sort((a, b) => Number(!!b.user.online) - Number(!!a.user.online) || displayName(a.user).localeCompare(displayName(b.user)));

    const toggleMute = async () => {
        try {
            await (muted ? channel.unmute() : channel.mute());
            setMuted(!muted);
            toast(muted ? 'Conversation unmuted' : 'Conversation muted');
        } catch {
            toast("That didn't work. Try again.");
        }
    };

    const leave = async () => {
        try {
            await channel.removeMembers([client.userID]);
            setPanel(null);
            setActiveChannel(undefined);
            setNavOpen(true);
            toast(`You left ${channel.data?.name || 'the channel'}`);
        } catch {
            setConfirming(false);
            toast("You couldn't leave this channel. Try again.");
        }
    };

    return (
        <Panel title="Details">
            {!direct && channel.data?.description && <p className="panel-about">{channel.data.description}</p>}

            <div className="panel-actions">
                {!direct && <button type="button" onClick={() => setDialog('edit')}><PencilIcon /> Edit channel or add people</button>}
                <button type="button" onClick={toggleMute}>{muted ? <BellIcon /> : <BellOffIcon />} {muted ? 'Unmute conversation' : 'Mute conversation'}</button>
                {!direct && !confirming && <button type="button" onClick={() => setConfirming(true)}><LeaveIcon /> Leave channel</button>}
                {confirming && (
                    <div className="confirm">
                        <p>Leave this channel? Someone in it has to add you back.</p>
                        <div className="button-row">
                            <button type="button" className="button danger" onClick={leave}>Leave channel</button>
                            <button type="button" className="button" onClick={() => setConfirming(false)}>Stay</button>
                        </div>
                    </div>
                )}
            </div>

            <h3>Pinned messages</h3>
            {pinned.length ? (
                <ul className="message-cards">
                    {pinned.map((message) => (
                        <MessageCard
                            key={message.id}
                            author={displayName(message.user)}
                            createdAt={message.created_at}
                            text={message.text || 'Attachment'}
                            onOpen={() => openMessage(channel.cid, message.id)}
                        />
                    ))}
                </ul>
            ) : <p className="quiet">Pin a message from its menu to keep it here for everyone.</p>}

            <h3>Members <span className="count">{channel.data?.member_count || members.length}</span></h3>
            <ul className="member-list">
                {members.map(({ user }) => (
                    <li key={user.id}>
                        <Avatar user={user} size={32} online={!!user.online} />
                        <span className="person-name">
                            {displayName(user)}{user.id === client.userID && ' (you)'}
                            <small>{user.online ? 'Online' : 'Offline'}</small>
                        </span>
                    </li>
                ))}
            </ul>
        </Panel>
    );
};

const SidePanel = () => {
    const { channel } = useChannelStateContext();
    const { panel } = useUi();

    if (panel === 'details') return <DetailsPanel key={channel.cid} />;
    if (panel === 'search') return <SearchPanel key={channel.cid} />;
    if (panel === 'saved') return <SavedPanel />;

    return null;
};

export default SidePanel;
