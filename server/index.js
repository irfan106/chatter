// Local server. The live site runs the same code as Netlify functions, from the functions folder.
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

const accounts = require('./lib/accounts.js');
const { login, signup } = require('./lib/auth.mjs');
const { logError } = require('./lib/logError.mjs');
const { handleWebhook } = require('./lib/textAlerts.mjs');

const app = express();
const PORT = process.env.PORT || 5000;

const respond = (work) => async (req, res) => {
    try {
        const { status, body } = await work(req);

        res.status(status).json(body);
    } catch (error) {
        logError('Request failed', error);

        res.status(500).json({ message: 'Something went wrong' });
    }
};

app.use(cors());

app.get('/', (req, res) => {
    res.send('Hello, World!');
});

app.post('/stream-webhook', express.text({ type: '*/*' }), respond((req) => handleWebhook(accounts, req.body, req.get('x-signature'))));
app.post('/auth/signup', express.json(), respond((req) => signup(accounts, req.body)));
app.post('/auth/login', express.json(), respond((req) => login(accounts, req.body)));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
