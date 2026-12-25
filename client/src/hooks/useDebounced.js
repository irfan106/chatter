import { useEffect, useState } from 'react';

const useDebounced = (value, delay = 250) => {
    const [settled, setSettled] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setSettled(value), delay);

        return () => clearTimeout(timer);
    }, [value, delay]);

    return settled;
};

export default useDebounced;
