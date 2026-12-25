import React, { useEffect, useState } from 'react';
import { useChatContext } from 'stream-chat-react';

import Avatar from './Avatar';
import { CheckIcon } from './Icons';
import { displayName } from '../lib/people';

const PeoplePicker = ({ label, selected, onChange, exclude = [] }) => {
    const { client } = useChatContext();
    const [people, setPeople] = useState(null);
    const [failed, setFailed] = useState(false);
    const [query, setQuery] = useState('');

    useEffect(() => {
        let current = true;

        client.queryUsers({ id: { $ne: client.userID } }, { id: 1 }, { limit: 100, presence: true })
            .then(({ users }) => current && setPeople(users))
            .catch(() => current && setFailed(true));

        return () => { current = false; };
    }, [client]);

    const available = (people || []).filter(({ id }) => !exclude.includes(id));
    const matches = available
        .filter((user) => `${displayName(user)} ${user.name || ''}`.toLowerCase().includes(query.trim().toLowerCase()))
        .sort((a, b) => displayName(a).localeCompare(displayName(b)));

    const toggle = (id) => onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

    let note = '';
    if (failed) note = "People couldn't be loaded. Close this and try again.";
    else if (!people) note = 'Loading people…';
    else if (!available.length) note = exclude.length ? 'Everyone is already here.' : 'Nobody else has joined Chatter yet.';
    else if (!matches.length) note = `Nobody matches "${query}".`;

    return (
        <fieldset className="people-picker">
            <legend>{label}{selected.length > 0 && <span className="count"> {selected.length} selected</span>}</legend>
            <input
                type="search"
                placeholder="Filter by name"
                aria-label="Filter people by name"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
            />
            <div className="people-list">
                {note ? <p className="quiet">{note}</p> : matches.map((user) => (
                    <label key={user.id} className="person">
                        <input type="checkbox" checked={selected.includes(user.id)} onChange={() => toggle(user.id)} />
                        <Avatar user={user} size={32} online={!!user.online} />
                        <span className="person-name">{displayName(user)}<small>{user.name}</small></span>
                        <span className="check"><CheckIcon size={14} /></span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
};

export default PeoplePicker;
