import React from 'react';

import Avatar from './Avatar';
import { HashIcon } from './Icons';

const messages = [
    { name: 'Meera Nair', time: '9:41', text: 'Courier says the sample boxes are stuck at the depot until noon.' },
    { name: 'Tom Okafor', time: '9:42', text: "I'm driving past there at 12:30. Want me to pick them up?" },
    { name: 'Meera Nair', time: '9:42', text: "Yes please. I'll send you the collection code.", reaction: '🙌 2' },
    { name: 'Lucía Ferrer', time: '9:44', text: 'Then I can still set up the shelf before the 2 pm visit.' },
];

const AuthPreview = () => (
    <aside className="auth-preview" aria-label="Example conversation">
        <h2>Get the answer while everyone's still around.</h2>
        <div className="preview-window">
            <div className="preview-title"><HashIcon size={16} /> store-opening</div>
            <ol>
                {messages.map(({ name, time, text, reaction }, i) => (
                    <li key={text} style={{ '--i': i }}>
                        <Avatar name={name} size={36} />
                        <div>
                            <p className="preview-author">{name} <time>{time}</time></p>
                            <p>{text}</p>
                            {reaction && <span className="preview-reaction">{reaction}</span>}
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    </aside>
);

export default AuthPreview;
