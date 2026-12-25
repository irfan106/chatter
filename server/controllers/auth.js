const { connect } = require('getstream');
const bcrypt = require('bcrypt');
const StreamChat = require('stream-chat').StreamChat;
const crypto = require('crypto');

const { addAccount, findByUsername } = require('../lib/accounts.js');

require('dotenv').config();

const api_key = process.env.STREAM_API_KEY;
const api_secret = process.env.STREAM_API_SECRET;
const app_id = process.env.STREAM_APP_ID;

const isText = (value) => typeof value === 'string' && value.trim().length > 0;

const signup = async (req, res) => {
    try {
        const { fullName, username, password, phoneNumber } = req.body;

        if(![fullName, username, password].every(isText)) return res.status(400).json({ message: 'Missing details' });
        if(phoneNumber && !isText(phoneNumber)) return res.status(400).json({ message: 'Missing details' });

        // Also covers people who joined before accounts were stored here and haven't been copied over yet.
        const { users } = await StreamChat.getInstance(api_key, api_secret).queryUsers({ name: username });

        if(users.length || findByUsername(username)) return res.status(409).json({ message: 'Username taken' });

        const userId = crypto.randomBytes(16).toString('hex');
        const passwordHash = await bcrypt.hash(password, 10);
        const token = connect(api_key, api_secret, app_id).createUserToken(userId);

        // The username can still be taken by someone who signed up while the password was being hashed.
        if(!addAccount({ userId, username, fullName, passwordHash, phoneNumber })) return res.status(409).json({ message: 'Username taken' });

        res.status(200).json({ token, fullName, username, userId });
    } catch (error) {
        console.log(error);

        res.status(500).json({ message: 'Something went wrong' });
    }
};

const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if(![username, password].every(isText)) return res.status(400).json({ message: 'Missing details' });

        const account = findByUsername(username);

        if(!account) return res.status(400).json({ message: 'User not found' });
        if(!await bcrypt.compare(password, account.passwordHash)) return res.status(401).json({ message: 'Incorrect password' });

        const token = connect(api_key, api_secret, app_id).createUserToken(account.userId);

        res.status(200).json({ token, fullName: account.fullName, username, userId: account.userId });
    } catch (error) {
        console.log(error);

        res.status(500).json({ message: 'Something went wrong' });
    }
};

module.exports = { signup, login }
