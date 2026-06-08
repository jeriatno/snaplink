# SnapLink - Next-Gen URL Shortener

SnapLink is a modern, high-performance, and visually premium URL shortener application. It consists of a fast **Elysia (Bun)** backend API powered by **Drizzle ORM** and **PostgreSQL**, and a clean, responsive **Vue 3** + **Tailwind CSS v4** light-mode dashboard on the frontend.

## Features

- **Quick Shortening**: Input long URLs and receive instantly shortened links (auto-generating 6-character random slugs).
- **Custom Aliases**: Define custom short slugs (e.g. `snap.link/my-custom-slug`) with automated collision check.
- **Copy-to-Clipboard**: Quick copy button with success animations and state handling.
- **Dashboard View**: View history card displaying all shortened links and original destinations.
- **Root Redirection**: Accessing the shortened URL directly redirects you to the destination (302 redirect).
- **Light Theme**: A modern light theme with Outfit typography, soft borders, and premium shadows.
- **Fully Monorepo & Workspaces**: Structured monorepo workspace managed with Bun.

---

## Tech Stack

- **Frontend**: Vue 3 (Composition API), Vite, Tailwind CSS v4, Lucide Icons, Vitest, Vue Test Utils, JSDOM.
- **Backend**: Bun, Elysia, Drizzle ORM, Postgres-js.
- **Database**: PostgreSQL (Dockerized).

---

## Project Structure

```text
├── docker-compose.yml           # Database configuration
├── package.json                 # Monorepo workspaces & scripts
├── README.md                    # Project documentation
└── packages
    ├── backend                  # Elysia application
    │   ├── src
    │   │   ├── domain           # Entities & interfaces
    │   │   ├── application      # Services & validation logic
    │   │   ├── infrastructure   # Drizzle database & repository
    │   │   └── presentation     # Elysia API controller
    │   └── test                 # Backend unit tests
    └── frontend                 # Vue 3 application
        ├── src
        │   ├── assets           # Tailwind styles
        │   └── App.vue          # Dashboard UI
        └── App.spec.ts          # Frontend unit tests
```

---

## How to Start

Ensure you have [Bun](https://bun.sh) installed.

### 1. Install Workspace Dependencies
Install dependencies for both workspaces:
```bash
bun install
```

### 2. Start PostgreSQL Database
Run the Docker container:
```bash
docker compose up -d
```

### 3. Run Database Migrations
Generate and run migrations to create the database tables:
```bash
# Generate/run migrations
cd packages/backend
bun run db:migrate
cd ../..
```

### 4. Run Development Servers
Start both the Frontend and Backend servers simultaneously from the root directory:
```bash
bun run dev
```

- **Frontend Dashboard**: `http://localhost:5173`
- **Backend API & Redirection**: `http://localhost:3000`

---

## Running Unit Tests

Unit tests are set up for both packages and can be run independently:

### Run Backend Tests (Bun Test)
```bash
cd packages/backend
bun test
```

### Run Frontend Tests (Vitest)
```bash
cd packages/frontend
bun run test
```
