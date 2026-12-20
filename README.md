# BrowserStack Interview Full-Stack Starter

A clean, interview-ready full-stack TypeScript environment built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express + Socket.IO + optional MongoDB** on the backend.

## Project Structure

```text
browserstack_project/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment variables & optional MongoDB connection
│   │   ├── middleware/      # Request logger, 404 & global error handler
│   │   ├── routes/          # Express routes (/api/health)
│   │   ├── socket/          # Socket.IO server setup
│   │   └── index.ts         # App entry point
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── lib/             # Reusable API client & Socket.IO helper
│   │   ├── App.tsx          # Starter verification page
│   │   ├── index.css        # Tailwind CSS entry
│   │   └── main.tsx
│   ├── tailwind.config.js
│   ├── vite.config.ts       # Proxies /api and /socket.io to backend
│   └── tsconfig.json
├── .env.example
├── eslint.config.mjs
├── .prettierrc
└── package.json             # Workspace scripts with concurrently
```

## Setup

1. Install dependencies from the root `browserstack_project` directory:

   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example` (already created for local development):

   ```bash
   cp .env.example .env
   ```

   - `MONGODB_URI` is optional. Leave it empty to run without MongoDB, or provide a connection string to enable Mongoose automatically.

## Useful Commands

Run from `browserstack_project/`:

| Command                | Description                                                      |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run dev`          | Start both backend (`:5001`) and frontend (`:5173`) concurrently |
| `npm run dev:backend`  | Start only the backend server with `tsx watch`                   |
| `npm run dev:frontend` | Start only the Vite frontend dev server                          |
| `npm run typecheck`    | Run TypeScript strict type-checking for backend and frontend     |
| `npm run lint`         | Run ESLint across backend and frontend                           |
| `npm run lint:fix`     | Auto-fix ESLint issues                                           |
| `npm run format`       | Format code with Prettier                                        |
| `npm run build`        | Build both backend and frontend for production                   |

## Verification & API Testing

- **Frontend UI:** `http://localhost:5173`
- **Health Check (Postman / curl):** `GET http://localhost:5001/api/health`
- **Socket.IO:** Connected automatically on the starter page; click **Send Ping** to verify real-time events.
