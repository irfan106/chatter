import React, { useState } from 'react';
import { useChatContext } from 'stream-chat-react';

import Dialog from './Dialog';
import PeoplePicker from './PeoplePicker';
import useUi from '../hooks/useUi';
import { givenName } from '../lib/people';

const COPY = {
    team: { title: 'New channel', people: 'Add people', submit: 'Create channel', busy: 'Creating channel…', failed: "The channel couldn't be created. Try again." },
    messaging: { title: 'New message', people: 'Who do you want to message?', submit: 'Start conversation', busy: 'Starting…', failed: "The conversation couldn't be started. Try again." },
    edit: { title: 'Edit channel', people: 'Add more people', submit: 'Save changes', busy: 'Saving…', failed: "Your changes couldn't be saved. You may not have permission to edit this channel." },
};

// Channel ids only allow letters, numbers, - and _. The suffix keeps same-named channels apart.
const channelId = (name) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    return `${slug || 'channel'}-${Math.random().toString(36).slice(2, 8)}`;
};

const ConversationDialog = ({ mode }) => {
    const { client, channel } = useChatContext();
    const { openChannel, setDialog, toast } = useUi();
    const editing = mode === 'edit';
    const copy = COPY[mode];

    const [name, setName] = useState(editing ? givenName(channel) : '');
    const [description, setDescription] = useState(editing ? channel.data?.description || '' : '');
    const [selected, setSelected] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const create = async () => {
        const members = [client.userID, ...selected];
        const next = mode === 'team'
            ? client.channel('team', channelId(name), { name: name.trim(), description: description.trim(), members })
            : client.channel('messaging', { members });

        await next.watch({ presence: true });
        openChannel(next);
    };

    const save = async () => {
        const changes = { name: name.trim(), description: description.trim() };
        const renamed = changes.name !== channel.data?.name;

        if (renamed || changes.description !== (channel.data?.description || '')) {
            const { image } = channel.data;
            await channel.update(
                { ...changes, ...(image && { image }) },
                renamed ? { text: `Channel renamed to ${changes.name}` } : undefined,
            );
        }

        if (selected.length) await channel.addMembers(selected);
        toast('Changes saved');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');

        try {
            await (editing ? save() : create());
            setDialog(null);
        } catch {
            setError(copy.failed);
            setBusy(false);
        }
    };

    const ready = mode === 'messaging' ? selected.length > 0 : name.trim().length > 0;

    return (
        <Dialog title={copy.title} onClose={() => setDialog(null)}>
            <form className="dialog-form" onSubmit={handleSubmit}>
                {mode !== 'messaging' && (
                    <>
                        <div className="field">
                            <label htmlFor="channel-name">Name</label>
                            <input id="channel-name" value={name} maxLength={60} autoComplete="off" data-autofocus onChange={(event) => setName(event.target.value)} />
                        </div>
                        <div className="field">
                            <label htmlFor="channel-description">What's it for? (optional)</label>
                            <input id="channel-description" value={description} maxLength={140} autoComplete="off" onChange={(event) => setDescription(event.target.value)} />
                        </div>
                    </>
                )}
                <PeoplePicker
                    label={copy.people}
                    selected={selected}
                    onChange={setSelected}
                    exclude={editing ? Object.keys(channel.state.members) : undefined}
                />
                {error && <p className="form-error" role="alert">{error}</p>}
                <footer className="dialog-footer">
                    <button type="button" className="button" onClick={() => setDialog(null)}>Cancel</button>
                    <button type="submit" className="button primary" disabled={!ready || busy}>{busy ? copy.busy : copy.submit}</button>
                </footer>
            </form>
        </Dialog>
    );
};

export default ConversationDialog;
