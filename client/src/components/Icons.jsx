import React from 'react';

const icon = (paths) => ({ size = 18, ...props }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
    >
        {paths}
    </svg>
);

export const SearchIcon = icon(<><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 3.8 3.8" /></>);
export const PlusIcon = icon(<path d="M10 4v12M4 10h12" />);
export const CloseIcon = icon(<path d="m5 5 10 10M15 5 5 15" />);
export const CheckIcon = icon(<path d="m4 10.5 4 4 8-9" />);
export const BackIcon = icon(<path d="M12.5 4 6.5 10l6 6" />);
export const MoreIcon = icon(<path d="M4.5 10h.01M10 10h.01M15.5 10h.01" strokeWidth="2.6" />);
export const HashIcon = icon(<path d="M8 3.5 6 16.5M14 3.5l-2 13M4 7.5h12.5M3.5 12.5H16" />);
export const BookmarkIcon = ({ filled, ...props }) => icon(
    <path d="M5.5 3.5h9v13L10 13.2l-4.5 3.3z" fill={filled ? 'currentColor' : 'none'} />,
)(props);
export const PinIcon = icon(<path d="M7.5 3.5h5l-.6 5 2.6 3h-9l2.6-3zM10 11.5v5" />);
export const PanelIcon = icon(<><rect x="3" y="4" width="14" height="12" rx="2" /><path d="M12 4v12" /></>);
export const BellIcon = icon(<path d="M5 13.5V9a5 5 0 0 1 10 0v4.5l1.2 1.2H3.8zM8.5 17h3" />);
export const BellOffIcon = icon(<path d="M6.3 5.6A5 5 0 0 1 15 9v3.6M5 8.6v4.9l-1.2 1.2h10.6M8.5 17h3M3.5 3.5l13 13" />);
export const SignOutIcon = icon(<path d="M8 3.5H4.5v13H8M12.5 6.5 16 10l-3.5 3.5M16 10H8" />);
export const SmileIcon = icon(<><circle cx="10" cy="10" r="6.8" /><path d="M7.3 11.8a3.3 3.3 0 0 0 5.4 0M7.6 8h.01M12.4 8h.01" /></>);
export const ClipIcon = icon(<path d="m15.8 9.4-5.6 5.6a3.4 3.4 0 0 1-4.8-4.8l6-6a2.3 2.3 0 0 1 3.2 3.2l-5.9 5.9a1.1 1.1 0 0 1-1.6-1.6l5.2-5.2" />);
export const SendIcon = icon(<path d="M10 16V4.5M5 9.2l5-5 5 5" />);
export const ThreadIcon = icon(<path d="M3.5 4.5h13v9H9l-3.5 3v-3h-2zM7 7.8h6M7 10.4h4" />);
export const PencilIcon = icon(<path d="m4 16 .8-3.4 8.4-8.4a1.4 1.4 0 0 1 2 0l.6.6a1.4 1.4 0 0 1 0 2L7.4 15.2z" />);
export const EyeIcon = icon(<><path d="M2.8 10S5.4 5 10 5s7.2 5 7.2 5-2.6 5-7.2 5-7.2-5-7.2-5z" /><circle cx="10" cy="10" r="2.2" /></>);
export const EyeOffIcon = icon(<path d="M8 5.3A7 7 0 0 1 10 5c4.6 0 7.2 5 7.2 5a12 12 0 0 1-1.9 2.5M5 6.7A12 12 0 0 0 2.8 10S5.4 15 10 15a7 7 0 0 0 3-.7M3.5 3.5l13 13" />);
export const LeaveIcon = icon(<path d="M11.5 3.5h5v13h-5M8 6.5 4.5 10 8 13.5M4.5 10H12" />);
