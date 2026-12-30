# AquaTrace Puttalam

Community water issue reporting and emergency water bowser allocation system for Puttalam District, Sri Lanka.

## Features

- **Public Resident Portal**: Submit water complaints (supply interruption, pipe leak, low pressure, shortage, odour/colour concern) and emergency water bowser requests.
- **Request Tracking**: Look up complaint and emergency delivery status using tracking codes (e.g. `CMP-1`, `EMP-1`) with full status history timelines.
- **Interactive District Map**: Leaflet-based Puttalam District map showing village locations across 8 Divisional Secretariat divisions.
- **Officer Desk Dashboard**: Manage complaints, prioritize emergency requests, allocate available water bowsers, progress dispatch/delivery steps, and manage the bowser fleet.
- **Multilingual UI**: Supports English, Sinhala, and Tamil.
- **Authentication & Security**: User registration and login with `scrypt` password hashing and HMAC-signed session tokens.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Leaflet, Lucide React
- **Backend**: Node.js, Express
- **Database**: MySQL (XAMPP / MariaDB compatible via `mysql2`)

## Database Schema

Import [database/aquatrace_mysql.sql](database/aquatrace_mysql.sql) into MySQL to create the `aquatrace` database with 6 tables and sample data:

- `villages` — 8 Puttalam DS divisions with coordinates
- `users` — Resident and officer accounts (`scrypt`-hashed passwords)
- `bowsers` — Water bowser fleet and driver details
- `complaints` — Submitted water issues and officer remarks
- `emergencies` — Emergency water requests and bowser dispatch lifecycle
- `status_logs` — Audit timeline for complaints and emergency requests

## Local Setup (XAMPP + Node.js)

### Prerequisites

- **Node.js** (LTS)
- **XAMPP** (Apache & MySQL)

### Steps

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start XAMPP**:
   Open XAMPP Control Panel and start **Apache** and **MySQL**.

3. **Import the database**:
   Open `http://localhost/phpmyadmin`, go to **Import**, select `database/aquatrace_mysql.sql`, and click **Import**.

4. **Configure environment variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Default XAMPP values:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=aquatrace
   API_PORT=5000
   ```

5. **Run the backend API server** (Terminal 1):
   ```bash
   npm run server
   ```
   Runs at `http://127.0.0.1:5000`.

6. **Run the frontend dev server** (Terminal 2):
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

7. **Verify database connection**:
   Visit `http://localhost:3000/api/health` — it should return:
   ```json
   {"ok":true,"database":"mysql"}
   ```

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Officer | `officer@aquatrace.lk` | `officer123` |
| Resident | `resident@aquatrace.lk` | `resident123` |

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run server` | Start Express + MySQL API server on port `5000` |
| `npm run dev` | Start Vite frontend dev server on port `3000` |
| `npm run build` | Build frontend for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run TypeScript type check (`tsc --noEmit`) |
