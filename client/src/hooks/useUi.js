import { createContext, useContext } from 'react';

// Shared interface state: open dialog, side panel, mobile navigation, saved messages, toasts.
export const UiContext = createContext(null);

const useUi = () => useContext(UiContext);

export default useUi;
