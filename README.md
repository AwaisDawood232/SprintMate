# SprintMate

A Jira-style project management tool built with the MERN stack: projects, roles, epics/stories/tasks/bugs/subtasks,
Kanban board, backlog and sprints, burndown and velocity reports, JQL-style filters, dashboards, real-time
notifications (Socket.io), email notifications and Google login.

## Folder structure

```
SprintMate/
├── package.json              Build and start scripts used by the host
├── server/                   Node + Express + MongoDB API
│   ├── test/                 Automated tests (node --test)
│   └── src/
│       ├── server.js         Entry: connect DB, start HTTP + sockets
│       ├── app.js            Express app, middleware, routes, serves client build
│       ├── seedTeam.js       Demo data script
│       ├── config/           DB connection, constants
│       ├── models/           Mongoose schemas
│       ├── controllers/      Request handlers
│       ├── routes/           Endpoints per resource
│       ├── middleware/       Auth, project roles, validation, errors
│       ├── services/         Query parser, issue queries, notifications, sprint maths
│       ├── sockets/          Socket.io rooms and events
│       ├── validators/       express-validator rules
│       └── utils/            Tokens, email, helpers
└── client/                   React + Vite + Tailwind
    └── src/
        ├── api/              Axios calls and socket
        ├── components/       common, layout, auth, board, issues, sprints, charts, dashboard
        ├── features/         Redux slices
        ├── hooks/            useTheme, useRealtime, useLoader
        ├── pages/            One file per screen
        ├── routes/           Route table and guards
        ├── store/            Redux store
        └── utils/            Helpers
```

## Run locally

1. Install Node 20+, Git, and create a free MongoDB Atlas cluster.
2. `server/.env` (see `server/.env.example`): PORT, NODE_ENV, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL,
   GOOGLE_CLIENT_ID, and either BREVO_API_KEY or EMAIL_* for email. Without email settings, codes are printed in the terminal.
3. `client/.env`: `VITE_GOOGLE_CLIENT_ID=...`
4. Two terminals: `cd server && npm install && npm run dev` and `cd client && npm install && npm run dev`.
5. Open http://localhost:5173. The first verified user becomes the global admin.
6. Optional demo data: `cd server && npm run seed:team`.

## Roles

- Global: `admin`, `user`.
- Per project: `admin` (everything), `member` (create, edit, comment), `viewer` (read only).

## Tests

`cd server && npm test`

## Deploy

One Render web service: Build `npm run build`, Start `npm start`. Express serves `client/dist`.