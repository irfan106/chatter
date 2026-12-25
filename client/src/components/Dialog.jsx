import React, { useEffect, useRef } from 'react';

import { CloseIcon } from './Icons';

const Dialog = ({ title, label, className = '', onClose, children }) => {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        dialog.querySelector('[data-autofocus]')?.focus();

        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            className={`dialog ${className}`}
            aria-label={title || label}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onMouseDown={(event) => event.target === ref.current && onClose()}
        >
            <div className="dialog-body">
                {title && (
                    <header className="dialog-header">
                        <h2>{title}</h2>
                        <button type="button" className="icon-button" aria-label="Close" onClick={onClose}><CloseIcon /></button>
                    </header>
                )}
                {children}
            </div>
        </dialog>
    );
};

export default Dialog;
