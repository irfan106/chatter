import React from 'react';

const Logo = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <path d="M10 2h12a8 8 0 0 1 8 8v10a8 8 0 0 1-8 8H4a2 2 0 0 1-2-2V10a8 8 0 0 1 8-8z" fill="var(--blue, #2459e8)" />
        <path d="M10 13v5M16 9.5v12M22 13v5" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
);

export default Logo;
