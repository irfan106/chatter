import React, { useState } from 'react';

import { displayName, initials, toneFor } from '../lib/people';

// Also passed to Stream, which supplies `image` and `name` and sometimes `user`.
const Avatar = ({ user, image, name, size = 32, online, onClick, onMouseOver }) => {
    const src = image || user?.image;
    const label = user ? displayName(user) : name || '';
    const [loadedSrc, setLoadedSrc] = useState(null);
    const loaded = Boolean(src) && loadedSrc === src;

    return (
        <span
            className={`avatar tone-${toneFor(user?.id || label)}`}
            style={{ '--size': `${size}px` }}
            title={label}
            onClick={onClick}
            onMouseOver={onMouseOver}
        >
            {/* Initials stay until the photo has really loaded, so a slow or broken link never leaves a blank tile. */}
            {!loaded && <span aria-hidden="true">{initials(label)}</span>}
            {src && <img key={src} src={src} alt="" className={loaded ? 'is-loaded' : undefined} onLoad={() => setLoadedSrc(src)} />}
            {online !== undefined && <i className={online ? 'presence is-online' : 'presence'} />}
        </span>
    );
};

export default Avatar;
