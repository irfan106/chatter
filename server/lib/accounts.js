// Accounts for the local server. Sign-in details live here, on the server only. Anything stored on a Stream user can be read by every signed-in user.
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const file = process.env.ACCOUNTS_DB || path.join(__dirname, '..', 'data', 'accounts.db');

// Only the account running the server may read these files. SQLite gives its journal files the same permissions.
fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
fs.closeSync(fs.openSync(file, 'a', 0o600));
fs.chmodSync(file, 0o600);

const db = new DatabaseSync(file);

db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
        user_id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        full_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        phone_number TEXT
    )
`);

const columns = 'user_id AS userId, username, full_name AS fullName, password_hash AS passwordHash, phone_number AS phoneNumber';
const byUsername = db.prepare(`SELECT ${columns} FROM accounts WHERE username = ?`);
const byId = db.prepare(`SELECT ${columns} FROM accounts WHERE user_id = ?`);
const insert = db.prepare(`
    INSERT INTO accounts (user_id, username, full_name, password_hash, phone_number)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT DO NOTHING
`);

const findByUsername = (username) => byUsername.get(username);
const findById = (userId) => byId.get(userId);
const findPhoneNumber = (userId) => findById(userId)?.phoneNumber;
const allAccounts = () => db.prepare(`SELECT ${columns} FROM accounts`).all();

// Returns false when the username or id is already taken.
const addAccount = ({ userId, username, fullName, passwordHash, phoneNumber }) =>
    Number(insert.run(userId, username, fullName, passwordHash, phoneNumber || null).changes) === 1;

module.exports = { addAccount, allAccounts, findById, findByUsername, findPhoneNumber };
