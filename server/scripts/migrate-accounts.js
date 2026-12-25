// Moves password hashes and phone numbers from public Stream profiles into the server's own accounts file.
//
//   node scripts/migrate-accounts.js                      show what would happen, change nothing
//   node scripts/migrate-accounts.js copy [userId ...]    copy accounts here; Stream is only read
//   node scripts/migrate-accounts.js clean                remove both fields from Stream, once everyone is copied
//
// If several people share a username, pass the id of the one who should keep it to `copy`.
require('dotenv').config();

const { StreamChat } = require('stream-chat');

const { addAccount, findById, findByUsername } = require('../lib/accounts.js');

const PAGE = 100;
const [step = 'preview', ...keep] = process.argv.slice(2);
const client = StreamChat.getInstance(process.env.STREAM_API_KEY, process.env.STREAM_API_SECRET);

const exposedUsers = async () => {
    const found = [];
    let lastId = '';

    for(;;) {
        const { users } = await client.queryUsers(lastId ? { id: { $gt: lastId } } : {}, { id: 1 }, { limit: PAGE });

        found.push(...users);
        if(users.length < PAGE) break;
        lastId = users[users.length - 1].id;
    }

    return found.filter((user) => user.hashedPassword || user.phoneNumber);
};

const run = async () => {
    if(!['preview', 'copy', 'clean'].includes(step)) throw new Error(`Unknown step "${step}". Use copy or clean.`);

    const exposed = await exposedUsers();
    const withPassword = exposed.filter((user) => user.hashedPassword);

    console.log(`${exposed.length} Stream users expose a password hash or phone number.`);

    const byName = new Map();
    withPassword.forEach((user) => byName.set(user.name, [...(byName.get(user.name) || []), user]));

    const unresolved = [];
    let copied = 0;

    byName.forEach((users, username) => {
        if(findByUsername(username)) return;

        const chosen = users.length === 1 ? users[0] : users.find((user) => keep.includes(user.id));

        if(!username || !chosen) {
            unresolved.push(...users);
            return;
        }

        if(step === 'copy' && addAccount({
            userId: chosen.id,
            username,
            fullName: chosen.fullName || username,
            passwordHash: chosen.hashedPassword,
            phoneNumber: chosen.phoneNumber,
        })) copied += 1;
    });

    const waiting = withPassword.filter((user) => !findByUsername(user.name));

    if(step === 'copy') console.log(`${copied} accounts copied.`);
    if(withPassword.length) console.log(`Of the ${withPassword.length} with a password, ${withPassword.filter((user) => findById(user.id)).length} are stored on this server and ${waiting.length} still need copying.`);

    if(unresolved.length) {
        console.log('\nThese users share a username or have none. Pass the id that should keep each username to `copy`:');
        unresolved.forEach(({ id, name, created_at, last_active }) => console.log(`  ${id}  ${name}  created ${created_at}  last active ${last_active || 'never'}`));
    }

    if(step !== 'clean') return;
    if(waiting.length) throw new Error('Nothing was removed from Stream. Run `copy` first so nobody is locked out.');

    for(let i = 0; i < exposed.length; i += PAGE) {
        await client.partialUpdateUsers(exposed.slice(i, i + PAGE).map(({ id }) => ({ id, unset: ['hashedPassword', 'phoneNumber'] })));
    }

    console.log(`Removed. ${(await exposedUsers()).length} Stream users still expose either field.`);
};

run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
