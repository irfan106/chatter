const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const day = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const shortDay = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const daysAgo = (date) => Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);

export const formatTime = (value) => (value ? time.format(new Date(value)) : '');

export const formatDay = (value) => {
    const date = new Date(value);
    const age = daysAgo(date);

    if (age === 0) return 'Today';
    if (age === 1) return 'Yesterday';

    return day.format(date);
};

export const formatMoment = (value) => {
    const date = new Date(value);

    return daysAgo(date) === 0 ? formatTime(date) : `${shortDay.format(date)}, ${formatTime(date)}`;
};

export const plural = (count, noun, many = `${noun}s`) => `${count} ${count === 1 ? noun : many}`;
