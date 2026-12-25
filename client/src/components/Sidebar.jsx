import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChannelList, useChatContext } from 'stream-chat-react';

import Avatar from './Avatar';
import ConversationRow from './ConversationRow';
import { BellIcon, BellOffIcon, BookmarkIcon, MoreIcon, PlusIcon, SearchIcon, SignOutIcon } from './Icons';
import Logo from './Logo';
import useUi from '../hooks/useUi';
import { displayName, isDirect } from '../lib/people';

const sort = { last_message_at: -1, updated_at: -1 };
const options = { state: true, watch: true, presence: true };
const shortcut = /Mac|iP(hone|ad)/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K';

const Group = ({ title, addLabel, mode, empty, children }) => {
    const { setDialog } = useUi();

    return (
        <section className="group">
            <header>
                <h2>{title}</h2>
                <button type="button" className="icon-button" aria-label={addLabel} title={addLabel} onClick={() => setDialog(mode)}>
                    <PlusIcon size={16} />
                </button>
            </header>
            {children.length ? children : <p className="quiet">{empty}</p>}
        </section>
    );
};

const renderGroups = (channels, renderRow) => (
    <>
        <Group title="Channels" addLabel="New channel" mode="team" empty="No channels yet. Create one for a team, project or topic.">
            {channels.filter((channel) => !isDirect(channel)).map(renderRow)}
        </Group>
        <Group title="Direct messages" addLabel="New message" mode="messaging" empty="Message someone directly to start.">
            {channels.filter(isDirect).map(renderRow)}
        </Group>
    </>
);

const NoConversations = () => renderGroups([], () => null);

const List = ({ children, error, loading }) => {
    if (error) return <p className="quiet">Your conversations couldn't be loaded. Reload the page to try again.</p>;
    if (loading) {
        return (
            <div className="skeleton" role="status" aria-label="Loading conversations">
                {[62, 48, 74, 55, 66].map((width) => <i key={width} style={{ width: `${width}%` }} />)}
            </div>
        );
    }

    return <nav aria-label="Conversations">{children}</nav>;
};

const Account = () => {
    const { client } = useChatContext();
    const { alerts, onSignOut, setNavOpen, setPanel, toast } = useUi();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!open) return undefined;

        const close = (event) => {
            if (event.key === 'Escape' || (event.type === 'mousedown' && !ref.current.contains(event.target))) setOpen(false);
        };

        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', close);

        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', close);
        };
    }, [open]);

    const toggleAlerts = async () => {
        const result = await alerts.toggle();

        toast({
            on: 'Desktop alerts are on. They appear when this tab is in the background.',
            off: 'Desktop alerts are off',
            blocked: 'Your browser is blocking alerts. Allow notifications for this site, then try again.',
        }[result]);
    };

    return (
        <div className="account" ref={ref}>
            {open && (
                <div className="menu">
                    <button type="button" onClick={() => { setOpen(false); setNavOpen(false); setPanel('saved'); }}>
                        <BookmarkIcon /> Saved messages
                    </button>
                    <button type="button" onClick={() => { setOpen(false); toggleAlerts(); }}>
                        {alerts.enabled ? <BellOffIcon /> : <BellIcon />} {alerts.enabled ? 'Turn off desktop alerts' : 'Turn on desktop alerts'}
                    </button>
                    <button type="button" onClick={onSignOut}><SignOutIcon /> Sign out</button>
                </div>
            )}
            <button type="button" className="account-button" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen(!open)}>
                <Avatar user={client.user} size={32} />
                <span className="person-name">{displayName(client.user)}<small>{client.user?.name}</small></span>
                <MoreIcon />
            </button>
        </div>
    );
};

const Sidebar = () => {
    const { client } = useChatContext();
    const { setDialog } = useUi();
    const filters = useMemo(() => ({ members: { $in: [client.userID] } }), [client.userID]);

    return (
        <aside className="sidebar">
            <div className="brand"><Logo size={26} /> Chatter</div>
            <button type="button" className="find" onClick={() => setDialog('switcher')}>
                <SearchIcon size={16} /> Find a conversation <kbd>{shortcut}</kbd>
            </button>
            <div className="sidebar-scroll">
                <ChannelList
                    filters={filters}
                    sort={sort}
                    options={options}
                    List={List}
                    Preview={ConversationRow}
                    EmptyStateIndicator={NoConversations}
                    renderChannels={renderGroups}
                />
            </div>
            <Account />
        </aside>
    );
};

export default Sidebar;
