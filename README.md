<img src="client/public/favicon.svg" alt="" width="56" height="56">

# Chatter

A team chat app with channels, direct messages, threads and search. It's built with React and [Stream Chat](https://getstream.io/chat/), and runs on Netlify.

**[Open the live app](https://chatter-irfan.netlify.app)** · [Features](#features) · [Run it locally](#run-it-locally) · [Deploy](#deploy-to-netlify)

![A channel with unread badges, reactions, a thread, a pinned message and a "New messages" divider](docs/screenshots/conversation.png)

## Features

**Conversations**
- Channels for teams, projects and topics, plus direct messages with one or more people
- Threads, quoted replies, emoji reactions and @mentions
- File and image uploads
- Bold, lists, links and code in messages, written in Markdown
- Edit and delete your own messages
- Online status, typing and read indicators

**Finding things**
- Jump to any channel or person with <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac)
- Search every message in a conversation, then jump straight to a result
- Pin messages for everyone, or save them privately for yourself

**Keeping up**
- Unread badges, a "New messages" divider and an unread count in the tab title
- Optional desktop alerts, and mute for noisy conversations
- Unsent text is kept as a draft for each conversation until you sign out

**Everywhere**
- One layout that adapts to desktop, tablet and phone
- Dialogs and the conversation finder work from the keyboard

## Screenshots

The people and messages below are made up.

| Reply in a thread | See members and pinned messages |
| --- | --- |
| ![A thread open beside the channel](docs/screenshots/thread.png) | ![The details panel with channel actions, a pinned message and six members](docs/screenshots/details.png) |
| **Jump to a conversation** | **Search messages** |
| ![The conversation finder listing matching channels and people](docs/screenshots/find.png) | ![The search panel showing one message that contains "code"](docs/screenshots/search.png) |

**On a phone**

<p>
  <img src="docs/screenshots/phone-list.png" alt="The list of channels and direct messages on a phone" width="270">
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-conversation.png" alt="A channel on a phone" width="270">
</p>

**Create an account**

![The sign-up page](docs/screenshots/sign-up.png)

## How it works

```mermaid
flowchart LR
    A[React client] -- "sign up, sign in" --> B[Chatter server]
    B -- "user token" --> A
    B <--> C[(Private accounts)]
    A <-- "messages, live updates" --> D[Stream Chat]
    D -. "new message webhook" .-> B
    B -. "text alert" .-> E[Twilio]
```

The server checks a person's password and gives their browser a Stream token. After that, the browser talks to Stream directly for messages, search and presence.

The server code runs in two places:

| | Locally | On Netlify |
| --- | --- | --- |
| Runs as | Express, from `server/index.js` | Functions, from `server/functions` |
| Stores accounts in | SQLite, `server/data/accounts.db` | A private Netlify Blobs store |

**Built with:** React 18, Create React App, Stream Chat, Express, Netlify Functions and Blobs, SQLite, bcrypt and Twilio.

## Run it locally

You need [Node.js](https://nodejs.org) 22.13 or newer and a [Stream](https://getstream.io/chat/) account.

1. **Get the code and install both parts.**

   ```bash
   git clone https://github.com/irfan106/chatter.git
   cd chatter
   npm --prefix server install
   npm --prefix client install
   ```

2. **Create a Stream app** in the [Stream dashboard](https://dashboard.getstream.io), then open **API keys** to get its key and secret.

3. **Add them to the server.** Copy `server/.env.example` to `server/.env` and fill in:

   ```ini
   STREAM_API_KEY=your_key
   STREAM_API_SECRET=your_secret
   ```

4. **Add the key to the client.** Create `client/.env.local`:

   ```ini
   REACT_APP_STREAM_API_KEY=your_key
   ```

   Never put the secret in the client. Everything there is visible to visitors.

5. **Start both parts,** each in its own terminal.

   ```bash
   npm --prefix server run dev
   ```

   ```bash
   npm --prefix client start
   ```

Open http://localhost:3000 and create an account. To try a conversation, create a second account in a private window.

## Settings

**Server:** `server/.env` locally, or environment variables on Netlify.

| Name | Needed | What it's for |
| --- | --- | --- |
| `STREAM_API_SECRET` | Yes | Signs user tokens and checks Stream's webhook. Keep it private. |
| `STREAM_API_KEY` | For your own Stream app | Defaults to the live app's public key |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_MESSAGING_SERVICE_SID` | No | [Text alerts](#text-alerts) |
| `PORT` | No | Local server port, 5000 by default |
| `ACCOUNTS_DB` | No | Where the local accounts file is kept |

**Client:** `client/.env.local` locally, or environment variables on Netlify. The client reads these when it's built, so rebuild after changing them.

| Name | Needed | What it's for |
| --- | --- | --- |
| `REACT_APP_STREAM_API_KEY` | For your own Stream app | Must match the server's `STREAM_API_KEY` |
| `REACT_APP_API_URL` | No | Address of the server, if it isn't the same site or `http://localhost:5000` |

## Deploy to Netlify

The build, publish folder and functions are already set up in [`netlify.toml`](netlify.toml).

1. In Netlify, import your copy of this repository.
2. Under **Project configuration > Environment variables**, add `STREAM_API_SECRET`, `STREAM_API_KEY` and `REACT_APP_STREAM_API_KEY`.
3. Deploy. If you change a variable later, deploy again to apply it.

To bring accounts from your local server along, sign in to the Netlify CLI and copy them over. Accounts already on the live site are left alone.

```bash
npx netlify-cli login
npm --prefix server run publish-accounts -- <your-netlify-project-id>
```

### Text alerts

Chatter can text people who are offline when they get a message. This is off unless the Twilio settings are filled in.

> [!WARNING]
> Sign-up doesn't check that people own the phone number they enter, so alerts could reach a stranger. Add number verification before turning this on for a public site.

To turn it on, add the three Twilio settings and set your Stream app's webhook to `https://<your-site>/stream-webhook`.

## Security

- Passwords are hashed with bcrypt. Hashes and phone numbers stay in the private account store and are never sent to Stream or back to the browser.
- The Stream secret stays on the server.
- Webhook requests must carry a valid Stream signature.
- On Netlify, sign-in and sign-up are each limited to 20 attempts a minute per visitor.
- Error logs leave out tokens and phone numbers.

There's no password reset yet.

## Project layout

```text
client/
  src/components/    Screens and interface parts
  src/hooks/         Alerts, saved messages and shared interface state
  src/lib/           Session, names, dates and browser storage
  src/styles/        Styles for each area of the app
server/
  index.js           Local Express server
  functions/         The same endpoints as Netlify functions
  lib/               Sign-up, sign-in, account storage and text alerts
  scripts/           Tools for moving accounts
docs/screenshots/    Images used in this file
netlify.toml         Build and deploy settings
```
