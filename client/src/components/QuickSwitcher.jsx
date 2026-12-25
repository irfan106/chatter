import React, { useEffect, useState } from 'react';
import { useChatContext } from 'stream-chat-react';

import Avatar from './Avatar';
import Dialog from './Dialog';
import { HashIcon, SearchIcon } from './Icons';
import useDebounced from '../hooks/useDebounced';
import useUi from '../hooks/useUi';
import { conversationName, displayName, isDirect, otherMembers } from '../lib/people';

const QuickSwitcher = () => {
    const { client } = useChatContext();
    const { openChannel, setDialog, toast } = useUi();
    const [query, setQuery] = useState('');
    const [people, setPeople] = useState([]);
    const [searchedFor, setSearchedFor] = useState('');
    const [index, setIndex] = useState(0);
    const text = query.trim();
    const settled = useDebounced(text);

    useEffect(() => {
        let current = true;

        if (!settled) {
            setPeople([]);
            return undefined;
        }

        client.queryUsers({ id: { $ne: client.userID }, name: { $autocomplete: settled } }, { id: 1 }, { limit: 8, presence: true })
            .then(({ users }) => current && setPeople(users))
            .catch(() => current && setPeople([]))
            .finally(() => current && setSearchedFor(settled));

        return () => { current = false; };
    }, [client, settled]);

    const channels = Object.values(client.activeChannels)
        .filter((channel) => channel.id && channel.state.members[client.userID])
        .filter((channel) => conversationName(channel, client.userID).toLowerCase().includes(text.toLowerCase()))
        .sort((a, b) => (b.state.last_message_at || 0) - (a.state.last_message_at || 0))
        .slice(0, 8);

    // People already reachable through a listed one-to-one conversation would only be duplicates.
    const listed = channels
        .filter(isDirect)
        .map((channel) => otherMembers(channel, client.userID))
        .filter((others) => others.length === 1)
        .map(([user]) => user.id);

    const results = [
        ...channels.map((channel) => ({ key: channel.cid, channel })),
        ...(text ? people : []).filter(({ id }) => !listed.includes(id)).map((user) => ({ key: user.id, user })),
    ];
    const active = Math.min(index, results.length - 1);

    const choose = async (result) => {
        if (!result) return;

        try {
            const channel = result.channel || client.channel('messaging', { members: [client.userID, result.user.id] });
            if (!channel.initialized) await channel.watch({ presence: true });
            openChannel(channel);
            setDialog(null);
        } catch {
            toast("That conversation couldn't be opened. Try again.");
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!results.length) return;
            setIndex((active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            choose(results[active]);
        }
    };

    return (
        <Dialog label="Find a conversation" className="switcher" onClose={() => setDialog(null)}>
            <div className="switcher-input">
                <SearchIcon />
                <input
                    data-autofocus
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="switcher-results"
                    aria-activedescendant={results.length ? `result-${active}` : undefined}
                    aria-label="Find a channel or person"
                    placeholder="Find a channel or person"
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                />
            </div>
            <ul id="switcher-results" role="listbox" aria-label="Results">
                {results.map((result, i) => {
                    const direct = result.user || isDirect(result.channel);
                    const user = result.user || otherMembers(result.channel, client.userID)[0];
                    const name = result.user ? displayName(result.user) : conversationName(result.channel, client.userID);

                    return (
                        <li
                            key={result.key}
                            id={`result-${i}`}
                            role="option"
                            aria-selected={i === active}
                            onMouseMove={() => setIndex(i)}
                            onClick={() => choose(result)}
                        >
                            {direct
                                ? <Avatar user={user} size={26} online={!!user?.online} />
                                : <span className="hash"><HashIcon size={16} /></span>}
                            <span className="result-name">{name}</span>
                            {result.user && <small>Start a conversation</small>}
                        </li>
                    );
                })}
            </ul>
            {!results.length && (
                <p className="quiet">{text && searchedFor !== text ? 'Searching…' : `No channel or person matches "${text}".`}</p>
            )}
            <p className="switcher-help"><kbd>↑</kbd><kbd>↓</kbd> to move <kbd>Enter</kbd> to open <kbd>Esc</kbd> to close</p>
        </Dialog>
    );
};

export default QuickSwitcher;
