# Quick Start Guide - Online Examination System

## Prerequisites
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

## Step-by-Step Setup

### Step 1: Install Node.js (if not already installed)
1. Download Node.js from https://nodejs.org/
2. Install it (this will also install npm)
3. Verify installation by opening PowerShell/Command Prompt and running:
   ```powershell
   node --version
   npm --version
   ```

### Step 2: Navigate to Project Directory
Open PowerShell or Command Prompt and navigate to the project:
```powershell
cd C:\Users\2022c\online-exam-system
```

### Step 3: Install Backend Dependencies
```powershell
cd server
npm install
```
This will install all backend packages (Express, SQLite, JWT, etc.)

### Step 4: Start the Backend Server
```powershell
npm run dev
```
**Keep this terminal open!** The backend will run on `http://localhost:4000`

You should see:
```
Server listening on http://localhost:4000
Seeded default admin: admin@example.com / admin123
```

### Step 5: Open a NEW Terminal Window
Open a **second** PowerShell/Command Prompt window and navigate to the project:

```powershell
cd C:\Users\2022c\online-exam-system\client
```

### Step 6: Install Frontend Dependencies
```powershell
npm install
```
This will install React, Vite, and other frontend packages.

### Step 7: Start the Frontend Development Server
```powershell
npm run dev
```
**Keep this terminal open too!** The frontend will run on `http://localhost:5173`

You should see:
```
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 8: Open the Application
Open your web browser and go to:
```
http://localhost:5173
```

---

## Quick Access Credentials

**Default Admin Account:**
- Email: `admin@example.com`
- Password: `admin123`

---

## Troubleshooting

### Issue: "npm is not recognized"
**Solution:** Node.js is not installed or not in PATH
1. Install Node.js from https://nodejs.org/
2. Restart your terminal/PowerShell
3. Verify with `node --version`

### Issue: Port 4000 or 5173 already in use
**Solution:** 
- Close any other applications using these ports
- Or change the port in:
  - Backend: `server/src/index.js` (change `PORT`)
  - Frontend: `client/vite.config.mts` (change `server.port`)

### Issue: "Cannot find module" errors
**Solution:** Make sure you ran `npm install` in both `server` and `client` directories

### Issue: Database errors
**Solution:** The database file (`server/data.sqlite`) will be created automatically on first run. Make sure the `server` directory is writable.

---

## Running in Production

### Build Frontend:
```powershell
cd client
npm run build
```

### Start Backend (Production):
```powershell
cd server
npm start
```

---

## Project Structure
```
online-exam-system/
├── server/          # Backend API (Node.js/Express)
│   ├── src/
│   │   ├── index.js    # Main server file
│   │   ├── db.js       # Database setup
│   │   └── middleware.js # Auth middleware
│   └── package.json
├── client/          # Frontend (React/Vite)
│   ├── src/
│   │   ├── App.jsx
│   │   ├── pages/      # All page components
│   │   └── styles.css  # All styles
│   └── package.json
└── README.md
