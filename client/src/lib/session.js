import Cookies from 'universal-cookie';
import axios from 'axios';

// The live site answers /auth itself. During development the server runs separately.
const API_URL = process.env.REACT_APP_API_URL ?? (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');
const FIELDS = ['token', 'userId', 'username', 'fullName', 'avatarURL'];
// Earlier versions kept these in cookies. They are deleted wherever they are still found.
const RETIRED = ['hashedPassword', 'phoneNumber'];

const cookies = new Cookies();

export const readSession = () => {
    RETIRED.forEach((field) => cookies.remove(field));
    if (!cookies.get('token')) return null;

    return Object.fromEntries(FIELDS.map((field) => [field, cookies.get(field)]));
};

export const clearSession = () => FIELDS.forEach((field) => cookies.remove(field));

const saveSession = (session) => {
    clearSession();
    FIELDS.forEach((field) => {
        if (session[field]) cookies.set(field, session[field]);
    });

    return readSession();
};

const messageFor = (error, isSignup) => {
    if (!error.response) return "Can't reach the Chatter server. Check that it's running, then try again.";

    const { message } = error.response.data || {};

    if (message === 'User not found') return 'No account uses that username. Check the spelling or create an account.';
    if (message === 'Incorrect password') return "That password doesn't match this username.";
    if (error.response.status === 429) return 'Too many attempts. Wait a minute, then try again.';
    if (error.response.status === 409) return 'That username is taken. Choose another one.';

    return isSignup
        ? "Your account couldn't be created. Try again in a moment."
        : "You couldn't be signed in. Try again in a moment.";
};

export const authenticate = async (form, isSignup) => {
    const { fullName, username, password, phoneNumber, avatarURL } = form;

    try {
        const { data } = await axios.post(
            `${API_URL}/auth/${isSignup ? 'signup' : 'login'}`,
            isSignup ? { fullName, username, password, phoneNumber } : { username, password },
        );

        return saveSession({
            token: data.token,
            userId: data.userId,
            fullName: data.fullName,
            username,
            ...(isSignup && { avatarURL }),
        });
    } catch (error) {
        throw new Error(messageFor(error, isSignup));
    }
};
